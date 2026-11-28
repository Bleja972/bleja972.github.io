from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import io, json

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
jobs = [
 ('jeu-100','chateau-nombres-cp','chateau-nombres-cp-en-partie','Tableau des nombres dans le château, défi du nombre mystère.'),
 ('jeu-101','chateau-nombres-exterieur-cp','chateau-nombres-exterieur-cp-en-partie','Vue extérieure du château des nombres, défi en cours.'),
 ('jeu-98','fritz-encadrements-cp','fritz-encadrements-cp-en-partie','Fritz : encadrer un nombre entre deux dizaines.'),
 ('jeu-97','fritz-encadrements-ce1','fritz-encadrements-ce1-en-partie','Fritz : encadrer un nombre entre deux centaines.'),
 ('jeu-99','fritz-encadrements-ce2','fritz-encadrements-ce2-en-partie','Fritz : encadrer un nombre entre deux milliers.'),
 ('jeu-5','mission-nautilus','mission-nautilus-complements-100-en-partie','À bord du Nautilus : complément à 100 et chronomètre.')
]
path=root/'assets/catalogue-v2/catalogue.json'
catalogue=json.loads(path.read_text(encoding='utf-8'))
success=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for ident,game,name,alt in jobs:
        page=browser.new_page(viewport={'width':1280,'height':1000},device_scale_factor=1)
        try:
            page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base+'/') else route.abort())
            page.goto(base+'/jeux/'+game+'/',wait_until='load',timeout=30000)
            if game.startswith('chateau'):
                page.locator('[data-level="2"]').click(timeout=5000)
                for i in range(2):
                    n=page.evaluate('questions[index]')
                    page.locator('#board button').filter(has_text=__import__('re').compile('^'+str(n)+'$')).click(timeout=5000)
                    page.locator('#next').click(timeout=5000)
                page.evaluate("stopSpeech();document.getElementById('reveal').click()")
                assert '3 /' in page.locator('#counter').inner_text()
                assert page.locator('#board .found').count()==2
            elif game.startswith('fritz'):
                step={'jeu-98':10,'jeu-97':100,'jeu-99':1000}[ident]
                page.locator('#sound').click(timeout=5000)
                page.locator(f'[data-level="{step}"]').click(timeout=5000)
                for i in range(2):
                    a,b=page.evaluate('bounds(questions[index],level)')
                    page.locator('#lower').fill(str(a))
                    page.locator('#upper').fill(str(b))
                    page.locator('#verify').click(timeout=5000)
                    page.locator('#next').click(timeout=5000)
                assert '3/10' in page.locator('#counter').inner_text().replace(' ','')
                assert page.evaluate('score')==20
            else:
                page.locator('#sound').click(timeout=5000)
                page.locator('#start').click(timeout=5000)
                for i in range(2):
                    page.wait_for_function("phase==='playing' && !locked",timeout=6000)
                    page.locator('#answer').fill(str(page.evaluate('current.b')))
                    page.locator('#validate').click(timeout=5000)
                page.wait_for_function("roundNumber>=3 && !locked",timeout=6000)
                assert page.evaluate('correct')==2
            page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
            page.wait_for_timeout(450)
            data=page.screenshot()
            Image.open(io.BytesIO(data)).convert('RGB').save(root/'assets/catalogue-v2/captures'/(name+'.webp'),'WEBP',quality=88,method=6)
            item=next(x for x in catalogue if x.get('id')==ident)
            item['thumb']=item['screenshotUrl']='/assets/catalogue-v2/captures/'+name+'.webp'
            item['imageAlt']=alt
            success.append(name)
        except Exception as e:
            print('CAPTURE NON MODIFIÉE:',game,str(e),flush=True)
        finally:
            page.close()
    browser.close()
server.shutdown()
assert success, 'Aucune capture valide'
path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Captures réussies:',success)
