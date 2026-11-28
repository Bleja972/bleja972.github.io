from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.parse import urlsplit,unquote,quote
import io,json,re
from urllib.request import urlopen
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
jobs={'fr':{'jeu-79':'solid','jeu-77':'paint','ours-de-la-banquise':'bear'},'en':{'en-ours-de-la-banquise':'bear','en-jeu-87':'problem'},'es':{'jeu-79':'solid','jeu-77':'paint'},'zh':{'jeu-79':'solid','jeu-77':'paint','ours-de-la-banquise':'bear'}}
alts={'fr':'Jeu en cours','en':'Game in progress','es':'Juego en curso','zh':'游戏进行中'}
success=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for lang in jobs:
        path=root/('assets/catalogue-v2/catalogue'+('' if lang=='fr' else '-'+lang)+'.json')
        catalogue=json.loads(path.read_text(encoding='utf-8'))
        replacements={}
        for item in catalogue:
            kind=jobs[lang].get(item['id'])
            if not kind: continue
            page=browser.new_page(viewport={'width':1440,'height':1000},locale={'fr':'fr-FR','en':'en-US','es':'es-ES','zh':'zh-CN'}[lang])
            page.set_default_timeout(6000)
            try:
                def route(r):
                    url=r.request.url
                    if url.startswith(base+'/'):r.continue_()
                    elif url.startswith('https://bleja972.github.io/'):
                        try:
                            with urlopen(base+urlsplit(url).path,timeout=10) as response:
                                r.fulfill(status=response.status,content_type=response.headers.get('Content-Type','application/octet-stream'),body=response.read())
                        except Exception:
                            r.continue_()
                    else:r.abort()
                page.route('**/*',route)
                if kind=='solid':
                    def expose(route):
                        response=route.fetch()
                        html=response.text()
                        marker="function answer(kind){"
                        if marker in html:html=html.replace(marker,"window.captureKind=()=>deck[index].kind;"+marker,1)
                        route.fulfill(response=response,body=html)
                    page.route('**/solides-autour-de-nous/',expose)
                page.goto(base+urlsplit(item['url']).path,wait_until='load',timeout=30000)
                g=page.main_frame
                iframe=page.locator('#translated-game, #math-game')
                if iframe.count():
                    g=iframe.first.element_handle().content_frame()
                    g.wait_for_function("document.documentElement.lang.startsWith("+json.dumps(lang)+")")
                assert g.locator('html').get_attribute('lang').startswith(lang)
                if kind=='solid':
                    g.locator('[data-start]').click()
                    for i in range(2):
                        k=g.evaluate('window.captureKind()')
                        g.locator(f'[data-answer="{k}"]').click()
                        assert g.locator('[data-answer].correct').count()==1
                        g.locator('[data-next]').click()
                    assert g.locator('[data-score]').inner_text().strip()=='2'
                elif kind=='paint':
                    for color in ['red','blue','green','purple']:
                        g.locator(f'button[data-ink="{color}"]').click()
                        g.locator(f'.shape[data-answer="{color}"]').first.press('Enter')
                    assert g.locator('.shape[data-ink]:not([data-ink="erase"])').count()==4
                elif kind=='bear':
                    for step in 'UUUU':g.locator(f'[data-add="{step}"]').click()
                    g.locator('[data-run]').click()
                    g.locator('[data-program] .instruction.done').first.wait_for()
                    assert g.locator('[role="gridcell"]').count()==64
                else:
                    g.locator('[data-start="0"]').click(force=True)
                    g.locator('#answer').fill(str(g.evaluate('data[group].problems[index].answer')))
                    g.locator('#verify').click(force=True)
                    assert g.evaluate('done[index]===true')
                    g.locator('#next').click(force=True)
                    assert g.evaluate('index===1')
                    g.locator('#answer').fill(str(g.evaluate('data[group].problems[index].answer')))
                g.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
                page.wait_for_timeout(250 if kind=='bear' else 900)
                visible=g.locator('body').inner_text()
                # Reject obvious untranslated primary game labels.
                if lang!='fr' and re.search(r'(?im)^(Vérifier|Défi suivant|Choisis un niveau|Trouve le nombre que tu entends|Encadre le nombre|Nombre précédent|Nombre suivant)$',visible):raise RuntimeError('Consignes françaises visibles')
                old=item.get('thumb') or ''
                name=Path(urlsplit(item['url']).path.rstrip('/')).name+('-en-partie.webp' if lang=='fr' else '-gameplay.webp')
                folder='assets/catalogue-v2/captures' if lang=='fr' else f'assets/seo-images/{lang}'
                dest=root/folder/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                im=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
                pixels=list(im.resize((160,100)).getdata())
                assert sum(min(rgb)>235 for rgb in pixels)/len(pixels)<0.95, 'Capture trop blanche'
                assert len(set(pixels))>300, 'Image sans détails'
                im.save(dest,'WEBP',quality=90,method=6)
                new='/'+folder+'/'+quote(name)
                item['thumb']=item['screenshotUrl']=new
                item['imageAlt']=item['title']+' — '+alts[lang]
                if old:replacements[old]=new
                success.append((lang,item['id']))
            except Exception as e:print('CAPTURE NON MODIFIÉE:',lang,item['id'],str(e),flush=True)
            finally:page.close()
        if any(x[0]==lang for x in success):
            path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
            for f in root.glob('sitemap*images*.xml'):
                old=f.read_text(encoding='utf-8')
                new=old
                for a,b in replacements.items():new=new.replace(a,b)
                if new!=old:f.write_text(new,encoding='utf-8')
    browser.close()
server.shutdown()
assert success,'Aucune capture valide'
print('Captures réussies:',len(success),success)
