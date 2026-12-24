import { conversarStream, type StreamCallbacks, type StreamRequest } from './chatAgente';

interface Opcao { id: string; apelido: string; provedor: string; api: boolean; modelo?: string }
interface Consulta { opcoes: Opcao[]; limiteRecente: boolean; indisponivel: boolean; cotacaoId: string }

function escolher({ opcoes, limiteRecente, indisponivel }: Consulta, signal?: AbortSignal): Promise<Opcao | null> {
  const principal = opcoes[0];
  if (signal?.aborted) return Promise.resolve(null);
  if (!principal.api && !limiteRecente && !indisponivel) return Promise.resolve(principal);
  const disponiveis = indisponivel ? opcoes.slice(1).filter((o) => o.api) : opcoes;
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.style.cssText = 'width:min(420px,92vw);box-sizing:border-box;max-height:86vh;overflow:auto;margin:auto;background:var(--color-app);color:var(--color-ink);border:1px solid var(--color-edge);border-radius:18px;padding:22px;box-shadow:0 12px 60px #0003';
    const cab = document.createElement('h2');
    cab.style.cssText = 'font-size:18px;line-height:1.3;margin:0 0 10px';
    cab.textContent = indisponivel ? 'Conta atual desconectada' : limiteRecente ? principal.apelido + ' sinalizou um limite' : 'Autorizar API por uso?';
    d.setAttribute('aria-label', cab.textContent);
    const texto = document.createElement('p');
    texto.style.cssText = 'font-size:14px;line-height:1.55;margin-bottom:14px';
    texto.textContent = (indisponivel ? 'Você pode cancelar e reconectar em Conexões → IAs. ' :
      limiteRecente ? 'Pode ser temporário. ' : '') +
      (disponiveis.some((o) => o.api)
        ? 'O provedor escolhido recebe esta mensagem, o histórico e os anexos. O envio e seus especialistas podem gerar várias chamadas pagas. O Pauta não estima o valor.'
        : 'Você pode esperar ou tentar de novo. Para usar uma API, cadastre a chave em Conexões → IAs.');
    const fim = (o: Opcao | null) => {
      d.removeEventListener('close', cancelar);
      signal?.removeEventListener('abort', cancelar);
      d.close();
      d.remove();
      resolve(o);
    };
    const cancelar = () => fim(null);
    const botao = (rotulo: string, o: Opcao | null) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.style.cssText = 'display:block;width:100%;margin-top:8px;height:auto;min-height:40px;white-space:normal;overflow-wrap:anywhere;padding:10px 12px';
      b.textContent = rotulo;
      b.onclick = () => fim(o);
      return b;
    };
    const voltar = botao('Cancelar sem enviar', null);
    voltar.autofocus = true;
    d.append(cab, texto);
    for (const o of disponiveis) {
      const detalhes = [o.apelido, o.provedor, o.modelo].filter(Boolean).join(' · ');
      d.append(botao((o.api ? 'Autorizar só este envio: ' : 'Tentar a conta atual: ') + detalhes, o));
    }
    d.append(voltar);
    d.addEventListener('close', cancelar, { once: true });
    signal?.addEventListener('abort', cancelar, { once: true });
    document.body.append(d);
    try { d.showModal(); } catch { cancelar(); }
  });
}

/** Uma escolha por próximo envio, nunca reenvia automaticamente o pedido anterior. */
export async function conversarComConta(req: StreamRequest, cb: StreamCallbacks, signal?: AbortSignal): Promise<void> {
  const qs = new URLSearchParams({ bot: req.bot, threadId: req.threadId });
  const res = await fetch('/api/contas/turno?' + qs, { signal, cache: 'no-store' });
  if (!res.ok) throw new Error('Não consegui conferir a conta. Nenhuma mensagem enviada ao provedor.');
  const consulta = await res.json() as Consulta & { erro?: string };
  if (!consulta.opcoes?.length || !consulta.cotacaoId) throw new Error(consulta.erro || 'Confira a conta em Conexões → IAs.');
  if (consulta.indisponivel && !consulta.opcoes.slice(1).some((o) => o.api)) {
    throw new Error('Conta atual desconectada. Reconecte em Conexões → IAs. Não enviei esta mensagem ao provedor.');
  }
  const escolha = await escolher(consulta, signal);
  if (signal?.aborted) return;
  if (!escolha) {
    cb.onErro?.('Envio cancelado. Não enviei esta mensagem ao provedor.');
    return;
  }
  return conversarStream({ ...req, contaId: escolha.id, apiAprovada: escolha.api, cotacaoId: consulta.cotacaoId }, cb, signal);
}
