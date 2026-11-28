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
jobs={'en':{'en-1':('spider',10),'en-42':('spider',100),'en-43':('spider',1000),'en-37':('witch',10),'en-38':('witch',100),'en-39':('witch',1000),'en-34':('halloween',10),'en-35':('halloween',100),'en-36':('halloween',1000),'en-coral-bubbles-odd-even':('coral',0)},'es':{},'zh':{}}
for lang in ['es','zh']:
    for start,kind in [(9,'halloween'),(12,'witch'),(15,'spider')]:
        for offset,target in enumerate([10,100,1000]):
            jobs[lang][f'jeu-{start+offset}']=(kind,target)
    jobs[lang]['jeu-2']=('coral',0)
alts={'en':'Number bonds game in progress','es':'Juego de complementos en curso','zh':'凑数游戏进行中'}
success=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for lang in jobs:
        path=root/f'assets/catalogue-v2/catalogue-{lang}.json'
        catalogue=json.loads(path.read_text(encoding='utf-8'))
        replacements={}
        for item in catalogue:
            job=jobs[lang].get(item['id'])
            if not job: continue
            kind,target=job
            page=browser.new_page(viewport={'width':1440,'height':1000},locale={'en':'en-US','es':'es-ES','zh':'zh-CN'}[lang])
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
                page.goto(base+urlsplit(item['url']).path,wait_until='load',timeout=30000)
                g=page.main_frame
                iframe=page.locator('#translated-game, #math-game')
                if iframe.count():
                    g=iframe.first.element_handle().content_frame()
                    g.wait_for_function("document.documentElement.lang.startsWith("+json.dumps(lang)+")")
                assert g.locator('html').get_attribute('lang').startswith(lang)
                if kind!='coral':
                    for selector in ['#music','#sound']:
                        if g.locator(selector).count() and g.locator(selector).is_visible():g.locator(selector).click()
                    g.locator('#start').click()
                    for i in range(2):
                        g.wait_for_function('phase==="playing"')
                        raw=g.locator('#given').inner_text()
                        n=target-int(re.sub(r'[^0-9]','',raw))
                        choices=g.locator('#answers button')
                        correct_button=next((x for x in choices.all() if re.sub(r'[^0-9]','',x.inner_text())==str(n)),None)
                        assert correct_button is not None, f'Réponse absente : {n}'
                        correct_button.click()
                        if kind=='spider':
                            g.wait_for_function(f'index==={i+1} && phase==="playing"')
                        else:
                            g.wait_for_function(f'correct==={i+1}')
                            page.wait_for_timeout(900)
                    if kind=='spider':assert g.evaluate('index===2 && score>0')
                    else:assert g.evaluate('correct===2')
                    assert g.locator('#play').is_visible()
                else:
                    g.locator('[data-start="0"]').click()
                    page.wait_for_timeout(1800)
                    for i in range(2):
                        for bubble in g.locator('.bubble').all():
                            if bubble.is_visible() and bubble.inner_text().strip().isdigit() and int(bubble.inner_text())%2==0:
                                bubble.click(force=True)
                                break
                        page.wait_for_timeout(650)
                    assert g.locator('.bubble').count()>=2
                g.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
                page.wait_for_timeout(1200)
                visible=g.locator('body').inner_text()
                # Reject obvious untranslated primary game labels.
                if re.search(r'(?im)^(Vérifier|Défi suivant|Choisis un niveau|Trouve le nombre que tu entends|Encadre le nombre|Nombre précédent|Nombre suivant)$',visible):raise RuntimeError('Consignes françaises visibles')
                old=item.get('thumb') or ''
                name=(Path(unquote(old.split('?')[0])).stem if old else Path(urlsplit(item['url']).path.rstrip('/')).name)+'-gameplay.webp'
                dest=root/f'assets/seo-images/{lang}'/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                im=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
                pixels=list(im.resize((160,100)).getdata())
                assert sum(min(rgb)>235 for rgb in pixels)/len(pixels)<0.35, 'Capture trop blanche'
                assert len(set(pixels))>300, 'Image sans détails'
                im.save(dest,'WEBP',quality=90,method=6)
                new=f'/assets/seo-images/{lang}/'+quote(name)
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
