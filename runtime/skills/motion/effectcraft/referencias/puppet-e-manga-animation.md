# Puppet, mangá animation e limited animation

Fonte: "Manual de Mangá Animation – After Effects" (Downloads do Vinicius, 16 p., baseado no tutorial do NotKronito). Complementa `rig-objetos-e-personagens.md` (rig = articulações rígidas; **puppet = deformar a própria imagem** em partes orgânicas). Aqui: o que fazer no After Effects/EffectCraft **e** como reproduzir no motor 2.5D em HTML.

## 1. Quando usar
| Cena | Técnica | Resultado |
|---|---|---|
| Imagem/painel estático que precisa "viver" | recortes + puppet + transform | cabelo, tecido, fumaça, cauda, papel se mexendo de leve |
| Ação rápida (soco, corte, entrada brusca) | smear + corte seco + tremor + flash | impacto estilo anime |
| Personagem falando | bocas por visema + piscar | diálogo convincente |
| Vento | puppet + turbulent displace | movimento orgânico |
| Câmera num painel | parallax 2.5D + zoom/pan | profundidade |
Regra: puppet é **sutil** (amplitude pequena) e **com função** (vento, respiração, reação ao impacto). Nada de deformar o rosto.

## 2. Pipeline (8 passos)
1. **Escolher a imagem**: ação clara, assunto legível, fundo separável.
2. **Upscale** antes de animar (Magnific `images_upscale` ou Real-ESRGAN); trabalhe em 2× o tamanho final. Evita pixel no zoom.
3. **Analisar** o que anima: cabelo, olhos, boca, braço, roupa, objeto, fundo.
4. **Recortar** em camadas (PhotoCraft ou fundo verde + `chroma.py`): personagem inteiro, depois **apagar do corpo original as partes recortadas** (braço, olhos) para não duplicar; cabelo/roupa/objetos separados; olhos com **duas máscaras** (pálpebra superior e inferior); 5–8 bocas.
5. **Montar**: pivôs nas articulações, nomes claros (`PERS_CORPO`, `PERS_CABELO`, `PERS_OLHO_SUP`…).
6. **Animar**: transform + puppet + smears + efeitos.
7. **Acabamento**: sombra, grão 2–6%, vinheta 10–25%, cor no final (grade depois do parallax), som.
8. **Exportar**: MP4 H.264; Reels 1080×1920.

## 3. Puppet (pinos sobre malha)
**Tipos (AE) — não são equivalentes:** Position (move a malha em volta), Starch (dá rigidez, não move: rosto, olho, traço, objeto rígido), Bend (escala e rotação local **sem** mover o ponto: dobra, torção), Advanced (escala, rotação **e** posição no mesmo ponto), Overlap (o que fica na frente quando a malha cruza). Antes de pôr pinos, rode a árvore de decisão (`after-effects-aprofundamento.md` §1): parte rígida vai por parenting, área escondida é reconstruída antes, pose impossível pede arte alternativa.
**Regras:**
- 3–5 pinos por parte: **1–2 na base prendendo** + **2–3 nas pontas movendo**. Pino na articulação e pouco além, nunca no meio.
- Starch onde não pode deformar (rosto, olhos, logo, texto).
- Keyframes espaçados 1–2 s, ease (F9) e Graph Editor; para loop, o último keyframe = o primeiro.
- Linha cortando a imagem = malha menor que a arte → aumentar **Expansion** (5–20). Triângulos 300–500 em 1080p.
- Puxar demais estraga: amplitude pequena; prefira separar em mais camadas.
- Gravação ao vivo (Ctrl + arrastar o pino) para movimento orgânico; depois **Smoother** para tirar tremor.
- Cabelo com balanço automático: plugins de ossos (ex.: BAO Bones; confirmar nome e versão antes de citar).

### Puppet no motor HTML (malha em canvas)
Imagem dividida em grade; cada vértice se desloca pela média ponderada dos pinos (peso `1/(dist² + ε)`); Starch = pino com deslocamento zero e peso alto. Cada triângulo é desenhado com transformação afim. **Função pura de `t`** (sem estado entre quadros).
```js
// puppet(ctx, img, pins, opt) — pins: [{x,y, dx:(t)=>px, dy:(t)=>px, starch:false, w:1}]
function puppet(ctx, img, pins, t, { cols = 14, rows = 20, eps = 900 } = {}) {
  const W = img.width, H = img.height, V = [];
  const P = pins.map((p) => ({ x: p.x, y: p.y, ox: p.starch ? 0 : p.dx(t), oy: p.starch ? 0 : p.dy(t), w: (p.w || 1) * (p.starch ? 4 : 1) }));
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const x = (i / cols) * W, y = (j / rows) * H; let sx = 0, sy = 0, sw = 0;
    for (const p of P) { const w = p.w / ((x - p.x) ** 2 + (y - p.y) ** 2 + eps); sx += w * p.ox; sy += w * p.oy; sw += w; }
    V.push([x, y, x + sx / sw, y + sy / sw]);
  }
  const tri = (a, b, c) => { // mapeia triângulo da imagem (u,v) para o destino (x,y)
    const [u0, v0, x0, y0] = a, [u1, v1, x1, y1] = b, [u2, v2, x2, y2] = c;
    const d = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1); if (!d) return;
    const A = (x0 * (v1 - v2) + x1 * (v2 - v0) + x2 * (v0 - v1)) / d, B = (x0 * (u2 - u1) + x1 * (u0 - u2) + x2 * (u1 - u0)) / d;
    const C = (y0 * (v1 - v2) + y1 * (v2 - v0) + y2 * (v0 - v1)) / d, D = (y0 * (u2 - u1) + y1 * (u0 - u2) + y2 * (u1 - u0)) / d;
    const E = x0 - A * u0 - B * v0, F = y0 - C * u0 - D * v0;
    // recorte do triângulo levemente ampliado (0,8 px) a partir do centro: esconde a costura entre triângulos
    const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, g = (x, y) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + (x - cx) / l * 0.8, y + (y - cy) / l * 0.8]; };
    const [a0, b0] = g(x0, y0), [a1, b1] = g(x1, y1), [a2, b2] = g(x2, y2);
    ctx.save(); ctx.beginPath(); ctx.moveTo(a0, b0); ctx.lineTo(a1, b1); ctx.lineTo(a2, b2); ctx.closePath();
    ctx.clip(); ctx.setTransform(A, C, B, D, E, F); ctx.drawImage(img, 0, 0); ctx.restore();
  };
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const at = (i, j) => V[j * (cols + 1) + i];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { tri(at(i, j), at(i + 1, j), at(i + 1, j + 1)); tri(at(i, j), at(i + 1, j + 1), at(i, j + 1)); }
}
// cabelo ao vento: base presa, pontas balançando (loop de 3 s)
// pins = [{x:120,y:40,starch:true},{x:260,y:30,starch:true},{x:90,y:300,dx:t=>14*Math.sin(t*2.1),dy:t=>4*Math.sin(t*4.2)},{x:240,y:330,dx:t=>18*Math.sin(t*2.1+0.6),dy:()=>0}]
```
Testado em 27/11/2026 (cabeça de mármore 723×1345, 4 pinos, render pelo `render.mjs`): sem a ampliação de 0,8 px aparecem fios da malha no rosto; com ela, limpo. Teste em `Desktop/XAVIER.WEBP/_sistema/skill-motion-export/teste-puppet/`.
Cuidados: canvas com margem transparente em volta (expansion); malha 14×20 basta para 1080p.

**Atalho sem malha (vento, fumaça, tecido):** filtro SVG `feTurbulence` (`baseFrequency` 0,008–0,02, `seed` fixo) + `feDisplacementMap` (`scale` 10–30), animando o `seed`/offset ou o `scale` por `t` = equivalente ao **Turbulent Displace** do AE (Amount 10–30, Size 20–60, Evolution 0→2 voltas em 2–4 s). Aplique só na camada do cabelo/roupa e com máscara para não mexer o rosto.

## 4. Limited animation (o "feel" de anime)
Anime anima em **2s** (12 fps efetivos) ou **3s** (8 fps) com poucas poses fortes. Use em personagem/objeto, **não** na câmera nem no texto (que seguem a 60 fps lisos).
| Estilo | fps efetivo | AE | Motor HTML |
|---|---|---|---|
| Anime clássico | 8 | `posterizeTime(8); value` | `tq = Math.floor(t*8)/8` |
| Anime moderno | 12 | `posterizeTime(12)` | `Math.floor(t*12)/12` |
| Ação fluida | 24/30 | normal | `t` |
Pose a pose: 3–5 poses-chave; 2–4 intermediários por ação; o intermediário mais perto da pose inicial = mais esforço no fim. Ação rápida: menos intermediários + smear.

## 5. Smears (impacto)
> Smear, rastro (Echo) e motion blur são técnicas diferentes (`after-effects-aprofundamento.md` §6); uma pose forte pode funcionar melhor sem nenhum dos três.
Quadro distorcido entre duas poses que vende velocidade. **1–3 quadros**, só em ação rápida (ataque, mudança brusca de direção, entrada/saída rápida, objeto arremessado). Nunca em movimento lento ou diálogo.
| Tipo | Como (AE) | Como (HTML) |
|---|---|---|
| Alongamento | cópia da camada esticada na direção do movimento (puppet/scale) | `scaleX = 1 + 0.6*vel` com origem na traseira, só nos quadros do pico |
| Múltiplas imagens | 2–4 cópias deslocadas | 3 cópias da camada com `opacity` 0,6/0,35/0,15 atrás na trajetória (posição em `t−1/60`, `t−2/60`…) |
| Multi-braço/perna | 2–3 cópias do membro em ângulos sucessivos | mesmo, girando pelo pivô |
| Distorção | forma "derretida" | `feDisplacementMap` forte por 2 quadros |
Reforço: motion blur (shutter 180), linhas de velocidade, flash branco 0→100→0 em 2–3 quadros, tremor que decai (`amp·sin(18u)·e^(−6u)`), SFX whoosh 2–4 quadros **antes** do pico e hit no impacto.

## 6. Olhos, boca, expressões
- **Piscar**: pálpebra superior desce (máscara ou camada) em 2–3 quadros, sobe em 3–4; intervalo 3–6 s, variando (`seed`).
- **Olhar**: íris/pupila presa num raio (12 px): `v = alvo − pos; if (|v| > r) v = v/|v|·r`. Olhos 2–4 quadros antes da cabeça.
- **Boca**: 5–8 visemas (PT-BR: A, E, O, M/B/P, descanso bastam), troca por tempo de palavra (`palavras.json`) com **1–2 quadros de antecipação**; estilizado = aberta/fechada/sorriso.

## 7. Câmera e acabamento no painel
- Parallax por planos (2D simples: fundo 40 px, meio 120 px, frente 280 px de deslocamento; no motor 2.5D, use `d`).
- Zoom/pan lento no painel; tremor só no impacto; speed ramp para acelerar/desacelerar.
- Sombra do personagem: cópia preta, desfoque, *multiply*, direção coerente. Grão 2–6%, vinheta, glow em olhos/energia, glitch 3–8 quadros só se o tema pedir.
- Mix: voz −12 a −6 dBFS, música −18 a −24 dB, total −14 LUFS.

## 8. Erros comuns
| Problema | Causa | Solução |
|---|---|---|
| Pixel no zoom | resolução baixa | upscale antes |
| Linha cortando no puppet | malha menor que a arte | expansion / margem transparente |
| Deformação exagerada | pino puxado demais | reduzir amplitude, mais Starch |
| Movimento "flutuante" | sem peso | antecipação + assentamento |
| Smear esquisito | distorção demais | alongar menos ou usar múltiplas imagens |
| Parte duplicada | recorte não apagado do corpo | apagar a parte recortada da camada original |
| Cor diferente entre camadas | grade antes do parallax | grade no final, sobre tudo |

## 9. Conferência (rubrica 0–100, meta ≥ 80)
Recortes e separação 20 · limited animation coerente 15 · smears e impacto 20 · puppet orgânico 15 · câmera e parallax 10 · acabamento 10 · técnica 10.
Checklist: upscale feito · recortes limpos sem duplicação · malha com margem · smear em 1–3 quadros · rosto travado (Starch) · som no transiente · grão e vinheta sutis · loop sem salto.

## 10. Prompt para gerar imagem própria para puppet
"[ASSUNTO] em pose de ação clara, fundo simples, partes bem separadas (cabelo, roupa, braços sem cruzar o corpo), linhas limpas, alta resolução, sem texto, margem livre nas bordas" — para recorte, acrescente `isolated on a flat solid chroma green background (#00FF00)`. Não use personagens de mangá/anime existentes (direitos): crie personagem próprio.
