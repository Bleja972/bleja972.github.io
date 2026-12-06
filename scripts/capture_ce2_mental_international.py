from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import io,json,re,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
public='https://bleja972.github.io'
alts={'en':'Timed Grade 3 mental maths exercise with three answers entered','es':'Ejercicio cronometrado de cálculo mental de tercero con tres respuestas escritas','zh':'三年级限时口算练习，已填写三道题的答案'}
updates=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for lang in ['en','es','zh']:
        for i in range(1,6):
            slug=f'mission-calcul-ce2-periode-{i}'
            url=f'/{lang}/games/{slug}/'
            page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1,locale={'en':'en-US','es':'es-ES','zh':'zh-CN'}[lang])
            page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base+'/') else route.abort())
            page.goto(base+url,wait_until='load')
            assert page.locator('html').get_attribute('lang').startswith(lang)
            page.locator('#sound').click()
            page.locator('#tabs .tab').nth(1).click()
            answers=page.evaluate('DATA[seq].groups[ex].map(q=>q.answer)')
            fields=page.locator('#questions input')
            assert fields.count()==len(answers) and len(answers)>=4
            for j in range(3): fields.nth(j).fill(str(answers[j]))
            assert page.locator('#counter').inner_text().strip().startswith('3 /')
            page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
            page.wait_for_timeout(300)
            new=f'/assets/seo-images/{lang}/{slug}-{lang}-gameplay.webp'
            dest=root/new.lstrip('/')
            dest.parent.mkdir(parents=True,exist_ok=True)
            Image.open(io.BytesIO(page.screenshot())).convert('RGB').save(dest,'WEBP',quality=88,method=6)
            updates.append((lang,slug,new))
            page.close()
    browser.close()
server.shutdown()
assert len(updates)==15
for lang in ['en','es','zh']:
    path=root/f'assets/catalogue-v2/catalogue-{lang}.json'
    data=json.loads(path.read_text(encoding='utf-8'))
    for l,slug,new in updates:
        if l!=lang: continue
        item=next(x for x in data if x.get('sourceId')==slug)
        old=item['thumb']
        item['thumb']=item['screenshotUrl']=new
        item['imageAlt']=alts[lang]
        fiche=root/f'{lang}/fiches/{slug}/index.html'
        html=fiche.read_text(encoding='utf-8').replace(old,new)
        html=re.sub(r'(<img[^>]* alt=")[^"]*(")',lambda m:m[1]+alts[lang]+m[2],html,count=1)
        fiche.write_text(html,encoding='utf-8')
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
path=root/'sitemap-images.xml'
xml=path.read_text(encoding='utf-8')
for lang,slug,new in updates:
    url=public+f'/{lang}/fiches/{slug}/'
    entry=f'  <url>\n    <loc>{url}</loc>\n    <image:image><image:loc>{public+new}</image:loc></image:image>\n  </url>'
    pattern=r'<url>\s*<loc>'+re.escape(url)+r'</loc>.*?</url>'
    if re.search(pattern,xml,re.S): xml=re.sub(pattern,entry.strip(),xml,flags=re.S)
    else: xml=xml.replace('</urlset>',entry+'\n</urlset>')
ET.fromstring(xml)
path.write_text(xml,encoding='utf-8')
print('15 localized gameplay captures generated and linked')
