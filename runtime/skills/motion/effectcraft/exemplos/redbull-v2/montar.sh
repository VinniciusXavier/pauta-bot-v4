#!/bin/zsh
# junta cabeçalho + medidas + peças + cenas no redbull.jsx e roda no EffectCraft
cd ${0:a:h}
/usr/bin/python3 dims.py 2>/dev/null || python3 dims.py
cat cabeca.jsx dims.jsx pecas.jsx cenas.jsx > redbull.jsx
rm -f redbull.ecproj
~/Developer/artcraft/bin/effectcraft-cli-0.14.0-macos-universal/effectcraft-cli script "$PWD/redbull.jsx" --empty > saida_script.txt 2>&1; tail -6 saida_script.txt
