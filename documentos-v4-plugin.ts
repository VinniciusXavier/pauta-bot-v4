/**
 * Gerador oficial de Documentos V4 Borges&Co. (Check-in Mensal/Quinzenal + Briefings de Criativos, LP e Vídeo).
 * - POST /api/documento-v4
 *   { tipo, bot, marca, pedido, documentos?, anterior?, historico?, pecas?, crono?, tarefas? }
 *   → { htmlUrl, arquivo, tipo, titulo, resumo, dados, secoes, itens, pendencias, motor, modelo, trocou }
 *
 * Mantém o mesmo design e estrutura padrão da V4 Borges&Co. (DIRETRIZES VISUAIS: Inter, #E92E30, #171717/#262626,
 * #F5F5F5, logo V4 oficial + logo do cliente) e permite atualizar um documento existente com novos dados/relatórios.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { blocoCerebro, gravarNota, guardarDoAgente } from './cerebro-plugin';
import { extrairJSON } from './criativo-plugin';
import { rodarComPlanoOpus } from './motor-ia';
import { blocoHumanizerUnslop, blocoSkillsAgente } from './regras-skills';
import { lerConfigRuntime } from './runtime-config';

/** Edição limpa (app Desktop para terceiros): documentos levam a agência do usuário, não a V4. */
const EDICAO_LIMPA = process.env.PAUTA_BOT_EDICAO === 'limpo';
const nomeAgencia = () => (EDICAO_LIMPA ? lerConfigRuntime().perfil?.agencia?.trim() || 'Agência' : 'V4 Borges&Co.');
const escAg = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Logo da agência no documento: o oficial da V4, ou o nome em texto na edição limpa. */
const logoAgencia = (cor: 'red' | 'white') =>
  EDICAO_LIMPA
    ? `<strong style="font:700 18px Inter,system-ui,sans-serif;letter-spacing:-0.01em">${escAg(nomeAgencia())}</strong>`
    : `<img src="/v4/logo-v4-${cor}.png" alt="V4 Borges&Co." />`;
const sufixoV4 = () => (EDICAO_LIMPA ? '' : ' V4');

export type TipoDocV4 = 'checkin' | 'briefing_criativos' | 'briefing_lp' | 'briefing_video';

const slug = (x: string) =>
  String(x || 'doc')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'doc';

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function corpo(req: any): Promise<any> {
  return new Promise((ok) => {
    let s = '';
    req.on('data', (c: Buffer) => (s += c));
    req.on('end', () => {
      try { ok(JSON.parse(s || '{}')); } catch { ok({}); }
    });
  });
}

function schemaPrompt(tipo: TipoDocV4): string {
  if (tipo === 'checkin') {
    return `Estrutura JSON obrigatória para CHECK-IN MENSAL/QUINZENAL${sufixoV4()}:
{
  "titulo": "Check-in [Período] · [Cliente]",
  "subtitulo": "Alinhamento de performance, aprendizados e próximos passos",
  "periodo": "ex.: Novembro/2026 ou 15/11 a 30/11",
  "resumo": "síntese executiva direta em 2-3 frases (sem cara de IA)",
  "kpis": [{"nome": "Investimento|Leads|CPL|CTR|ROAS|Vendas...", "valor": "dado real ou [CONFIRMAR: ...]", "meta": "meta se houver ou -", "delta": "+12% ou -", "status": "bom|atencao|alerta|neutro"}],
  "funil": [{"etapa": "ex.: Alcance / Cliques / Leads / Vendas", "numero": "valor real ou [CONFIRMAR]", "leitura": "o que esse número mostra"}],
  "melhoresCriativos": [{"nome": "Criativo 01...", "formato": "Feed 4:5 | Reels | Story", "porqueFuncionou": "leitura direta do porquê performou"}],
  "entregasEGargalos": {"entregue": ["item entregue"], "gargalos": ["gargalo real identificado"]},
  "planoProximoCiclo": [{"acao": "verbo + ação concreta", "dono": "Design|Motion|Web|Tráfego|Social|Cliente", "prazo": "ex.: 05/12", "prioridade": "Alta|Média"}],
  "pendencias": ["o que confirmar antes de apresentar ao cliente"]
}`;
  }
  if (tipo === 'briefing_criativos') {
    return `Estrutura JSON obrigatória para BRIEFING DE CRIATIVOS ESTÁTICOS${sufixoV4()}:
{
  "titulo": "Briefing de Criativos · [Campanha]",
  "subtitulo": "Direcionamento de copy, visual e formatos",
  "periodo": "ex.: Dezembro/2026",
  "objetivo": "Leads / Vendas / Remarketing...",
  "publico": "público-alvo real do cliente",
  "ofertaCentral": "oferta real confirmada ou [CONFIRMAR: ...]",
  "tomEMandatorios": ["regra visual ou de marca obrigatória"],
  "resumo": "síntese executiva em 2 frases",
  "pecas": [
    {
      "codigo": "Criativo 01",
      "titulo": "nome da peça/ângulo",
      "formato": "Feed 4:5 (1080x1350) | Story 9:16 | Carrossel",
      "canal": "Meta Ads | Orgânico",
      "conceito": "ideia central em 1 frase",
      "headline": "título curto da peça (sem ponto final)",
      "sub": "apoio curto da peça",
      "direcionamentoVisual": "cena, foto, enquadramento, cores e hierarquia",
      "cta": "botão curto (até 4 palavras)",
      "legenda": "legenda pronta e humanizada com CTA"
    }
  ],
  "pendencias": ["o que confirmar antes de produzir"]
}`;
  }
  if (tipo === 'briefing_lp') {
    return `Estrutura JSON obrigatória para BRIEFING DE LANDING PAGE${sufixoV4()}:
{
  "titulo": "Briefing de Landing Page · [Campanha/Produto]",
  "subtitulo": "Estrutura de conversão, copy por dobra e requisitos técnicos",
  "periodo": "ex.: Dezembro/2026",
  "objetivo": "Geração de leads / Agendamento / Venda",
  "publico": "público e nível de consciência",
  "ofertaCentral": "oferta e promessa principal",
  "tomEMandatorios": ["regras de marca, Greatpages, formulário, mobile"],
  "resumo": "síntese executiva em 2 frases",
  "dobras": [
    {
      "ordem": "Dobra 01 · Hero",
      "objetivo": "o que esta dobra precisa resolver",
      "headline": "manchete principal",
      "sub": "subtítulo claro",
      "elementos": "prova, bullets, formulário ou imagem",
      "cta": "texto do botão"
    }
  ],
  "pendencias": ["o que confirmar com o cliente"]
}`;
  }
  return `Estrutura JSON obrigatória para BRIEFING DE VÍDEOS / REELS${sufixoV4()}:
{
  "titulo": "Briefing de Vídeos · [Campanha]",
  "subtitulo": "Ganchos, roteiro cena a cena e direção visual",
  "periodo": "ex.: Dezembro/2026",
  "objetivo": "Alcance / Leads / Remarketing",
  "publico": "público-alvo",
  "ofertaCentral": "oferta real ou [CONFIRMAR]",
  "tomEMandatorios": ["sem cara de IA, áudio/legenda, zona segura 9:16"],
  "resumo": "síntese executiva em 2 frases",
  "videos": [
    {
      "codigo": "Vídeo 01",
      "titulo": "tema do vídeo",
      "duracao": "15-30s",
      "conceito": "ideia em 1 frase",
      "gancho3s": "fala + texto na tela nos primeiros 3 segundos",
      "desenvolvimento": "sequência de cenas e argumentos",
      "direcionamentoVisual": "câmera, iluminação, B-rolls, ritmo",
      "cta": "chamada final para WhatsApp/DM"
    }
  ],
  "pendencias": ["o que confirmar"]
}`;
}

function renderCheckinHTML(d: any, m: any): string {
  // Capa é escura (#171717): usa a versão do logo feita para fundo escuro.
  const logoCapa = m.logo?.fundoEscuro || m.logo?.fundoClaro || '';
  const kpis = Array.isArray(d.kpis) ? d.kpis : [];
  const funil = Array.isArray(d.funil) ? d.funil : [];
  const criativos = Array.isArray(d.melhoresCriativos) ? d.melhoresCriativos : [];
  const entregue = Array.isArray(d.entregasEGargalos?.entregue) ? d.entregasEGargalos.entregue : [];
  const gargalos = Array.isArray(d.entregasEGargalos?.gargalos) ? d.entregasEGargalos.gargalos : [];
  const plano = Array.isArray(d.planoProximoCiclo) ? d.planoProximoCiclo : [];
  const pendencias = Array.isArray(d.pendencias) ? d.pendencias : [];

  const badgeCor = (st: string) =>
    st === 'bom' ? 'background:#f0fdf4;color:#166534;border-color:#bbf7d0'
    : st === 'atencao' ? 'background:#fefce8;color:#854d0e;border-color:#fde68a'
    : st === 'alerta' ? 'background:#fef2f2;color:#991b1b;border-color:#fecaca'
    : 'background:#f5f5f5;color:#525252;border-color:#e5e5e5';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(d.titulo || `Check-in · ${m.nome}`)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', system-ui, sans-serif; background: #e5e5e5; color: #171717; -webkit-font-smoothing: antialiased; }
    .toolbar { position: sticky; top: 0; z-index: 50; background: #171717; color: #fff; padding: 10px 24px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #262626; }
    .toolbar span { font-size: 13px; color: #d4d4d4; }
    .toolbar button { background: #e92e30; color: #fff; border: 0; padding: 8px 16px; border-radius: 8px; font-weight: 600; font-size: 13px; cursor: pointer; }
    .toolbar button:hover { background: #b92022; }
    .deck { max-width: 1200px; margin: 24px auto; display: flex; flex-direction: column; gap: 24px; padding: 0 16px 48px; }
    .slide { background: #fff; border-radius: 16px; min-height: 640px; padding: 48px 56px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 10px 25px rgba(0,0,0,.08); position: relative; overflow: hidden; page-break-after: always; }
    .slide.capa { background: #171717; color: #fff; }
    .slide.capa::after { content: ''; position: absolute; right: -120px; top: -120px; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(circle, rgba(233,46,48,.32), transparent 70%); pointer-events: none; }
    .topo { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
    .topo img { height: 28px; object-fit: contain; }
    .topo .cliente-logo { height: 34px; max-width: 160px; object-fit: contain; }
    .tag { display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; padding: 5px 10px; border-radius: 6px; background: #fff6f6; color: #b92022; border: 1px solid #ffc1c2; margin-bottom: 14px; }
    .capa .tag { background: rgba(233,46,48,.18); color: #ff9697; border-color: rgba(233,46,48,.4); }
    h1 { font-size: 44px; line-height: 1.12; font-weight: 800; letter-spacing: -.02em; max-width: 820px; }
    h2 { font-size: 28px; line-height: 1.2; font-weight: 700; letter-spacing: -.015em; margin-bottom: 8px; }
    .sub { font-size: 16px; color: #525252; line-height: 1.5; max-width: 780px; }
    .capa .sub { color: #a3a3a3; font-size: 18px; margin-top: 14px; }
    .grid-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin-top: 24px; }
    .kpi { background: #fafafa; border: 1px solid #e5e5e5; border-radius: 12px; padding: 20px; }
    .kpi-nome { font-size: 12px; font-weight: 600; color: #525252; text-transform: uppercase; letter-spacing: .04em; }
    .kpi-val { font-size: 30px; font-weight: 800; color: #171717; margin: 8px 0 6px; }
    .kpi-meta { font-size: 12px; color: #737373; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .pill { font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 999px; border: 1px solid; }
    .cols-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 20px; }
    .card { background: #fafafa; border: 1px solid #e5e5e5; border-radius: 12px; padding: 20px; }
    .card h3 { font-size: 15px; font-weight: 700; margin-bottom: 12px; border-left: 3px solid #e92e30; padding-left: 10px; }
    ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }
    li { font-size: 14px; line-height: 1.5; color: #262626; padding-left: 14px; position: relative; }
    li::before { content: '•'; position: absolute; left: 0; color: #e92e30; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px; }
    th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #737373; padding: 10px 12px; border-bottom: 2px solid #e5e5e5; }
    td { padding: 12px; border-bottom: 1px solid #e5e5e5; vertical-align: top; }
    .rodape { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #737373; border-top: 1px solid #e5e5e5; padding-top: 16px; margin-top: 24px; }
    .capa .rodape { border-color: #262626; color: #a3a3a3; }
    @media print {
      @page { size: 13.333in 7.5in; margin: 0; }
      * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      body { background: #fff; }
      .toolbar { display: none; }
      .deck { max-width: none; margin: 0; padding: 0; gap: 0; }
      .slide { border-radius: 0; box-shadow: none; min-height: 7.5in; height: auto; overflow: visible; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>${escAg(nomeAgencia())} · ${esc(m.nome)} · ${esc(d.periodo || 'Check-in')}</span>
    <button onclick="window.print()">Salvar PDF / Imprimir</button>
  </div>
  <main class="deck">
    <section class="slide capa">
      <div class="topo">
        ${logoAgencia('white')}
        ${logoCapa ? `<img class="cliente-logo" src="${esc(logoCapa)}" alt="${esc(m.nome)}" />` : ''}
      </div>
      <div>
        <span class="tag">Check-in de Performance · ${esc(d.periodo || 'Ciclo Atual')}</span>
        <h1>${esc(d.titulo || `Check-in · ${m.nome}`)}</h1>
        <p class="sub">${esc(d.subtitulo || d.resumo || '')}</p>
      </div>
      <div class="rodape">
        <span>Cliente: ${esc(m.nome)}${m.squad ? ` · Squad ${esc(m.squad)}` : ''}</span>
        <span>${escAg(nomeAgencia())}</span>
      </div>
    </section>

    <section class="slide">
      <div>
        <div class="topo">
          ${logoAgencia('red')}
          <span style="font-size:12px;font-weight:600;color:#737373">${esc(m.nome)} · ${esc(d.periodo || '')}</span>
        </div>
        <span class="tag">01 · Visão Executiva e KPIs</span>
        <h2>Onde estamos neste ciclo</h2>
        <p class="sub">${esc(d.resumo || '')}</p>
        <div class="grid-kpi">
          ${kpis.map((k: any) => `
            <div class="kpi">
              <div class="kpi-nome">${esc(k.nome)}</div>
              <div class="kpi-val">${esc(k.valor)}</div>
              <div class="kpi-meta">
                <span>Meta: ${esc(k.meta || '-')}</span>
                <span class="pill" style="${badgeCor(String(k.status || 'neutro'))}">${esc(k.delta || k.status || '-')}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="rodape"><span>Check-in · ${esc(m.nome)}</span><span>Slide 2</span></div>
    </section>

    <section class="slide">
      <div>
        <div class="topo">
          ${logoAgencia('red')}
          <span style="font-size:12px;font-weight:600;color:#737373">${esc(m.nome)} · Funil & Criativos</span>
        </div>
        <span class="tag">02 · Funil e Aprendizados</span>
        <h2>O que os dados e criativos mostraram</h2>
        <div class="cols-2">
          <div class="card">
            <h3>Leitura do funil</h3>
            <ul>
              ${funil.map((f: any) => `<li><strong>${esc(f.etapa)}: ${esc(f.numero)}</strong> — ${esc(f.leitura)}</li>`).join('') || '<li>Sem dados de funil informados ainda.</li>'}
            </ul>
          </div>
          <div class="card">
            <h3>Melhores criativos & porquê</h3>
            <ul>
              ${criativos.map((c: any) => `<li><strong>${esc(c.nome)} (${esc(c.formato)})</strong>: ${esc(c.porqueFuncionou)}</li>`).join('') || '<li>Sem ranking de criativos informado ainda.</li>'}
            </ul>
          </div>
        </div>
        <div class="cols-2">
          <div class="card">
            <h3>Entregue no ciclo</h3>
            <ul>${entregue.map((x: string) => `<li>${esc(x)}</li>`).join('') || '<li>-</li>'}</ul>
          </div>
          <div class="card">
            <h3>Gargalos atuais</h3>
            <ul>${gargalos.map((x: string) => `<li>${esc(x)}</li>`).join('') || '<li>Nenhum gargalo crítico reportado.</li>'}</ul>
          </div>
        </div>
      </div>
      <div class="rodape"><span>Check-in · ${esc(m.nome)}</span><span>Slide 3</span></div>
    </section>

    <section class="slide">
      <div>
        <div class="topo">
          ${logoAgencia('red')}
          <span style="font-size:12px;font-weight:600;color:#737373">${esc(m.nome)} · Plano de Ação</span>
        </div>
        <span class="tag">03 · Próximo Ciclo</span>
        <h2>Plano de ação e alinhamentos</h2>
        <table>
          <thead><tr><th>Ação</th><th>Dono</th><th>Prazo</th><th>Prioridade</th></tr></thead>
          <tbody>
            ${plano.map((p: any) => `<tr><td>${esc(p.acao)}</td><td><strong>${esc(p.dono)}</strong></td><td>${esc(p.prazo || '-')}</td><td><span class="pill" style="${badgeCor(p.prioridade === 'Alta' ? 'alerta' : 'neutro')}">${esc(p.prioridade || 'Média')}</span></td></tr>`).join('')}
          </tbody>
        </table>
        ${pendencias.length ? `<div class="card" style="margin-top:20px;border-color:#fecaca;background:#fff6f6"><h3>Confirmar com o cliente</h3><ul>${pendencias.map((x: string) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      </div>
      <div class="rodape"><span>Check-in · ${esc(m.nome)}</span><span>Slide 4</span></div>
    </section>
  </main>
</body>
</html>`;
}

function renderBriefingHTML(tipo: Exclude<TipoDocV4, 'checkin'>, d: any, m: any): string {
  const logoCliente = m.logo?.fundoClaro || m.logo?.fundoEscuro || '';
  const tipoLabel = tipo === 'briefing_criativos' ? 'Briefing de Criativos Estáticos' : tipo === 'briefing_lp' ? 'Briefing de Landing Page' : 'Briefing de Vídeos / Reels';
  const regras = Array.isArray(d.tomEMandatorios) ? d.tomEMandatorios : [];
  const pendencias = Array.isArray(d.pendencias) ? d.pendencias : [];

  const blocos = tipo === 'briefing_criativos'
    ? (Array.isArray(d.pecas) ? d.pecas : []).map((p: any, i: number) => `
      <div class="item">
        <div class="item-head">
          <span class="num">${esc(p.codigo || `Criativo ${String(i + 1).padStart(2, '0')}`)}</span>
          <strong>${esc(p.titulo)}</strong>
          <span class="meta-pill">${esc(p.formato || '4:5')} · ${esc(p.canal || 'Meta Ads')}</span>
        </div>
        <div class="kv">
          <div><span>Conceito</span><p>${esc(p.conceito)}</p></div>
          <div><span>Headline</span><p class="destaque">${esc(p.headline)}</p></div>
          <div><span>Subtítulo / Apoio</span><p>${esc(p.sub)}</p></div>
          <div><span>CTA</span><p><strong>${esc(p.cta)}</strong></p></div>
          <div class="full"><span>Direcionamento Visual (Design)</span><p>${esc(p.direcionamentoVisual)}</p></div>
          ${p.legenda ? `<div class="full"><span>Legenda sugerida</span><p style="white-space:pre-line">${esc(p.legenda)}</p></div>` : ''}
        </div>
      </div>`).join('')
    : tipo === 'briefing_lp'
      ? (Array.isArray(d.dobras) ? d.dobras : []).map((b: any, i: number) => `
        <div class="item">
          <div class="item-head">
            <span class="num">${esc(b.ordem || `Dobra ${String(i + 1).padStart(2, '0')}`)}</span>
            <strong>${esc(b.objetivo)}</strong>
          </div>
          <div class="kv">
            <div><span>Headline</span><p class="destaque">${esc(b.headline)}</p></div>
            <div><span>Subtítulo</span><p>${esc(b.sub)}</p></div>
            <div class="full"><span>Elementos / Prova / Formulário</span><p>${esc(b.elementos)}</p></div>
            <div><span>CTA</span><p><strong>${esc(b.cta)}</strong></p></div>
          </div>
        </div>`).join('')
      : (Array.isArray(d.videos) ? d.videos : []).map((v: any, i: number) => `
        <div class="item">
          <div class="item-head">
            <span class="num">${esc(v.codigo || `Vídeo ${String(i + 1).padStart(2, '0')}`)}</span>
            <strong>${esc(v.titulo)}</strong>
            <span class="meta-pill">${esc(v.duracao || '15-30s')}</span>
          </div>
          <div class="kv">
            <div class="full"><span>Conceito</span><p>${esc(v.conceito)}</p></div>
            <div class="full"><span>Gancho (0–3s)</span><p class="destaque">${esc(v.gancho3s)}</p></div>
            <div class="full"><span>Desenvolvimento / Cenas</span><p>${esc(v.desenvolvimento)}</p></div>
            <div class="full"><span>Direcionamento Visual</span><p>${esc(v.direcionamentoVisual)}</p></div>
            <div><span>CTA</span><p><strong>${esc(v.cta)}</strong></p></div>
          </div>
        </div>`).join('');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(d.titulo || `${tipoLabel} · ${m.nome}`)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', system-ui, sans-serif; background: #f5f5f5; color: #171717; -webkit-font-smoothing: antialiased; }
    .toolbar { position: sticky; top: 0; z-index: 50; background: #171717; color: #fff; padding: 10px 24px; display: flex; align-items: center; justify-content: space-between; }
    .toolbar span { font-size: 13px; color: #d4d4d4; }
    .toolbar button { background: #e92e30; color: #fff; border: 0; padding: 8px 16px; border-radius: 8px; font-weight: 600; font-size: 13px; cursor: pointer; }
    .page { max-width: 920px; margin: 24px auto; background: #fff; border-radius: 14px; border-top: 6px solid #e92e30; padding: 40px 44px; box-shadow: 0 6px 20px rgba(0,0,0,.06); }
    .head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e5e5e5; padding-bottom: 20px; margin-bottom: 24px; }
    .head img { height: 26px; object-fit: contain; }
    .head .cl { height: 34px; max-width: 150px; object-fit: contain; }
    .kicker { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: #b92022; margin-bottom: 6px; }
    h1 { font-size: 28px; font-weight: 800; letter-spacing: -.015em; margin-bottom: 6px; }
    .resumo { font-size: 14px; color: #525252; line-height: 1.55; margin-bottom: 22px; }
    .ficha { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; background: #fafafa; border: 1px solid #e5e5e5; border-radius: 10px; padding: 16px; margin-bottom: 24px; }
    .ficha div span { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; color: #737373; margin-bottom: 3px; }
    .ficha div p { font-size: 13px; color: #171717; line-height: 1.4; }
    .regras { margin-bottom: 24px; padding: 14px 16px; border-left: 3px solid #e92e30; background: #fff6f6; border-radius: 0 8px 8px 0; }
    .regras strong { font-size: 12px; text-transform: uppercase; color: #b92022; display: block; margin-bottom: 6px; }
    .regras ul { list-style: disc; padding-left: 18px; font-size: 13px; color: #262626; display: flex; flex-direction: column; gap: 4px; }
    .item { border: 1px solid #e5e5e5; border-radius: 12px; padding: 18px 20px; margin-bottom: 16px; break-inside: avoid; }
    .item-head { display: flex; align-items: center; gap: 10px; border-bottom: 1px solid #f0f0f0; padding-bottom: 12px; margin-bottom: 14px; flex-wrap: wrap; }
    .num { background: #171717; color: #fff; font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 6px; }
    .meta-pill { margin-left: auto; font-size: 11px; font-weight: 600; background: #f5f5f5; color: #525252; padding: 4px 10px; border-radius: 999px; }
    .kv { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .kv .full { grid-column: 1 / -1; }
    .kv span { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; color: #737373; margin-bottom: 3px; }
    .kv p { font-size: 13px; color: #262626; line-height: 1.5; }
    .kv p.destaque { font-size: 15px; font-weight: 700; color: #171717; }
    @media print {
      @page { size: A4; margin: 12mm; }
      * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      body { background: #fff; }
      .toolbar { display: none; }
      .page { margin: 0; padding: 20px; box-shadow: none; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>${escAg(nomeAgencia())} · ${esc(tipoLabel)} · ${esc(m.nome)}</span>
    <button onclick="window.print()">Salvar PDF / Imprimir</button>
  </div>
  <article class="page">
    <div class="head">
      ${logoAgencia('red')}
      ${logoCliente ? `<img class="cl" src="${esc(logoCliente)}" alt="${esc(m.nome)}" />` : `<span style="font-weight:700;font-size:14px">${esc(m.nome)}</span>`}
    </div>
    <div class="kicker">${esc(tipoLabel)} · ${esc(d.periodo || 'Ciclo Atual')}</div>
    <h1>${esc(d.titulo || `${tipoLabel} · ${m.nome}`)}</h1>
    <p class="resumo">${esc(d.resumo || '')}</p>
    <div class="ficha">
      <div><span>Cliente</span><p>${esc(m.nome)}${m.squad ? ` · ${esc(m.squad)}` : ''}</p></div>
      <div><span>Objetivo</span><p>${esc(d.objetivo || '-')}</p></div>
      <div><span>Público-alvo</span><p>${esc(d.publico || m.publico || '-')}</p></div>
      <div><span>Oferta central</span><p>${esc(d.ofertaCentral || '-')}</p></div>
    </div>
    ${regras.length ? `<div class="regras"><strong>Mandatórios de marca e execução</strong><ul>${regras.map((r: string) => `<li>${esc(r)}</li>`).join('')}</ul></div>` : ''}
    ${blocos}
    ${pendencias.length ? `<div class="regras" style="margin-top:20px"><strong>Confirmar antes de produzir</strong><ul>${pendencias.map((p: string) => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
  </article>
</body>
</html>`;
}

export function documentosV4(): Plugin {
  return {
    name: 'pauta-documentos-v4',
    configureServer(server) {
      server.middlewares.use('/api/documento-v4', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        const json = (code: number, body: unknown) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(body));
        };
        try {
          const b = await corpo(req);
          const m = b.marca ?? {};
          const tipo: TipoDocV4 = ['checkin', 'briefing_criativos', 'briefing_lp', 'briefing_video'].includes(b.tipo) ? b.tipo : 'checkin';
          const bot = String(b.bot || 'estrategia');
          const cerebro = blocoCerebro(m, bot);
          const docs = Array.isArray(b.documentos) ? b.documentos.slice(0, 4) : [];
          const hist = Array.isArray(b.historico) ? b.historico.slice(-8) : [];

          const prompt = [
            `Você está montando um documento oficial da agência ${nomeAgencia()} no formato "${tipo}" para o cliente "${m.nome ?? 'Cliente'}".`,
            `Segmento: ${m.segmento ?? '-'} · Público: ${m.publico ?? '-'} · Tom: ${m.tom ?? '-'}.`,
            m.regras?.length ? `Regras da marca:\n- ${m.regras.slice(0, 12).join('\n- ')}` : '',
            docs.length ? `RELATÓRIOS / DOCUMENTOS ENVIADOS:\n${docs.map((d: any) => `--- ${d.nome} ---\n${String(d.texto ?? '').slice(0, 8000)}`).join('\n')}` : '',
            b.anterior ? `DOCUMENTO ANTERIOR (MANTENHA A MESMA ESTRUTURA E ATUALIZE COM OS NOVOS DADOS):\n${JSON.stringify(b.anterior).slice(0, 6000)}` : '',
            b.pecas?.length ? `Peças atuais: ${b.pecas.slice(0, 10).join(' | ')}` : '',
            b.tarefas?.length ? `Tarefas eKyte: ${b.tarefas.slice(0, 8).join(' | ')}` : '',
            hist.length ? `Últimas mensagens:\n${hist.map((h: any) => `- ${h.autor}: ${String(h.texto ?? '').slice(0, 350)}`).join('\n')}` : '',
            `PEDIDO DO VINICIUS: "${b.pedido ?? ''}"`,
            '',
            schemaPrompt(tipo),
            '',
            'REGRAS OBRIGATÓRIAS:',
            '- Nunca invente métricas, investimento, CPL, ROAS, preço ou prazo não informado: use [CONFIRMAR: ...] e liste em "pendencias".',
            '- Se houver relatório ou documento anterior, atualize os números mantendo a mesma estrutura e clareza.',
            blocoSkillsAgente(bot),
            blocoHumanizerUnslop(),
            '',
            cerebro.texto,
            '',
            'Responda SOMENTE com o JSON válido acima, sem markdown em volta.',
          ].filter(Boolean).join('\n');

          const r = await rodarComPlanoOpus(prompt, bot, {
            pesquisa: false,
            pastas: [cerebro.pasta],
            sistema: `Você é estrategista e coordenador sênior da ${nomeAgencia()}. Gere o JSON completo do documento oficial sem texto robótico de IA.`,
            limite: 360_000,
          });

          const dados = extrairJSON(r.texto);
          const html = tipo === 'checkin' ? renderCheckinHTML(dados, m) : renderBriefingHTML(tipo, dados, m);
          const dir = path.join(process.cwd(), 'public', 'documentos');
          fs.mkdirSync(dir, { recursive: true });
          const arqNome = `${slug(m.id || m.nome)}-${tipo}-${Date.now().toString(36)}.html`;
          const arquivo = path.join(dir, arqNome);
          fs.writeFileSync(arquivo, html, 'utf8');

          const secoes: { titulo: string; conteudo: string }[] = [];
          if (tipo === 'checkin') {
            if (dados.kpis?.length) secoes.push({ titulo: 'KPIs do Ciclo', conteudo: dados.kpis.map((k: any) => `• ${k.nome}: ${k.valor} (meta ${k.meta ?? '-'}, ${k.delta ?? '-'})`).join('\n') });
            if (dados.funil?.length) secoes.push({ titulo: 'Funil', conteudo: dados.funil.map((f: any) => `• ${f.etapa}: ${f.numero} — ${f.leitura}`).join('\n') });
            if (dados.melhoresCriativos?.length) secoes.push({ titulo: 'Melhores Criativos', conteudo: dados.melhoresCriativos.map((c: any) => `• ${c.nome} (${c.formato}): ${c.porqueFuncionou}`).join('\n') });
          } else {
            const lista = dados.pecas ?? dados.dobras ?? dados.videos ?? [];
            for (const item of lista) {
              secoes.push({
                titulo: `${item.codigo ?? item.ordem ?? ''} · ${item.titulo ?? item.objetivo ?? ''}`.trim(),
                conteudo: Object.entries(item).filter(([k]) => !['codigo', 'titulo'].includes(k)).map(([k, v]) => `${k}: ${v}`).join('\n'),
              });
            }
          }

          const itens = (dados.planoProximoCiclo ?? []).map((p: any) => ({
            texto: p.acao,
            detalhe: `${p.dono ?? '-'} · ${p.prazo ?? '-'}`,
            bot: /design/i.test(p.dono) ? 'design' : /motion|vídeo/i.test(p.dono) ? 'motion' : /web|lp/i.test(p.dono) ? 'web' : /tráfego/i.test(p.dono) ? 'trafego' : /social/i.test(p.dono) ? 'social' : 'coordenacao',
          }));

          if (m.id && m.id !== 'livre') {
            guardarDoAgente(m.id, dados);
            gravarNota(
              m.id,
              tipo === 'checkin' ? 'checkins' : 'pautas',
              String(dados.titulo || tipo),
              [dados.resumo ?? '', ...secoes.map((s) => `## ${s.titulo}\n${s.conteudo}`)].filter(Boolean).join('\n\n'),
            );
          }

          return json(200, {
            htmlUrl: `/documentos/${arqNome}?v=${Date.now()}`,
            arquivo,
            tipo,
            titulo: String(dados.titulo || tipo),
            resumo: String(dados.resumo || ''),
            dados,
            secoes,
            itens,
            pendencias: Array.isArray(dados.pendencias) ? dados.pendencias : [],
            motor: r.motor,
            modelo: r.modelo,
            trocou: r.trocou,
          });
        } catch (e) {
          return json(500, { erro: e instanceof Error ? e.message : String(e) });
        }
      });
    },
  };
}
