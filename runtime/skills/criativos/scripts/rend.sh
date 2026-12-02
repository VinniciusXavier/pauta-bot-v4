#!/bin/bash
# uso: rend.sh <pasta> arquivo1 arquivo2 ... (sem extensão). Renderiza, mede contraste e monta _lote.png
pasta="$1"; shift
D="$(cd "$(dirname "$0")" && pwd)"
cd "$pasta"
for f in "$@"; do
  node "$D/shot.mjs" $f.html $f.png | python -c "import sys,json;d=json.loads(sys.stdin.read());print('$f','fora:',d['textoForaDaTela'],'avisos:',d['avisos'])"
  node "$D/contraste.mjs" $f.html | python -c "import sys,json;d=json.load(sys.stdin);print('  contraste:',[(r['t'][:14],r['pctFalha'],r['piorRazao']) for r in d['abaixoDoMinimo']])"
done
python - "$@" <<'EOP'
import sys
from PIL import Image
names=sys.argv[1:]
tw,th=432,540
cols=min(len(names),4); rows=(len(names)+cols-1)//cols
sh=Image.new('RGB',(cols*(tw+10)+10,rows*(th+10)+10),(200,195,185))
for i,n in enumerate(names):
    im=Image.open(n+'.png').convert('RGB').resize((tw,th),Image.LANCZOS)
    sh.paste(im,(10+(i%cols)*(tw+10),10+(i//cols)*(th+10)))
sh.save('_lote.png')
EOP
