# Branding · Bot Design

- `prancha.html` / `prancha.png`: comparação das 3 direções (logo claro/escuro/mono + teste 16/32/256 + ícone de app).
- `logo/<direção>/*.svg`: símbolo e logo (claro, escuro, mono preto, mono branco) + `app-icon.svg`.
- `logo/<direção>/png/`: símbolos em 16/32/256/1024 px; logos em 1200×256.
- `_build/gerar.py` gera os SVGs; `_build/render.py` gera os PNGs (Edge headless + Pillow).

Pendência: a palavra "botdesign" está como texto (Inter/Segoe UI). Depois da escolha, converter em contornos (VectorCraft/Figma) para não depender da fonte instalada.
