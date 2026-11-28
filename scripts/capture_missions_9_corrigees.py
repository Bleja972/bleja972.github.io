from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from urllib.request import urlopen
from urllib.parse import urlsplit
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import io,json,re
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
jobs=[
 ('mission-ajouter-9-19-29-ce1','mission-ajouter-9-19-29-ce1/','plus','Addition CE1 de 19 : dizaines ajoutées et unité barrée.'),
 ('mission-enlever-9-19-29-ce1','mission-enlever-9-19-29-ce1/','minus','Soustraction CE1 de 19 : dizaines retirées et unité ajoutée.'),
 ('mission-ajouter-9-19-29','mission-ajouter-9-19-29/','plus','Ajouter 19 avec le matériel de numération.'),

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
            def route(r):
                u=urlsplit(r.request.url)
                if u.path=='/evaluation_periode1_numeration/arcade.css':
                    try:
                        with urlopen('https://bleja972.github.io'+u.path+'?v=mission-orbitale-1',timeout=15) as response:
                            css=response.read()
                        assert b'.arena' in css and b'.block1' in css
                        r.fulfill(status=200,content_type='text/css',body=css)
                    except Exception:
                        # Reuse the repository's original arcade skin; restore
                        # the missing base-ten block styles for the capture only.
                        css=(root/'jeux/calcul-mental-cp/arcade.css').read_text(encoding='utf-8')
                        css += """
.block1{display:inline-block;width:25px;height:25px;flex:none;border:1px solid #ffe6a0;border-radius:4px;background:linear-gradient(145deg,#fff1ad,#e4a126 65%,#a56b13);box-shadow:inset 2px 2px #fff5,2px 3px #8b591a}
.block10{display:inline-block;width:20px;height:115px;flex:none;border:1px solid #78eaff;border-radius:3px;background:repeating-linear-gradient(to bottom,#0b6076 0 1px,transparent 1px 10%),linear-gradient(90deg,#1597c8,#78eaff 40%,#126b98);box-shadow:2px 3px #06445c}
"""
                        print('Feuille originale inaccessible : peau arcade locale de secours pour la capture',flush=True)
                        r.fulfill(status=200,content_type='text/css',body=css)
                elif r.request.url.startswith(base+'/'):r.continue_()
                else:r.abort()
            page.route('**/*',route)
            page.goto(base+'/jeux/'+game,wait_until='load',timeout=30000)
            if kind in ('plus','minus'):
                page.locator('#sound').click()
                if page.locator('[data-size="3"]').count(): page.locator('[data-size="3"]').click()
                page.locator('[data-add="19"]').click()
                for _ in range(2): page.locator('#add').click()
                page.locator('#remove').click()
                assert page.evaluate('crossed && added===2 && !complete')
            elif kind.startswith('spider'):
                target=int(kind[6:])
                page.locator('#sound').click()
                page.locator('#start').click()
                for i in range(2):
                    n=target-int(page.locator('#given').inner_text().replace(' ',''))
                    page.locator('.number').filter(has_text=re.compile('^'+str(n)+'$')).click()
                    page.wait_for_function(f'index==={i+1} && phase==="play"')
                assert page.evaluate('points>0 && index===2')
            elif kind=='coral':
                page.locator('[data-start="0"]').click()
                page.wait_for_timeout(1800)
                for _ in range(2):
                    for b in page.locator('.bubble').all():
                        if b.is_visible() and int(b.inner_text())%2==0:
                            b.click(force=True)
                            break
                    page.wait_for_timeout(650)
                assert page.locator('.bubble').count()>=2
                assert page.locator('.mission').is_visible()
            elif kind=='island':
                page.locator('#sound').click()
                page.locator('#start').click()
                for _ in range(2):
                    page.wait_for_function('phase==="playing" && !locked')
                    page.locator('#answer').fill(str(page.evaluate('current.sum')))
                    page.locator('#validate').click()
                page.wait_for_function('roundNumber>=3 && !locked')
                assert page.evaluate('correct===2')
            else:
                page.locator('.card-play').first.click()
                for i in range(2):
                    eq=page.locator('#equation').inner_text()
                    nums=re.findall(r'\d+',eq.replace('\u202f',''))
                    assert len(nums)==2 and '+' in eq
                    page.locator('#answer').fill(str(sum(map(int,nums))))
                    page.locator('#validate-button').click()
                    page.locator('#next-button').click()
                assert '3' in page.locator('#question-count').inner_text()
            page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
            page.wait_for_timeout(1500)
            page.locator('#game').wait_for(state='visible')
            assert page.locator('#operation').inner_text().strip()
            assert page.locator('#ones .block1').count()>0
            assert page.locator('#ones .block1').first.bounding_box()['height']>8
            name=game.rstrip('/').replace('/jouer','').replace('/','-')+'-jeu-reel.webp'
            im=Image.open(io.BytesIO(page.locator('.wrap').screenshot(animations='disabled'))).convert('RGB')
            pixels=list(im.resize((160,100)).getdata())
            dark=sum(max(rgb)<100 for rgb in pixels)/len(pixels)
            white=sum(min(rgb)>235 for rgb in pixels)/len(pixels)
            assert dark>0.35 and white<0.25, f'Capture trop claire : {dark=}, {white=}'
            im.save(root/'assets/catalogue-v2/captures'/name,'WEBP',quality=90,method=6)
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
assert len(success)==3, f'Seulement {len(success)} captures valides sur 3'
path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Captures réussies:',success)
