"""E2E da interface compilada, com estado fictício e todas as APIs interceptadas.
Requer Python 3, Playwright, Pillow e Chromium local. Após npm run build:
python scripts/piloto-criativos-browser.test.py [--saida /pasta/para-as-evidencias]
"""
import argparse, contextlib, functools, io, json, os, shutil, tempfile, threading, zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from xml.etree import ElementTree as ET
from urllib.parse import urlsplit
from PIL import Image, ImageChops, ImageDraw
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parents[1]
S = '{http://www.w3.org/2000/svg}'
IK = '{http://www.inkscape.org/namespaces/inkscape}'
XL = '{http://www.w3.org/1999/xlink}'
def bild(cor):
    # Padrão geométrico de calibração de crop; não é uma foto de cliente.
    img=Image.new('RGB',(500,350),cor); d=ImageDraw.Draw(img)
    for x in range(-350,650,38): d.line((x,350,x+400,0),fill='#fff1d6',width=9)
    d.rectangle((45,55,380,240),outline='#172c35',width=12)
    o=io.BytesIO();img.save(o,format='PNG');return o.getvalue()

def validar(zip_path):
    with zipfile.ZipFile(zip_path) as z:
        assert set(z.namelist()) == {'feed.svg','feed.png','story.svg','story.png'}
        formatos={}
        for f,h in [('feed',1350),('story',1920)]:
            xml=z.read(f+'.svg'); img=Image.open(io.BytesIO(z.read(f+'.png'))).convert('RGB'); root=ET.fromstring(xml)
            assert img.size==(1080,h) and root.attrib['height']==str(h)
            assert b'Nota interna' not in xml and b'ensaio da equipe' not in xml
            grupos={a.attrib['id']:a for a in root.findall(S+'g')}
            assert len(grupos)==9 and all(g.get(IK+'groupmode')=='layer' for g in grupos.values())
            assert grupos['foto'].find(S+'image').get(XL+'href').startswith('data:image/png;')
            assert grupos['logo'].find(S+'image').get(XL+'href').startswith('data:image/png;')
            assert ''.join(grupos['informacao'].itertext())=='Sábado, 19h'
            assert img.getcolors(1_500_000) and len(img.getcolors(1_500_000))>80
            formatos[f]=(grupos,img)
        assert formatos['feed'][0]['foto'].find(S+'image').get('y')!=formatos['story'][0]['foto'].find(S+'image').get('y')
        return formatos

def ver_revisao(antes,depois,alvo):
    for f in ['feed','story']:
        g0,i0=antes[f];g1,i1=depois[f]
        assert {k for k in g0 if ET.tostring(g0[k])!=ET.tostring(g1[k])}=={alvo}
        diff=ImageChops.difference(i0,i1).getbbox(); assert diff
        if alvo=='foto':
            im=g1['foto'].find(S+'image'); y=int(im.get('y')); ymax=y+int(im.get('height'))
            assert y <= diff[1]<diff[3] <= ymax
        elif alvo in ('titulo','cta'):
            alltext=[g.find(S+'text') for g in [g0[alvo],g1[alvo]]]
            bounds=[int(l.get('y')) for t in alltext for l in t.findall(S+'tspan')]
            px=max(int(t.get('font-size')) for t in alltext)
            assert min(bounds)-px*1.2<=diff[1]<diff[3]<=max(bounds)+px*.4

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def run(out):
    fx=json.loads((BASE/'scripts/fixtures/piloto-criativos/mostra.json').read_text())
    marca,post=fx['marca'],fx['post']
    # A peça exige foto e logo de origem. A URL é fictícia; o piloto jamais a busca.
    marca['logo']={'fundoEscuro':'/mock/logo.png'}; post['foto']='url(/mock/foto.png)';post['semLogo']=False
    peca={'id':'peca-demo','marcaId':marca['id'],'threadId':'conversa-demo','botId':'design','titulo':post['titulo'],'destino':'Feed','ativa':1,'status':'rascunho','versoes':[{'n':1,'hora':'10:00','nota':'Versão de bancada','conteudo':post}]}
    thread={'id':'conversa-demo','marcaId':marca['id'],'botId':'design','titulo':'Sessão fictícia','pecaId':peca['id'],'atualizado':1,'mensagens':[{'id':'m1','autor':'voce','hora':'10:00','texto':'Preparar o post da mostra.'}]}
    state={'marcas':[marca],'marcaId':marca['id'],'pecas':[peca],'threads':[thread],'threadId':thread['id'],'painel':540}
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=BASE/'dist'));th=threading.Thread(target=server.serve_forever,daemon=True);th.start()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or shutil.which('chromium') or shutil.which('google-chrome'), args=['--disable-background-networking'])
            ctx=browser.new_context(accept_downloads=True,viewport={'width':1440,'height':960},service_workers='block')
            calls=[]
            def intercept(route):
                u=urlsplit(route.request.url)
                if u.scheme in ('data','blob'): return route.continue_()
                if u.hostname!='127.0.0.1': return route.abort()
                if u.path.startswith('/api/'):
                    calls.append(u.path)
                    respostas={'/api/estado':{},'/api/skills':{'skills':[]},'/api/contas':{'contas':[],'provedores':[]},'/api/organizadores/status':{'servicos':[],'organizadores':[]}}
                    return route.fulfill(status=200 if u.path in respostas else 503,content_type='application/json',body=json.dumps(respostas.get(u.path,{})))
                if u.path.startswith('/mock/'): return route.fulfill(status=200,content_type='image/png',body=bild('#c07131'))
                return route.continue_()
            ctx.route('**/*',intercept)
            ctx.add_init_script("localStorage.setItem('pauta-bot:onboarded','1');localStorage.setItem('bot-design:v7',"+json.dumps(json.dumps(state))+");")
            pg=ctx.new_page(); errors=[]; pg.on('pageerror',lambda e: errors.append(str(e)))
            pg.goto('http://127.0.0.1:'+str(server.server_port))
            # A peça ativa abre diretamente em Tela do chat clássico (sem passar pela Central).
            assert pg.get_by_role('main').get_attribute('class') == 'chat'
            assert pg.get_by_role('button',name='Tela',exact=True).get_attribute('aria-pressed') == 'true'
            box=pg.get_by_role('region',name='Piloto de criativos')
            try: box.get_by_role('button',name='Abrir piloto local').click(timeout=6000)
            except Exception as e: raise RuntimeError(f'Falha no painel: {errors}; chamadas {calls}; estado: {pg.locator("body").inner_text()[:250]}') from e
            box.get_by_role('button',name='Conferir nos dois formatos').click()
            assert 'briefing original' in box.get_by_role('alert').inner_text()
            box.get_by_label('Briefing original').fill(fx['original'])
            box.get_by_label('Trechos obrigatórios').fill('\n'.join(fx['obrigatorios']))
            box.get_by_role('button',name='Conferir nos dois formatos').click(); assert 'foto' in box.get_by_role('alert').inner_text()
            def anexar(n,c): box.get_by_label(n).set_input_files({'name':'teste.png','mimeType':'image/png','buffer':bild(c)})
            anexar('Foto original','#ba6833')
            box.get_by_role('button',name='Conferir nos dois formatos').click(); assert 'logo' in box.get_by_role('alert').inner_text()
            anexar('Logo original','#eac483')
            def pacote(rev):
                box.get_by_role('button',name='Conferir nos dois formatos' if rev==1 else 'Conferir nova revisão').click()
                with pg.expect_download() as dl: box.get_by_role('button',name='Baixar SVG + PNG (2 formatos)').click(timeout=10000)
                file=out/f'r{rev}.zip'; dl.value.save_as(file); return validar(file)
            a=pacote(1)
            def troca(n,texto):
                box.get_by_role('textbox',name=n,exact=True).fill(texto)
                assert not box.get_by_role('button',name='Baixar SVG + PNG (2 formatos)').is_visible()
            troca('Título','Frequência de sábado'); b=pacote(2); ver_revisao(a,b,'titulo')
            troca('Chamada para ação','Reservar uma vaga'); c=pacote(3); ver_revisao(b,c,'cta')
            anexar('Foto original','#446d78'); d=pacote(4); ver_revisao(c,d,'foto')
            with pg.expect_download() as dl: box.get_by_role('button',name='Baixar ficha interna com briefing').click()
            fp=out/'ficha-interna.json';dl.value.save_as(fp);ficha=json.loads(fp.read_text());assert ficha['original']==fx['original'] and ficha['revisao']==4
            assert ficha['peca']==peca['id'] and ficha['versaoOrigem']==1
            troca('Informações e oferta','Sábado, 20h'); box.get_by_role('button',name='Conferir nova revisão').click(); assert 'Falta na arte' in box.get_by_role('alert').inner_text()
            assert not box.get_by_role('button',name='Baixar SVG + PNG (2 formatos)').is_visible()
            assert not errors, errors
            assert not any('/criativo' in c or '/imagem/gerar' in c for c in calls), calls
            browser.close()
    finally: server.shutdown();server.server_close()
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--saida',type=Path);args=parser.parse_args()
    with contextlib.ExitStack() as stack:
        out=args.saida or Path(stack.enter_context(tempfile.TemporaryDirectory()));out.mkdir(parents=True,exist_ok=True);run(out)
    print('OK: painel real → obrigatórios/originais → ZIP SVG/PNG de 2 formatos → 3 revisões isoladas (título, CTA, foto) → bloqueio de alteração obrigatória. APIs simuladas, sem provedores.')
