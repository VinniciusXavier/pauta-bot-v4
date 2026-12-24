"""Smoke real da entrada / do build limpo. Usa apenas Python Playwright+Chromium e dados fictícios.
npm run build:limpo && python tests/central-browser.py --evidencias /tmp/qa-central
Não inicia backend, login ou provedor. API /estado é simulada, não contato externo."""
import argparse, json, os, shutil, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

parser=argparse.ArgumentParser()
parser.add_argument('--evidencias', default='/tmp/qa-central')
args=parser.parse_args()
out=Path(args.evidencias);out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='dist'))
threading.Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}'
def brand(id,n,sig):
    return dict(id=id,nome=n,sigla=sig,segmento='Marca de demonstração',publico='Fictício',paleta=[],regras=[],aprendizados=[],estudos=[],arquivos=[])
a=brand('cobalto','Oficina Cobalto','OC');b=brand('cedro','Edição Cedro','EC')
def msg(id,autor,texto,**extra): return dict(id=id,autor=autor,texto=texto,hora='10:15',**extra)
def thread(id,t,mensagens,cliente='cobalto',**extra):return dict(id=id,titulo=t,marcaId=cliente,botId='design',atualizado=1000,mensagens=mensagens,**extra)
def peca(id,t,tit,st,v=1):
    return dict(id=id,threadId=t,marcaId='cobalto',botId='design',titulo=tit,destino='Revisão interna',status=st,ativa=v,
                versoes=[dict(n=n,nota=(['Primeira proposta','Título encurtado'][n-1]),hora='10:15',conteudo=dict(tipo='plano',resumo='Entrega fictícia.',itens=[])) for n in range(1,v+1)])
dados={'marcaId':'cobalto','marcas':[a,b],'skin':'daylight',
       'threads':[thread('t1','Cartaz das oficinas',[msg('m1','voce','Apresentar as oficinas de impressão manual.',anexos=[dict(id='f1',nome='Programa-ficticio.txt',tipo='outro')]),msg('m2','voce','Encurtar o título. Manter o texto original no histórico.')],pecaId='p1'),
                  thread('t2','Guia do participante',[msg('m3','voce','Preparar guia de demonstração.' )],pecaId='p2'),
                  thread('t3','Calendário da mostra',[msg('m4','voce','Verificar insumos do calendário.'),msg('m5','bot','Dependência registrada.',botId='design',equipes=[dict(id='eq',objetivo='Conferir insumos',membros=[dict(id='membro',especialista='Produção',titulo='Conferir data da oficina',estado='bloqueado',passo='O calendário não tem data confirmada.',passos=1)])])]),
                  thread('outra','Coleção Cedro',[msg('out','voce','Pedido fictício, outro cliente.')],cliente='cedro')],
       'pecas':[peca('p1','t1','Cartaz da mostra','esperando',2),peca('p2','t2','Guia de boas-vindas','aprovada')],
       'portal':[dict(id='r1',tipo='ajuste',pecaId='p1',versao=2,texto='Conferir a chamada da capa.',hora='10:15')]}
with sync_playwright() as pw:
    opts={'executable_path':os.environ.get('CHROMIUM') or shutil.which('chromium')}
    browser=pw.chromium.launch(**{k:v for k,v in opts.items() if v})
    for mode,w,h in [('desktop',1440,900),('mobile',390,844)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,locale='pt-BR',reduced_motion='reduce',service_workers='block')
        errors=[];externos=[];api=[]
        def router(route):
            u=urlparse(route.request.url)
            if u.netloc!=urlparse(url).netloc: externos.append(u.netloc); return route.abort()
            if u.path.startswith('/api/'):
                api.append([route.request.method,u.path])
                return route.fulfill(json={'/api/estado':{'estado':None},'/api/contas':{'contas':[]},'/api/skills':{'skills':[]}}.get(u.path,{}))
            return route.continue_()
        ctx.route('**/*',router)
        ctx.add_init_script("if(!localStorage.getItem('__qa_ux')){localStorage.setItem('bot-design:v7',"+json.dumps(json.dumps(dados))+");localStorage.setItem('pauta-bot:onboarded','1');localStorage.setItem('__qa_ux','1');}")
        p=ctx.new_page()
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url)
        expect(p.locator('main.chat')).to_be_visible()
        def abrir_central():
            p.get_by_role('button',name='Mais opções').click()
            p.get_by_role('button',name='Central de produção',exact=True).click()
        abrir_central()
        expect(p.get_by_role('heading',name=a['nome'])).to_be_visible()
        expect(p.get_by_role('heading',name='Precisa de você')).to_be_visible()
        expect(p.get_by_text('O calendário não tem data confirmada.',exact=True)).to_be_visible()
        expect(p.get_by_text('Coleção Cedro',exact=True)).to_have_count(0)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if mode=='desktop':
            p.get_by_role('textbox',name='Buscar cliente').fill('edicao')
            p.get_by_role('navigation',name='Clientes',exact=True).get_by_role('button',name='Edição Cedro').click()
        else:
            p.get_by_role('button',name='Trocar cliente').click()
            p.get_by_role('combobox',name='Cliente').select_option('cedro')
        expect(p.get_by_role('heading',name=b['nome'])).to_be_visible()
        expect(p.get_by_text('Cartaz da mostra',exact=True)).to_have_count(0)
        expect(p.get_by_text('Nenhuma revisão ou exceção registrada.')).to_be_visible()
        if mode=='desktop':p.get_by_role('navigation',name='Clientes',exact=True).get_by_role('button',name='Oficina Cobalto').click()
        else:
            p.get_by_role('button',name='Trocar cliente').click()
            p.get_by_role('combobox',name='Cliente').select_option('cobalto')
        p.get_by_role('button',name='Rodando').focus()
        p.keyboard.press('Space')
        expect(p.get_by_text('Nenhuma execução ao vivo neste cliente.')).to_be_visible()
        p.get_by_role('button',name='Pronto').focus();p.keyboard.press('Enter')
        expect(p.get_by_role('heading',name='Guia de boas-vindas')).to_be_visible()
        p.get_by_role('button',name='Precisa de você').click()
        p.get_by_role('heading',name='Precisa de você').evaluate('(el)=>el.blur()')
        p.screenshot(path=str(out/f'central-{mode}.png'))
        alvo=p.get_by_role('button',name='Abrir Cartaz da mostra');alvo.focus();p.keyboard.press('Enter')
        dossier=p.get_by_role('article',name='Dossiê da campanha')
        expect(dossier).to_be_visible()
        expect(dossier.get_by_role('heading',name='Cartaz das oficinas')).to_be_focused()
        p.keyboard.press('Tab')
        expect(dossier.locator('summary').first).to_be_focused()
        expect(dossier.get_by_text('Apresentar as oficinas de impressão manual.')).to_be_visible()
        dossier.locator('details').filter(has_text='Pedidos posteriores').locator('summary').focus()
        p.keyboard.press('Enter')
        expect(dossier.get_by_text('Encurtar o título. Manter o texto original no histórico.')).to_be_visible()
        p.screenshot(path=str(out/f'campanha-{mode}.png'))
        dossier.get_by_role('button',name='Ver Cartaz da mostra v1').focus();p.keyboard.press('Enter')
        aprovar=p.get_by_role('button',name='Aprovar v1')
        expect(aprovar).to_be_visible();aprovar.click()
        expect(p.get_by_text('v1 aprovada',exact=True).first).to_be_visible()
        if mode=='mobile':
            p.get_by_role('button',name='Fechar painel').focus();p.keyboard.press('Escape')
            expect(p.get_by_role('button',name='Mostrar tela')).to_be_focused()
        else:p.get_by_role('button',name='Fechar painel').click()
        abrir_central()
        p.get_by_role('button',name='Pronto').click()
        expect(p.get_by_role('heading',name='Cartaz da mostra')).to_be_visible()
        assert p.get_by_text('Cartaz das oficinas · v1').is_visible()
        assert not errors,errors
        assert not externos,externos
        assert not any(m!='GET' and path not in ['/api/estado'] for m,path in api),api
        print(mode,'PASS: Central > filtro/cliente > dossiê > histórico > aprovar v1 enquanto v2 era atual > Central; sem erros JS/HTTP externo.',flush=True)
        ctx.close()
    browser.close()
http.shutdown()
