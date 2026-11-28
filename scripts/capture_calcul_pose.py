from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import io, json

root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
jobs=[
 ('jeu-48','soustractions-par-cassage','cassage','Soustraction posée : échange d’une dizaine contre dix unités.'),
 ('jeu-52','additions-echanges-vaisseau-spatial','jetons','Addition posée avec échange de dix jetons unités.'),
 ('jeu-107','additions-avec-echanges-blocs-3d-cp','blocs','Addition CP avec échange de blocs unités.'),
 ('jeu-106','additions-avec-echanges-blocs-3d','blocs','Addition CE1 avec échange de blocs et retenue.'),
 ('jeu-108','additions-avec-echanges-blocs-3d-ce2','blocs-ce2','Addition CE2 avec blocs de numération et milliers.'),
 ('jeu-51','additions-en-orbite','orbite','Addition posée avec retenue en cours de résolution.'),
 ('jeu-50','additions-sans-echange-en-orbite','orbite','Addition sans échange en colonnes, en cours de résolution.'),
 ('soustractions-sans-echange-en-orbite','soustractions-sans-echange-en-orbite','soustraction','Soustraction posée sans échange, unités déjà calculées.')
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
            if kind=='cassage':
                for _ in range(20):
                    if page.locator('#breakTen').is_enabled(): break
                    page.locator('#restart').click()
                assert page.locator('#breakTen').is_enabled()
                page.locator('#breakTen').click()
                page.wait_for_function('state.broken.t && !busy')
            elif kind in ('jetons','blocs'):
                assert page.evaluate('current.unitsTotal>=10')
                page.locator('#unitsSum').fill(str(page.evaluate('current.unitsTotal')))
                page.locator('#checkUnits').click()
                page.locator('#exchange').click()
                page.wait_for_function('!locked && phase==="tensInput"')
            elif kind=='blocs-ce2':
                # The CE2 version uses a shared sequence of guided steps.
                page.wait_for_function('typeof directSteps !== "undefined" && directSteps.length>0')
                for _ in range(4):
                    phase=page.evaluate('phase')
                    step=page.evaluate('directSteps[stepIndex]')
                    if phase=='directLine':
                        col=step['line']
                        page.locator('#'+col.lower()+'Sum').fill(str(step['value']))
                        page.locator('#check'+col).click()
                    elif phase=='directExchange':
                        page.locator('#'+step['button']).click()
                        page.wait_for_function('!locked')
                        break
                    elif phase=='direct':
                        page.locator('#'+step['id']+' input').fill(str(step['value']))
                        page.locator('#checkDirect').click()
                    else: raise RuntimeError(phase)
                assert page.evaluate('stepIndex>0')
            elif kind=='orbite':
                page.locator('[data-level="1"]').click()
                page.evaluate('activeInput().value=String(columnTotal(list[index].a,list[index].b,place,carry))')
                page.locator('#verify').click()
                page.wait_for_function('!busy')
                assert page.locator('#play').is_visible()
            else:
                page.locator('[data-level="3"]').click()
                field=page.locator('#columnInput')
                # Read the displayed units calculation, not a fabricated exercise.
                import re
                vals=re.findall(r'\d+',page.locator('#calculation').inner_text())
                if len(vals)<2: raise RuntimeError('Calcul non identifiable')
                field.fill(str(int(vals[0])-int(vals[1])))
                page.locator('#verify').click()
                assert page.locator('#play').is_visible()
            page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
            page.wait_for_timeout(500)
            data=page.screenshot(full_page=True)
            name=game+'-en-partie.webp'
            Image.open(io.BytesIO(data)).convert('RGB').save(root/'assets/catalogue-v2/captures'/name,'WEBP',quality=88,method=6)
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
