from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import io,json,re
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
jobs=[
 ('jeu-104','mission-negation-ce1','negation','Phrase à transformer avec les mots de la négation.'),
 ('genre-des-noms-ce1','genre-des-noms-ce1','genre','Nom illustré et choix masculin ou féminin.'),
 ('crabes-des-salines-alphabet','crabes-des-salines-alphabet','alphabet','Crabes portant les mots à ranger dans l’ordre alphabétique.'),
 ('crabes-du-tombolo','crabes-du-tombolo','tombolo','Crabes portant des nombres pairs et impairs.')
]
path=root/'assets/catalogue-v2/catalogue.json'
catalogue=json.loads(path.read_text(encoding='utf-8'))
success=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for ident,game,kind,alt in jobs:
        page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
        page.set_default_timeout(6000)
        try:
            page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base+'/') else route.abort())
            page.goto(base+'/jeux/'+game+'/',wait_until='load',timeout=30000)
            if kind=='negation':
                page.locator('#sound').click()
                for _ in range(2):
                    page.evaluate("choose(EXERCISES[idx].first);onSlot(EXERCISES[idx].before);choose('pas');onSlot(EXERCISES[idx].after)")
                    page.locator('#verify').click()
                    page.locator('#next').click()
                assert page.evaluate('idx===2 && score===2')
                page.evaluate('choose(EXERCISES[idx].first);onSlot(EXERCISES[idx].before)')
            elif kind=='genre':
                page.locator('[data-mode="0"]').click()
                for _ in range(2):
                    g=page.evaluate('deck[i][1]')
                    page.locator('#a'+str(g)).click()
                    page.locator('#next').click()
                assert page.evaluate('i===2 && score===2')
            elif kind=='alphabet':
                page.locator('[data-level="2"]').click()
                page.locator('#start').click()
                for word in page.evaluate('sortWords(current).slice(0,2)'):
                    page.locator('#lane .crab').filter(has_text=re.compile('^'+re.escape(word)+'$')).click()
                assert page.evaluate('picked.length===2')
            else:
                page.locator('[data-mode="0"]').click()
                for b in page.locator('#crew button').all():
                    nums=re.findall(r'\d+',b.inner_text())
                    if nums and int(nums[0])%2==0:
                        b.click()
                        break
                assert page.evaluate('found===1')
                page.wait_for_timeout(1400)
            page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
            page.wait_for_timeout(350)
            name=game+'-en-partie.webp'
            Image.open(io.BytesIO(page.screenshot())).convert('RGB').save(root/'assets/catalogue-v2/captures'/name,'WEBP',quality=88,method=6)
            item=next(x for x in catalogue if x.get('id')==ident)
            item['thumb']=item['screenshotUrl']='/assets/catalogue-v2/captures/'+name
            item['imageAlt']=alt
            success.append(name)
        except Exception as e:
            print('CAPTURE NON MODIFIÉE:',game,str(e),flush=True)
        finally:
            page.close()
    browser.close()
server.shutdown()
assert success,'Aucune capture valide'
path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Captures réussies:',success)
