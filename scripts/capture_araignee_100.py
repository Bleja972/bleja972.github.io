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
jobs={'fr':{'jeu-16':'spider100'}}
alts={'fr':'Exercice en cours','en':'Game in progress','es':'Ejercicio en curso','zh':'游戏进行中'}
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
                page.goto(base+'/complement-a-100/',wait_until='load',timeout=30000)
                g=page.main_frame
                iframe=page.locator('#translated-game, #math-game')
                if iframe.count():
                    g=iframe.first.element_handle().content_frame()
                    g.wait_for_function("document.documentElement.lang.startsWith("+json.dumps(lang)+")")
                assert g.locator('html').get_attribute('lang').startswith(lang)
                g.locator('#sound').click()
                g.locator('#start').click()
                assert g.locator('#answers .number').count()==11
                assert g.evaluate('sequence.length===20 && sequence.every(n=>n>=0 && n<=90 && n%10===0)')
                for i in range(3):
                    g.wait_for_function('phase==="play"')
                    n=int(g.locator('#given').inner_text())
                    g.locator('#answers .number').filter(has_text=re.compile('^'+str(100-n)+'$')).click()
                    g.wait_for_function(f'index==={i+1} && phase==="play"')
                assert g.evaluate('rows.length===3 && rows.every(r=>r.n+r.value===100)')
                g.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
                page.wait_for_timeout(900)
                visible=g.locator('body').inner_text()
                # Reject obvious untranslated primary game labels.
                if lang!='fr' and re.search(r'(?im)^(Vérifier|Défi suivant|Choisis un niveau|Trouve le nombre que tu entends|Encadre le nombre|Nombre précédent|Nombre suivant)$',visible):raise RuntimeError('Consignes françaises visibles')
                old=item.get('thumb') or ''
                name='complements-100-toile-realiste-ce1-en-partie.webp'
                folder='assets/catalogue-v2/captures' if lang=='fr' else f'assets/seo-images/{lang}'
                dest=root/folder/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                im=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
                pixels=list(im.resize((160,100)).getdata())
                assert sum(min(rgb)>235 for rgb in pixels)/len(pixels)<0.80, 'Capture trop blanche'
                assert len(set(pixels))>300, 'Image sans détails'
                im.save(dest,'WEBP',quality=90,method=6)
                new='/'+folder+'/'+quote(name)
                item['thumb']=item['screenshotUrl']=new
                item['imageAlt']=item['title']+' — '+alts[lang]
                if old:replacements[old]=new;replacements[old.split('?')[0]]=new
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
