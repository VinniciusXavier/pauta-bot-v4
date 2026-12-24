"""Prova da entrada usada pelo Electron: servidor real, home vazio, só /api/estado real.
Tudo que seria provedor é interceptado. --dist-base é opcional: compara a UI com build limpo do main.
CHROMIUM=/caminho/chromium python3 tests/chat-classico-browser.py --evidencias /tmp/qa-classico
"""
import argparse, contextlib, json, os, shutil, subprocess, tempfile
from pathlib import Path
from urllib.parse import urlsplit
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
BRAND = dict(id='ato-fixture', nome='Ato · Oficina gráfica', sigla='A', segmento='Marca fictícia',
             publico='Pessoas interessadas em impressão', paleta=[{'nome':'Carvão','hex':'#21201C'},
             {'nome':'Ocre','hex':'#D89E3B'},{'nome':'Papel','hex':'#F5F0DE'}],
             fonteTitulo='Manrope', fonteCorpo='Manrope', tom='Direto', regras=[], aprendizados=[], estudos=[], arquivos=[])
def msg(i, autor, texto, hora):
    return dict(id=f'm{i}',autor=autor,texto=texto,hora=hora,**({'botId':'web'} if autor=='bot' else {}))
MENSAGENS = [
    msg(1,'voce','Vamos montar a página da próxima oficina da Ato. Quero que a data e o botão de inscrição sejam fáceis de encontrar.', '10:12'),
    msg(2,'bot','Começamos com a data, o nome da oficina e um botão: **Reservar uma vaga**. Depois entram o que a turma vai imprimir e os materiais incluídos.', '10:12'),
    msg(3,'voce','Isso. Deixa as perguntas frequentes no final, sem tirar o foco da inscrição.', '10:13'),
    msg(4,'bot','Combinado. A primeira dobra fica com uma ação só. As dúvidas sobre papel, tinta e retirada entram depois do programa.', '10:13'),
]
T = dict(id='ato-web-demo',titulo='Página da oficina',marcaId=BRAND['id'],botId='web',mensagens=MENSAGENS,atualizado=100)
# Sem override de skin: o default deve continuar midnight. Formato de um histórico já salvo.
ESTADO = dict(marcaId=BRAND['id'],marcas=[BRAND],threads=[T],threadId=T['id'],pecas=[],painel=500)
@contextlib.contextmanager
def servidor(dist):
    with tempfile.TemporaryDirectory(prefix='pauta-classico-ficticio-') as tmp:
        base=Path(tmp); app=base/'app'; app.mkdir(); (app/'dist').symlink_to(dist,target_is_directory=True)
        dados=base/'dados';dados.mkdir(); (dados/'estado.json').write_text(json.dumps(ESTADO))
        # Apenas a fonte tipográfica da aplicação; nunca montar a pasta public com clientes.
        (app/'public').mkdir(); (app/'public'/'fonts').symlink_to(ROOT/'public'/'fonts',target_is_directory=True)
        env={'PATH':os.environ['PATH'],'HOME':tmp,'USERPROFILE':tmp,'PAUTA_BOT_EDICAO':'limpo',
             'PAUTA_BOT_HOME':str(dados),'PAUTA_BOT_DRIVE':str(base/'drive'),'PAUTA_BOT_CEREBRO':str(base/'cerebro'),'PAUTA_BOT_LEGADO':str(base/'legado')}
        proc=subprocess.Popen(['node',str(ROOT/'dist-servidor'/'servidor.mjs'),'--porta','0','--pasta',str(app)],
                              env=env,cwd=tmp,stdout=subprocess.PIPE,text=True)
        try:
            url=proc.stdout.readline().strip().removeprefix('Pauta Bot no ar em ')
            if not url.startswith('http://127.0.0.1:'):raise RuntimeError('Servidor local não subiu')
            yield url
        finally:
            proc.terminate()
            try:proc.wait(timeout=4)
            except subprocess.TimeoutExpired:proc.kill();proc.wait()

def provar(browser, dist, out, piloto):
    with servidor(dist) as url:
        ctx=browser.new_context(viewport={'width':1770,'height':993},device_scale_factor=1,locale='pt-BR',reduced_motion='reduce',service_workers='block')
        externos=[];errors=[]
        def router(r):
            u=urlsplit(r.request.url)
            if u.netloc!=urlsplit(url).netloc: externos.append(u.netloc);return r.abort()
            if u.path.startswith('/api/') and u.path!='/api/estado':
                stub={'/api/contas':{'contas':[],'provedores':[]},'/api/skills':{'skills':[]},
                      '/api/navegador/estado':{'ativo':False,'ligado':False}}
                return r.fulfill(json=stub.get(u.path,{}))
            return r.continue_()
        ctx.route('**/*',router)
        # Dispensa só o tour de primeira visita; não injeta conversa, layout, CSS ou tema na página.
        ctx.add_init_script("localStorage.setItem('pauta-bot:onboarded','1');")
        p=ctx.new_page(); p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url,wait_until='networkidle')
        side=p.locator('aside.side');chat=p.get_by_role('main');panel=p.locator('aside.painel')
        expect(side.locator('.marca-btn')).to_contain_text(BRAND['nome'])
        expect(side.locator('button.lider')).to_contain_text('Pauta')
        expect(side.locator('button.pessoa.on').first).to_contain_text('WEB')
        expect(chat.locator('.mensagens')).to_contain_text('perguntas frequentes')
        expect(chat).to_have_count(1);expect(panel).to_have_count(1)
        expect(chat.locator('textarea')).to_be_visible()
        expect(panel.get_by_role('heading',name='Tela de Web')).to_be_visible()
        assert p.locator('html').get_attribute('data-skin')=='midnight'
        assert panel.locator('.segmento button').all_text_contents()==['Tela','Navegador','Estudos','Marca','Cérebro','Entregas']
        assert p.locator('main.central').count()==0
        boxes=[el.bounding_box() for el in [side,chat,panel]];assert all(boxes)
        assert boxes[0]['x']+boxes[0]['width'] <= boxes[1]['x']+1 and boxes[1]['x']+boxes[1]['width'] <= boxes[2]['x']+1
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.evaluate('document.fonts.ready');assert p.evaluate('document.fonts.check("14px Manrope")')
        p.screenshot(path=str(out),animations='disabled')
        if piloto:
            panel.get_by_role('button',name='Navegador',exact=True).click()
            expect(panel.get_by_role('button',name='Navegador',exact=True)).to_have_attribute('aria-pressed','true')
            panel.get_by_role('button',name='Tela',exact=True).click()
            expect(panel.get_by_role('heading',name='Tela de Web')).to_be_visible()
            def menu(nome):
                chat.get_by_role('button',name='Mais opções').click()
                chat.get_by_role('button',name=nome,exact=True).click()
            menu('Dossiê da conversa')
            expect(panel.get_by_role('article',name='Dossiê da campanha')).to_contain_text(MENSAGENS[0]['texto'])
            menu('Central de produção')
            expect(p.get_by_role('heading',name=BRAND['nome'],exact=True)).to_be_visible()
            p.get_by_role('button',name='Abrir conversas',exact=True).click()
            expect(chat.locator('.mensagens')).to_contain_text(MENSAGENS[2]['texto'])
            menu('Central de produção')
            p.reload(wait_until='networkidle')
            expect(chat.locator('.mensagens')).to_contain_text(MENSAGENS[2]['texto'])
            expect(panel.get_by_role('heading',name='Tela de Web')).to_be_visible()
        assert not externos and not errors,(externos,errors)
        ctx.close()
        return boxes

if __name__=='__main__':
    arg=argparse.ArgumentParser();arg.add_argument('--evidencias',type=Path,required=True);arg.add_argument('--dist-base',type=Path)
    args=arg.parse_args();args.evidencias.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),args=['--disable-background-networking'])
        print('Chromium',browser.version)
        atual=args.evidencias/'Pauta-Chat-Web.png';boxes=provar(browser,ROOT/'dist',atual,True)
        print('PASS: entrada desktop / → Web → Tela/Navegador → dossiê → Central opcional → chat → reinício. Sem rede externa; histórico sintético em disco.')
        if args.dist_base:
            base=args.evidencias/'comparacao-base.png'; ref=provar(browser,args.dist_base.resolve(),base,False)
            assert boxes==ref,(boxes,ref)
            a,b=(Image.open(f).convert('RGB') for f in [atual,base]);diff=ImageChops.difference(a,b)
            area=a.width*a.height
            qtd=sum(n for n,c in diff.getcolors(area+1) if c!=(0,0,0));print(f'Mesma geometria dos três painéis; {qtd} pixels diferentes em {area} ({100*qtd/area:.3f}%).')
        browser.close()
