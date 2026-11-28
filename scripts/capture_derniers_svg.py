from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.parse import urlsplit,unquote,quote
import io,json,re
from urllib.request import urlopen
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
jobs={'fr':{'mission-dictee-nombres-ce1':'dictation','calcul-mental-cp-pygame':'cp-arcade'},'en':{'en-3':'arcade'},'es':{'jeu-76':'arcade','crabes-du-tombolo':'crab'},'zh':{'jeu-76':'arcade'}}
alts={'fr':'Exercice en cours','en':'Game in progress','es':'Ejercicio en curso','zh':'游戏进行中'}
success=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for lang in jobs:
        path=root/('assets/catalogue-v2/catalogue'+('' if lang=='fr' else '-'+lang)+'.json')
        catalogue=json.loads(path.read_text(encoding='utf-8'))
        replacements={}
        for item in catalogue:
            kind=jobs[lang].get(item['id'])
            if not kind: continue
            page=browser.new_page(viewport={'width':1440,'height':1000},locale={'fr':'fr-FR','en':'en-US','es':'es-ES','zh':'zh-CN'}[lang])
            page.set_default_timeout(6000)
            try:
                def route(r):
                    url=r.request.url
                    if url.startswith(base+'/'):r.continue_()
                    elif url.startswith('https://bleja972.github.io/'):
                        try:
                            with urlopen(base+urlsplit(url).path,timeout=10) as response:
                                r.fulfill(status=response.status,content_type=response.headers.get('Content-Type','application/octet-stream'),body=response.read())
                        except Exception:
                            r.continue_()
                    else:r.abort()
                page.route('**/*',route)
                if kind=='arcade':
                    def expose(route):
                        response=route.fetch()
                        html=response.text()
                        marker='render();\n})();'
                        if marker in html:html=html.replace(marker,'window.captureAnswers=()=>getGroup().map(q=>q.answer);'+marker,1)
                        route.fulfill(response=response,body=html)
                    page.route('**/arcade-*.html',expose)
                gamepath='/jeux/mission-dictee-nombres-ce1/' if kind=='dictation' else urlsplit(item['url']).path
                page.goto(base+gamepath,wait_until='load',timeout=30000)
                g=page.main_frame
                iframe=page.locator('#translated-game, #math-game')
                if iframe.count():
                    g=iframe.first.element_handle().content_frame()
                    g.wait_for_function("document.documentElement.lang.startsWith("+json.dumps(lang)+")")
                assert g.locator('html').get_attribute('lang').startswith(lang)
                if kind in ('subtract','cross'):
                    g.locator('#level1').click()
                    g.locator('#sound').click()
                    assert g.locator('#grid [data-cell]').count()==100
                    if kind=='subtract':
                        g.locator('#grid [data-cell="0"]').click()
                        assert g.locator('.ten-row.selected').count()>=1
                    else:
                        for i in range(2):
                            ready=g.locator('#grid .cell.ready')
                            if ready.count():ready.first.click()
                        assert g.locator('#grid .cell.new').count()>=1
                elif kind=='arcade':
                    fields=g.locator('#questions input')
                    assert fields.count()>=3
                    for i in range(3):fields.nth(i).fill(str(g.evaluate(f'window.captureAnswers()[{i}]')))
                    assert g.locator('#counter').inner_text().startswith('3 /')
                elif kind=='cp-arcade':
                    for i in range(3):g.locator('#questions input').nth(i).fill(str(g.evaluate(f'fields[{i}].question.answer')))
                    assert g.locator('#counter').inner_text().startswith('3 /')
                elif kind=='crab':
                    g.locator('[data-mode="0"]').click()
                    for i in range(2):
                        for button in g.locator('#crew button:not(:disabled)').all():
                            raw=button.locator('.sign').inner_text() if button.locator('.sign').count() else button.inner_text()
                            nums=re.findall(r'\d+',raw)
                            if nums and int(nums[0])%2==0:
                                button.click()
                                break
                    assert g.evaluate('found===2')
                elif kind=='dictation':
                    g.locator('#listen').click()
                    n=g.evaluate('pool[position]')
                    count=g.locator('#columns button[id^="plus"]').count()
                    digits=str(n).zfill(count)
                    for i,d in enumerate(digits):
                        for j in range(int(d)):g.locator('#plus'+str(i)).click()
                    g.locator('#answer').fill(str(n))
                    assert g.evaluate('counts.some(x=>x>0)')
                elif kind=='montessori':
                    fields=g.locator('#equation input[data-answer]')
                    assert fields.count()>=2
                    fields.first.fill(fields.first.get_attribute('data-answer'))
                elif kind=='hexa':
                    g.locator('#sound').click()
                    for i in range(4):
                        k=g.evaluate('grid[selected].kind')
                        g.locator(f'[data-choice="{k}"]').click()
                    assert g.evaluate('done===4')
                elif kind=='single':
                    g.locator('#levels button').first.click()
                    for i in range(2):
                        g.locator('#answer').fill(str(g.evaluate('questions[current].answer')))
                        g.locator('#validate').click()
                    assert g.evaluate('current===2')
                else:raise RuntimeError(kind)
                g.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
                page.wait_for_timeout(900)
                visible=g.locator('body').inner_text()
                # Reject obvious untranslated primary game labels.
                if lang!='fr' and re.search(r'(?im)^(Vérifier|Défi suivant|Choisis un niveau|Trouve le nombre que tu entends|Encadre le nombre|Nombre précédent|Nombre suivant)$',visible):raise RuntimeError('Consignes françaises visibles')
                old=item.get('thumb') or ''
                name=Path(unquote(old.split('?')[0])).stem+'-'+item['id']+('-en-partie.webp' if lang=='fr' else '-gameplay.webp')
                folder='assets/catalogue-v2/captures' if lang=='fr' else f'assets/seo-images/{lang}'
                dest=root/folder/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                im=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
                pixels=list(im.resize((160,100)).getdata())
                assert sum(min(rgb)>235 for rgb in pixels)/len(pixels)<0.80, 'Capture trop blanche'
                assert len(set(pixels))>300, 'Image sans détails'
                im.save(dest,'WEBP',quality=90,method=6)
                new='/'+folder+'/'+quote(name)
                item['thumb']=item['screenshotUrl']=new
                item['imageAlt']=item['title']+' — '+alts[lang]
                if old:replacements[old]=new
                success.append((lang,item['id']))
            except Exception as e:print('CAPTURE NON MODIFIÉE:',lang,item['id'],str(e),flush=True)
            finally:page.close()
        if any(x[0]==lang for x in success):
            path.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
            for f in root.glob('sitemap*images*.xml'):
                old=f.read_text(encoding='utf-8')
                new=old
                for a,b in replacements.items():new=new.replace(a,b)
                if new!=old:f.write_text(new,encoding='utf-8')
    browser.close()
server.shutdown()
assert success,'Aucune capture valide'
print('Captures réussies:',len(success),success)
