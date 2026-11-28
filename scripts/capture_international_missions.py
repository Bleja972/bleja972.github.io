from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.parse import unquote
import io,json,re
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
ids=[f'mission-calcul-cm1-livret-{n}' for n in range(1,6)]+['mission-tables-multiplication-ce1','mission-tables-multiplication-ce2','mission-complements-100']
alts={
'en':{'book':'Mental maths exercise in progress with three answers entered','mult':'Multiplication with groups of balls in a 100-square grid','cent':'Number bonds to 100 with balls in a grid'},
'es':{'book':'Ejercicio de cálculo en curso con tres respuestas escritas','mult':'Multiplicación con grupos de bolas en una cuadrícula de 100 casillas','cent':'Complementos a 100 con bolas en una cuadrícula'},
'zh':{'book':'口算练习进行中，已填写三道题的答案','mult':'在百格图中用小球分组表示乘法','cent':'在百格图中用小球练习凑满100'}
}
success=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for lang in ['en','es','zh']:
        path=root/f'assets/catalogue-v2/catalogue-{lang}.json'
        catalogue=json.loads(path.read_text(encoding='utf-8'))
        replacements={}
        for ident in ids:
            item=next((x for x in catalogue if x.get('id') in [ident,'en-'+ident]),None)
            if item is None: continue
            page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1,locale={'en':'en-US','es':'es-ES','zh':'zh-CN'}[lang])
            page.set_default_timeout(6000)
            try:
                local=item['url'].split('?')[0]
                url=base+local
                html=(root/local.lstrip('/')/'index.html').read_text(encoding='utf-8')
                kind='book' if 'livret' in ident else 'mult' if 'multiplication' in ident else 'cent'
                page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base+'/') else route.abort())
                if kind=='book':
                    marker='render();\n})();'
                    assert marker in html
                    html=html.replace(marker,'window.captureAnswers=()=>getGroup().map(x=>x.answer);\n'+marker,1)
                    page.route(url,lambda route: route.fulfill(status=200,content_type='text/html; charset=utf-8',body=html))
                page.goto(url,wait_until='load',timeout=30000)
                assert page.locator('html').get_attribute('lang').startswith(lang)
                page.locator('#sound').click()
                if kind=='book':
                    if not ident.endswith('-5') and page.locator('#tabs .tab').count()>1:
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
                            fields.nth(j).fill(part.replace('.',',' if lang=='es' else '.'))
                    assert page.locator('#counter').inner_text().strip().startswith('3')
                elif kind=='mult':
                    table=7 if ident.endswith('ce2') else 5
                    page.locator(f'[data-table="{table}"]').click()
                    for i in range(2):
                        page.locator('#answer').fill(str(page.evaluate('a*b')))
                        page.locator('#check').click()
                        page.locator('#next').click()
                    assert page.evaluate('position===2 && correct===2')
                    assert page.locator('#grid .cell').count()==100
                else:
                    for i in range(2):
                        page.evaluate('for(let i=n;i<n+unitTarget;i++)clickUnit(i);for(let r=(n+unitTarget)/10;r<10;r++)clickTen(r)')
                        page.locator('#answer').fill(str(page.evaluate('100-n')))
                        page.locator('#check').click()
                        page.locator('#next').click()
                    assert page.evaluate('position===2 && correct===2')
                    page.evaluate('for(let i=n;i<n+unitTarget;i++)clickUnit(i);if(tenTarget>1)clickTen((n+unitTarget)/10)')
                page.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
                page.wait_for_timeout(350)
                old=item['thumb']
                # Reuse the descriptive localized basename, without overwriting the old image.
                name=Path(unquote(old.split('?')[0])).stem+'-gameplay.webp'
                dest=root/f'assets/seo-images/{lang}'/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                Image.open(io.BytesIO(page.screenshot())).convert('RGB').save(dest,'WEBP',quality=88,method=6)
                from urllib.parse import quote
                new=f'/assets/seo-images/{lang}/'+quote(name)
                item['thumb']=item['screenshotUrl']=new
                item['imageAlt']=alts[lang][kind]
                replacements[old]=new
                success.append((lang,ident))
            except Exception as e:
                print('CAPTURE NON MODIFIÉE:',lang,ident,str(e),flush=True)
            finally: page.close()
        if replacements:
            path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
            for f in root.glob('sitemap*images*.xml'):
                old=f.read_text(encoding='utf-8')
                new=old
                for a,b in replacements.items(): new=new.replace(a,b)
                if new!=old:f.write_text(new,encoding='utf-8')
    browser.close()
server.shutdown()
assert success,'Aucune capture valide'
print('Captures réussies:',len(success),success)
