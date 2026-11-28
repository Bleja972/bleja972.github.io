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
 ('mission-tables-multiplication-ce1','mission-tables-multiplication-ce1.html','mult','Tables CE1 : groupes de boules dans un quadrillage de 100 cases.'),
 ('mission-tables-multiplication-ce2','mission-tables-multiplication-ce2.html','mult','Tables CE2 : multiplication représentée par des groupes de boules.'),
 ('mission-complements-100','mission-complements-100-deux-niveaux.html','cent','Complément à 100 : manipulation des boules dans le quadrillage.'),
 ('jeu-83','temple-des-doubles/','double','Le temple des doubles : calcul et score en cours de partie.'),
 ('jeu-84','vallee-des-moities/','half','La vallée des moitiés : calcul et score en cours de partie.'),
 ('jeu-8','additions-abysses-11-19/','choice','Mission Abysses : addition et chronomètre.'),
 ('jeu-6','presque-doubles-terre/','choice','Voyage au centre de la Terre : presque doubles et chronomètre.'),
 ('jeu-4','tour-du-monde-complements-1000/','travel','Complément à 1000 en cours de partie.')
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
            page.goto(base+'/jeux/'+game,wait_until='load',timeout=30000)
            if kind=='mult':
                page.locator('#sound').click()
                table=5 if ident.endswith('ce1') else 7
                page.locator(f'[data-table="{table}"]').click()
                for _ in range(2):
                    page.locator('#answer').fill(str(page.evaluate('a*b')))
                    page.locator('#check').click()
                    page.locator('#next').click()
                assert page.evaluate('position===2 && correct===2')
                assert page.locator('#grid .cell').count()==100
            elif kind=='cent':
                page.locator('#sound').click()
                for _ in range(2):
                    page.evaluate('for(let i=n;i<n+unitTarget;i++) clickUnit(i);for(let r=(n+unitTarget)/10;r<10;r++) clickTen(r)')
                    page.locator('#answer').fill(str(page.evaluate('100-n')))
                    page.locator('#check').click()
                    page.locator('#next').click()
                assert page.evaluate('position===2 && correct===2')
                page.evaluate('for(let i=n;i<n+unitTarget;i++) clickUnit(i);if(tenTarget>1) clickTen((n+unitTarget)/10)')
            elif kind in ('double','half'):
                page.locator('[data-start="1"]').click()
                for _ in range(2):
                    prompt=page.locator('.dock').locator('input').first
                    prompt.wait_for(state='visible')
                    # The moving question contains the original operand.
                    orb=page.locator('.scene').locator('text=/^(Double|Moitié) de [0-9]+$/').first
                    orb.wait_for(state='visible')
                    n=int(re.search(r'\d+',orb.inner_text()).group())
                    prompt.fill(str(n*2 if kind=='double' else n//2))
                    page.locator('[data-check]').click()
                    page.wait_for_timeout(650)
                assert prompt.is_enabled()
            else:
                page.locator('#sound').click()
                page.locator('#start').click()
                for _ in range(2):
                    page.wait_for_function("phase==='playing' && !locked")
                    if kind=='choice':
                        n=str(page.evaluate('current.sum'))
                        page.locator('#answers button').filter(has_text=re.compile('^'+n+'$')).click()
                    else:
                        page.locator('#answer').fill(str(page.evaluate('current.b')))
                        page.locator('#validate').click()
                page.wait_for_function("roundNumber>=3 && !locked")
                assert page.evaluate('correct')==2
            page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
            page.wait_for_timeout(300)
            name=game.rstrip('/').removesuffix('.html')+'-en-partie.webp'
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
