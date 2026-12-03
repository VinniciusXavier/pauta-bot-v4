import { useCallback, useEffect, useRef, useState } from 'react';
import type { Integracao } from '../types';

const ler = async (url: string) => {
  try {
    const r = await fetch(url, { cache: 'no-store' });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
};

export function useIntegracoesVerificadas(integracoes: Integracao[], ativa: boolean) {
  const [status, setStatus] = useState<Record<string, Integracao['status']>>({});
  const apps = integracoes.filter((i) => i.grupo === 'Composio').map((i) => i.id).join(',');
  const rodada = useRef(0);
  const atualizar = useCallback(async () => {
    const atual = ++rodada.current;
    const atualizarGrupo = async (
      url: string, ids: string[], lerConfirmados: (resposta: any) => Record<string, Integracao['status']>,
    ) => {
      const resposta = await ler(url);
      const confirmados = lerConfirmados(resposta);
      if (atual !== rodada.current) return;
      setStatus((anterior) => {
        const proximos = { ...anterior };
        for (const id of ids) proximos[id] = confirmados[id] ?? 'falta';
        return proximos;
      });
    };
    const idsDosApps = apps.split(',').filter(Boolean);
    const crafts = ['photocraft', 'figcraft', 'vectorcraft', 'effectcraft', 'filmcraft', 'pdfcraft', 'deckcraft'];
    await Promise.all([
      atualizarGrupo('/api/composio/status?apps=' + encodeURIComponent(apps), idsDosApps,
        (d) => Object.fromEntries(idsDosApps.filter((id) => d?.apps?.[id] === true).map((id) => [id, 'conectada']))),
      atualizarGrupo('/api/magnific/status', ['magnific'],
        (d) => ({ magnific: [d?.login, d?.api, d?.mcp, d?.navegador].some((rota) => rota?.ok === true) ? 'conectada' : 'falta' })),
      atualizarGrupo('/api/figma-desktop/status', ['figma'], (d) => ({ figma: d?.connected === true ? 'conectada' : 'falta' })),
      atualizarGrupo('/api/elevenlabs', ['elevenlabs'], (d) => ({ elevenlabs: d?.conectado === true ? 'conectada' : 'falta' })),
      atualizarGrupo('/api/runtime/crafts', crafts, (d) =>
        Object.fromEntries((d?.crafts ?? []).filter((c: any) => c.disponivel === true).map((c: any) => [c.nome, 'local']))),
    ]);
  }, [apps]);
  useEffect(() => {
    if (!ativa) {
      setStatus({});
      return;
    }
    void atualizar();
    const foco = () => { void atualizar(); };
    window.addEventListener('focus', foco);
    const timer = setInterval(() => { if (!document.hidden) foco(); }, 60_000);
    return () => {
      rodada.current++;
      window.removeEventListener('focus', foco);
      clearInterval(timer);
    };
  }, [ativa, atualizar]);
  return { integracoes: integracoes.map((i): Integracao => ({ ...i, status: status[i.id] ?? 'falta' })), atualizar };
}
