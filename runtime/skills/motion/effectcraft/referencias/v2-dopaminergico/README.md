# Referências do estilo v2 · Dopaminérgico

Tudo que o Leonam mandou como referência no Reel da Red Bull (24/10/2026), com as folhas extraídas quadro a quadro.
**Leia primeiro `DIRETRIZES.md`**: as regras, o que fazer e o que não fazer. Ele prevalece sobre os relatórios.

## As referências

| Pasta em `folhas/` | Vídeo | Link | Usar? |
|---|---|---|---|
| `01-backstage-segredo-videos-virais` | Fly Media · "O SEGREDO para fazer vídeos virais" | https://www.youtube.com/watch?v=UFYZA5elwuY | Sim |
| `02-backstage-quintal-hollywood` | Fly Media · "Ele transformou seu quintal em Hollywood" | https://www.youtube.com/watch?v=54o5-x3k-pE | Sim |
| `03-backstage-capacete-senna` | Fly Media · "Os bastidores do capacete do Ayrton Senna" | https://www.youtube.com/watch?v=JS1-ZWCdTSU | Sim |
| `04-backstage-piloto-f1-NAO-COPIAR` | Fly Media · "Como virar um piloto de Fórmula 1" | https://www.youtube.com/watch?v=u10Ll6aFcko | **Não**: "não da F1". Guardado só para comparar |
| `05-backstage-corridas-thiago-vivacqua` | Fly Media · "Os bastidores das corridas, Thiago Vivacqua" | https://www.youtube.com/watch?v=q_US0aWEO3k | Sim |
| `06-backstage-apostas-gabriel-laranjeira` | Fly Media · "Os Bastidores das Apostas Esportivas, Gabriel Laranjeira" | https://www.youtube.com/watch?v=C2LHKcbMTew | Sim |
| `07-foco-5-bilionarios` | Canal Foco · "5 Bilionários x 5 Empresários", ep. 4 | https://www.youtube.com/watch?v=PJkaoGcXrXQ | Sim, **o efeito da coroa** (folhas `coroa_*`) |
| `08-transicoes-e-cortes` | Cortes e transições medidos (pixel, whip, zoom) | vários | Corte seco + borrão sim; whip não |
| `09-minecraft-hit` | Minecraft Hit / Steve "oof" | https://www.youtube.com/shorts/KfaY0fcR-iw · https://www.youtube.com/watch?v=9iMDchSHfy4 | Sim, no dano (áudio em `sons/`) |
| `10-escolhas-da-sessao` | O que comparamos e escolhemos: coroas, grifos a pincel, setas de giz, overlays, luzes, pistas, dose da lente, capa | — | Ver o que foi aprovado |

Pastas `01-02-quadros-chave`, `03-04-quadros-chave` e `05-06-quadros-chave`: quadros grandes (720 px) de cada efeito, com o nome do efeito no arquivo (ex.: `chave_circulo.jpg`, `chave_cartao_nome_max.jpg`).

Dentro de cada referência:
- `folhas/`: folhas de contato a 2 fps (Foco a 1 fps) dos primeiros ~2 min, para ver a estrutura e o ritmo.
- `quadros/`: tiras a 8–15 fps de cada efeito, para medir duração e easing (a 15 fps cada quadro ≈ 67 ms).

## Outras pastas
- `relatorios/`: as análises quadro a quadro, com timestamp, ms, cor e easing de cada efeito.
  - `A-backstage-virais-e-quintal.md` (01 e 02)
  - `B-backstage-senna-e-f1.md` (03 e 04)
  - `C-backstage-corridas-e-apostas.md` (05 e 06)
  - `sintese-gramatica.md`: a primeira síntese; parte dela foi reprovada depois (ver aviso no topo).
- `videos/`: os trechos baixados (primeiros 125 s; Foco 200 s). Fora do Git (pesam 66 MB).
- `sons/`: o hit do Minecraft.

## Para regerar folhas
```bash
ffmpeg -v error -i VIDEO -vf "fps=2,scale=240:-1,tile=10x5" folha_%02d.jpg
ffmpeg -v error -ss T -t 2 -i VIDEO -vf "fps=15,scale=360:-1,tile=6x5" efeito.jpg
```
