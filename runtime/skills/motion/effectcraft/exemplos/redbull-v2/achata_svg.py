"""Achata um caminho SVG (com transformações dos grupos) numa polilinha em pixels, escalada para LARGURA.
Uso: python3 achata_svg.py arquivo.svg id_do_path LARGURA nome_var >> pista.jsx"""
import re, sys, math
import xml.etree.ElementTree as ET
arq, pid, LARG, var = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
root = ET.parse(arq).getroot(); par = {c: p for p in root.iter() for c in p}
alvo = [e for e in root.iter() if e.get('id') == pid][0]
def mat(t):
    M = [1, 0, 0, 1, 0, 0]
    for nome, args in re.findall(r'(\w+)\(([^)]*)\)', t or ''):
        a = [float(x) for x in re.findall(r'-?[\d.]+(?:e-?\d+)?', args)]
        if nome == 'translate': N = [1, 0, 0, 1, a[0], a[1] if len(a) > 1 else 0]
        elif nome == 'scale': N = [a[0], 0, 0, a[1] if len(a) > 1 else a[0], 0, 0]
        elif nome == 'matrix': N = a
        elif nome == 'rotate':
            r = math.radians(a[0]); c, s = math.cos(r), math.sin(r); N = [c, s, -s, c, 0, 0]
            if len(a) == 3: N = mul(mul([1, 0, 0, 1, a[1], a[2]], N), [1, 0, 0, 1, -a[1], -a[2]])
        else: continue
        M = mul(M, N)
    return M
def mul(A, B): return [A[0]*B[0]+A[2]*B[1], A[1]*B[0]+A[3]*B[1], A[0]*B[2]+A[2]*B[3], A[1]*B[2]+A[3]*B[3], A[0]*B[4]+A[2]*B[5]+A[4], A[1]*B[4]+A[3]*B[5]+A[5]]
cad = [alvo]; e = alvo
while e in par: e = par[e]; cad.append(e)
M = [1, 0, 0, 1, 0, 0]
for e in reversed(cad): M = mul(M, mat(e.get('transform')))
toks = re.findall(r'[MmLlHhVvCcSsQqZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?', alvo.get('d'))
pts = []; i = 0; cmd = None; x = y = 0; sx = sy = 0; pc = None
def num():
    global i; v = float(toks[i]); i += 1; return v
def bez(p0, p1, p2, p3):
    for k in range(1, 13):
        u = k / 12; a, b, c, d = (1-u)**3, 3*u*(1-u)**2, 3*u*u*(1-u), u**3
        pts.append((a*p0[0]+b*p1[0]+c*p2[0]+d*p3[0], a*p0[1]+b*p1[1]+c*p2[1]+d*p3[1]))
while i < len(toks):
    if re.match(r'[A-Za-z]', toks[i]): cmd = toks[i]; i += 1
    rel = cmd.islower(); C = cmd.upper()
    if C == 'Z': pts.append((sx, sy)); x, y = sx, sy; continue
    if C == 'M':
        nx, ny = num(), num(); x, y = (x+nx, y+ny) if rel else (nx, ny); sx, sy = x, y; pts.append((x, y)); cmd = 'l' if rel else 'L'
    elif C == 'L': nx, ny = num(), num(); x, y = (x+nx, y+ny) if rel else (nx, ny); pts.append((x, y))
    elif C == 'H': nx = num(); x = x+nx if rel else nx; pts.append((x, y))
    elif C == 'V': ny = num(); y = y+ny if rel else ny; pts.append((x, y))
    elif C == 'C':
        a = [num() for _ in range(6)]
        if rel: a = [a[0]+x, a[1]+y, a[2]+x, a[3]+y, a[4]+x, a[5]+y]
        bez((x, y), (a[0], a[1]), (a[2], a[3]), (a[4], a[5])); pc = (a[2], a[3]); x, y = a[4], a[5]
    elif C == 'S':
        a = [num() for _ in range(4)]
        if rel: a = [a[0]+x, a[1]+y, a[2]+x, a[3]+y]
        c1 = (2*x-pc[0], 2*y-pc[1]) if pc else (x, y)
        bez((x, y), c1, (a[0], a[1]), (a[2], a[3])); pc = (a[0], a[1]); x, y = a[2], a[3]
    elif C == 'Q':
        a = [num() for _ in range(4)]
        if rel: a = [a[0]+x, a[1]+y, a[2]+x, a[3]+y]
        bez((x, y), (x+2/3*(a[0]-x), y+2/3*(a[1]-y)), (a[2]+2/3*(a[0]-a[2]), a[3]+2/3*(a[1]-a[3])), (a[2], a[3])); x, y = a[2], a[3]
pts = [(M[0]*px+M[2]*py+M[4], M[1]*px+M[3]*py+M[5]) for px, py in pts]
x0 = min(p[0] for p in pts); y0 = min(p[1] for p in pts); W = max(p[0] for p in pts)-x0; H = max(p[1] for p in pts)-y0
k = LARG / W; pad = 20
d = 'M' + ' L'.join(f'{(px-x0)*k+pad:.1f} {(py-y0)*k+pad:.1f}' for px, py in pts)
print(f'var {var} = {{ d: "{d}", w: {W*k+2*pad:.1f}, h: {H*k+2*pad:.1f} }};')
