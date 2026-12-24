/** Resumo passivo, reutilizável nas abas IAs, apps e computador.
 * Ausência de evidência nunca vira "Conectado", "Grátis" nem acesso total.
 */
export interface ResumoDeConexao {
  origem: 'resposta-do-modelo' | 'configuracao-local' | 'teste-do-app' | 'teste-do-computador' | 'nenhuma';
  ultimoTeste: { em: string; respondeu: boolean; recente: boolean } | null;
  permissao: { agentes: string[]; todosOsAgentes: boolean; escoposDoProvedor: string[] | null };
  cobranca?: 'api-por-uso' | 'conta-conectada';
}
const ORIGEM = {
  'resposta-do-modelo': 'Resposta do modelo', 'configuracao-local': 'Configuração local',
  'teste-do-app': 'Teste do aplicativo', 'teste-do-computador': 'Teste do computador', nenhuma: 'Sem evidência',
};
export function EvidenciasConexao({ evidencias: e }: { evidencias?: ResumoDeConexao }) {
  if (!e) return <p>Sem dados de verificação.</p>;
  const data = e.ultimoTeste && new Date(e.ultimoTeste.em);
  return <dl aria-label="Detalhes da conexão">
    <dt>Origem</dt><dd>{ORIGEM[e.origem]}</dd>
    <dt>Último teste</dt><dd>{data && Number.isFinite(data.getTime()) && e.ultimoTeste
      ? <><time dateTime={data.toISOString()}>{data.toLocaleString('pt-BR')}</time> · {e.ultimoTeste.respondeu ? 'respondeu' : 'não respondeu'}{!e.ultimoTeste.recente && ' · resultado antigo'}</>
      : 'Nenhum teste registrado nesta sessão'}</dd>
    <dt>Quem pode usar no Pauta</dt><dd>{e.permissao.todosOsAgentes ? 'Todos os agentes' : e.permissao.agentes.join(', ') || 'Nenhum agente'}</dd>
    <dt>Permissões no provedor</dt><dd>{e.permissao.escoposDoProvedor?.join(', ') || 'Não verificadas'}</dd>
    {e.cobranca && <><dt>Cobrança</dt><dd>{e.cobranca === 'api-por-uso' ? 'API por uso. Valor não informado.' : 'Conta conectada. Preço e saldo não verificados.'}</dd></>}
  </dl>;
}
