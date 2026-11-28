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
    ('jeu-61','poissons-des-nombres-corail','les-poissons-des-nombres-ce1-ce2-en-partie','Chaîne de calculs sur le récif : poissons et réponses en cours.'),
    ('jeu-102','crabes-des-salines','crabes-des-salines-ce1-en-partie','Crabes et pancartes de nombres à ranger sur la plage des Salines.'),
    ('jeu-103','popeye-ligne-graduee','popeye-ligne-graduee-ce1-en-partie','Popeye sur une droite graduée avec un nombre mystère et le score.')
]
with sync_playwright() as p:
    browser = p.chromium.launch()
    for ident,game,name,alt in jobs:
        page = browser.new_page(viewport={'width':1280,'height':900},device_scale_factor=1)
        page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base+'/') else route.abort())
        page.goto(base+'/jeux/'+game+'/',wait_until='load')
        if ident=='jeu-61':
            fields=page.locator('#fishGrid input')
            assert fields.count()==5
            for i in range(3):
                fields.nth(i).fill(str(page.evaluate('series[index].answers['+str(i)+']')))
        elif ident=='jeu-102':
            page.locator('[data-level="CE1"]').click()
            page.locator('[data-mode="asc"]').click()
            for n in page.evaluate('[...rounds[index].values].sort((a,b)=>a-b).slice(0,2)'):
                page.locator('#lane .crab').filter(has_text=__import__('re').compile(r'^'+str(n)+r'$')).click()
            assert page.evaluate('chosen.length')==2
        else:
            page.locator('[data-grade="CE1"]').click()
            for i in range(2):
                page.locator('#answer').fill(str(page.evaluate('rounds[index].value')))
                page.locator('#verify').click()
                page.locator('#next').click()
            assert '3 / 5' in page.locator('#progress').inner_text()
            assert page.evaluate('points')==2
        page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
        page.wait_for_timeout(650)
        page.evaluate('document.fonts.ready')
        data=page.screenshot()
        Image.open(io.BytesIO(data)).convert('RGB').save(root/'assets/catalogue-v2/captures'/(name+'.webp'),'WEBP',quality=88,method=6)
        page.close()
    browser.close()
server.shutdown()
path=root/'assets/catalogue-v2/catalogue.json'
catalogue=json.loads(path.read_text(encoding='utf-8'))
for ident,game,name,alt in jobs:
    item=next(x for x in catalogue if x.get('id')==ident)
    url='/assets/catalogue-v2/captures/'+name+'.webp'
    item['thumb']=url
    item['screenshotUrl']=url
    item['imageAlt']=alt
path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
