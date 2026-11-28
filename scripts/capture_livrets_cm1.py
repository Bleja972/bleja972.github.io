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
path=root/'assets/catalogue-v2/catalogue.json'
catalogue=json.loads(path.read_text(encoding='utf-8'))
success=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for n in range(1,6):
        game=f'mission-calcul-cm1-livret-{n}'
        page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
        page.set_default_timeout(6000)
        try:
            url=base+'/jeux/'+game+'/'
            html=(root/'jeux'/game/'index.html').read_text(encoding='utf-8')
            # Expose only the existing answer data in this isolated browser.
            # No change to the original game file or its appearance.
            marker='render();\n})();'
            assert marker in html
            html=html.replace(marker,'window.captureAnswers=()=>getGroup().map(x=>x.answer);\n'+marker,1)
            page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base+'/') else route.abort())
            page.route(url,lambda route: route.fulfill(status=200,content_type='text/html; charset=utf-8',body=html))
            page.goto(url,wait_until='load',timeout=30000)
            page.locator('#sound').click()
            if n<5 and page.locator('#tabs .tab').count()>1:
                page.locator('#tabs .tab').nth(1).click()
            answers=page.evaluate('captureAnswers()')
            cards=page.locator('#questions .problem')
            assert len(answers)==cards.count() and len(answers)>=4
            for i in range(3):
                fields=cards.nth(i).locator('input')
                value=str(answers[i])
                parts=value.split('/') if fields.count()==2 else [value]
                assert len(parts)==fields.count()
                for j,part in enumerate(parts):
                    fields.nth(j).fill(part.replace('.',','))
            assert page.locator('#counter').inner_text().strip().startswith('3 /')
            assert page.locator('#verify').is_visible()
            page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            name=game+'-en-partie.webp'
            Image.open(io.BytesIO(page.screenshot())).convert('RGB').save(root/'assets/catalogue-v2/captures'/name,'WEBP',quality=88,method=6)
            item=next(x for x in catalogue if x.get('id')==game)
            item['thumb']=item['screenshotUrl']='/assets/catalogue-v2/captures/'+name
            item['imageAlt']=f'Mission Calcul CM1 livret {n} : exercices en cours, trois réponses saisies et progression visible.'
            success.append((game,name))
        except Exception as e:
            print('CAPTURE NON MODIFIÉE:',game,str(e),flush=True)
        finally:
            page.close()
    browser.close()
server.shutdown()
assert success,'Aucune capture valide'
path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
# Update exact old French screenshot URLs where present, preserving SVG files.
for f in [root/'sitemap-images.xml', *root.glob('fiches/mission-calcul-cm1-livret-*/index.html')]:
    if not f.exists(): continue
    old=f.read_text(encoding='utf-8')
    new=old
    for game,name in success:
        new=new.replace('/assets/catalogue-v2/captures/'+game+'.svg','/assets/catalogue-v2/captures/'+name)
    if new!=old: f.write_text(new,encoding='utf-8')
print('Captures réussies:',success)
