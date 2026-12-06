from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright
from PIL import Image
import io, re, json

root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
targets={'la-course-des-calculs':'race','complements-a-1-000-le-defi-de-laraignee':'spider'}
captures={}
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for slug,kind in targets.items():
            page=browser.new_page(viewport={'width':1440,'height':1000},locale='zh-CN',device_scale_factor=1)
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(base+'/zh/games/'+slug+'/',wait_until='domcontentloaded')
            assert page.locator('html').get_attribute('lang').startswith('zh')
            if kind=='race':
                page.locator('#startBtn').click()
                page.wait_for_timeout(2400)
                assert page.locator('#startCover').is_hidden()
                assert page.locator('.operation').count()>=2
                assert page.locator('#keys button').count()==12
                assert page.locator('#answer').is_enabled()
                assert page.locator('#keys button').nth(1).is_enabled()
            else:
                page.locator('#start').click()
                for i in range(2):
                    answer=1000-int(page.locator('#given').inner_text())
                    page.locator('#answers button').filter(has_text=re.compile(r'^'+str(answer)+r'$')).click()
                    page.wait_for_timeout(950)
                assert page.locator('#steps').inner_text().startswith('2 /')
                assert page.locator('.play-scene').evaluate("e=>getComputedStyle(e).backgroundImage.includes('url(')")
                assert page.locator('#spider').is_visible()
            assert not errors,errors
            page.evaluate("document.activeElement.blur();window.scrollTo(0,0)")
            fiche=root/'zh'/'fiches'/slug/'index.html'
            m=re.search(r'<img\b[^>]*\bsrc="([^"]+\.webp)"',fiche.read_text(encoding='utf-8'))
            assert m,slug
            dest=root/unquote(urlsplit(m.group(1)).path).lstrip('/')
            assert dest.is_file() and dest.suffix=='.webp'
            im=Image.open(io.BytesIO(page.screenshot(animations='disabled'))).convert('RGB')
            pixels=list(im.resize((144,100)).getdata())
            assert sum(max(rgb)<100 for rgb in pixels)/len(pixels)>.25,'Dark arcade background missing'
            captures[slug]=(dest,im,m.group(1))
            page.close()
        browser.close()
    assert len(captures)==2
    for slug,(dest,im,url) in captures.items():
        im.save(dest,'WEBP',quality=90,method=6)
        print('CAPTURE VALIDÉE :',slug,dest,flush=True)
    path=root/'assets/catalogue-v2/catalogue-zh.json'
    catalogue=json.loads(path.read_text(encoding='utf-8'))
    for item in catalogue:
        if item.get('slug') in captures:
            url=captures[item['slug']][2]
            item['thumb']=url
            item['image']=url
    path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
finally:
    server.shutdown()
