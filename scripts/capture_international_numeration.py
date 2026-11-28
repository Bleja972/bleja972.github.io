from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.parse import urlsplit,unquote,quote
import io,json,re
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
jobs={'en':{'en-58':'fish','en-salines-crabs':'crabs','en-popeye-number-line':'popeye','en-jeu-100':'castle','en-jeu-101':'castle','en-jeu-98':'fritz10','en-fritz-number-bounds':'fritz100','en-jeu-99':'fritz1000','en-t-rex-number-lines-ce1':'trex'},'es':{},'zh':{}}
for lang in ['es','zh']:
    jobs[lang]={'jeu-61':'fish','jeu-102':'crabs','jeu-103':'popeye','jeu-100':'castle','jeu-101':'castle','jeu-98':'fritz10','jeu-97':'fritz100','jeu-99':'fritz1000','jeu-93':'trex','jeu-94':'trex','jeu-95':'trex'}
alts={'en':'Number skills — game in progress','es':'Numeración — partida en curso','zh':'数感练习 — 游戏进行中'}
success=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for lang in jobs:
        path=root/f'assets/catalogue-v2/catalogue-{lang}.json'
        catalogue=json.loads(path.read_text(encoding='utf-8'))
        replacements={}
        for item in catalogue:
            kind=jobs[lang].get(item['id'])
            if not kind: continue
            page=browser.new_page(viewport={'width':1440,'height':1000},locale={'en':'en-US','es':'es-ES','zh':'zh-CN'}[lang])
            page.set_default_timeout(6000)
            try:
                def route(r):
                    url=r.request.url
                    if url.startswith(base+'/'):r.continue_()
                    elif url.startswith('https://bleja972.github.io/'):
                        from urllib.request import urlopen
                        try:
                            with urlopen(base+urlsplit(url).path,timeout=10) as response:
                                r.fulfill(status=response.status,content_type=response.headers.get('Content-Type','application/octet-stream'),body=response.read())
                        except Exception:
                            r.abort()
                    else:r.abort()
                page.route('**/*',route)
                page.goto(base+urlsplit(item['url']).path,wait_until='load',timeout=30000)
                g=page.main_frame
                if page.locator('#translated-game').count():
                    page.wait_for_function("(document.getElementById('translated-game').contentDocument.documentElement.lang||'').startsWith("+json.dumps(lang)+")")
                    g=page.locator('#translated-game').element_handle().content_frame()
                assert g.locator('html').get_attribute('lang').startswith(lang)
                if kind=='castle':
                    g.locator('[data-level="2"]').click()
                    for i in range(2):
                        n=g.evaluate('questions[index]')
                        g.locator('#board button').filter(has_text=re.compile('^'+str(n)+'$')).click()
                        g.locator('#next').click()
                    assert g.locator('#board .found').count()==2
                    # Keep the translated general prompt, not French audio fallback.
                elif kind.startswith('fritz'):
                    step=int(kind[5:])
                    g.locator('#sound').click()
                    g.locator(f'[data-level="{step}"]').click()
                    for i in range(2):
                        a,b=g.evaluate('bounds(questions[index],level)')
                        g.locator('#lower').fill(str(a))
                        g.locator('#upper').fill(str(b))
                        g.locator('#verify').click()
                        g.locator('#next').click()
                    assert g.evaluate('score===20')
                elif kind=='trex':
                    g.locator('[data-level="0"]').click()
                    for i in range(2):
                        n=g.evaluate('questions[index].target')
                        if g.locator('#response').count():
                            g.locator('#response').fill(str(n))
                            g.locator('#validate').click()
                        else:g.locator('#answers button').filter(has_text=re.compile('^'+str(n)+'$')).click()
                        g.locator('#next').click()
                    assert g.locator('#axis svg').count() or g.locator('svg#axis').count()
                elif kind=='popeye':
                    g.locator('[data-grade="CE1"]').click()
                    if not g.locator('#answer').is_visible():g.locator('[data-step="10"]').click()
                    for i in range(2):
                        n=g.evaluate('rounds[index].value')
                        g.locator('#answer').fill(str(n))
                        g.locator('#verify').click()
                        g.locator('#next').click()
                    assert g.evaluate('points===2')
                elif kind=='crabs':
                    g.locator('[data-level="CE1"]').click()
                    g.locator('[data-mode="asc"]').click()
                    nodes=g.locator('#lane .crab')
                    vals=sorted([(int(re.sub(r'\D','',b.inner_text())),i) for i,b in enumerate(nodes.all())])
                    for n,_ in vals[:2]:
                        nodes.filter(has_text=re.compile(r'^\s*'+r'\s*'.join(str(n))+r'\s*$')).click()
                    assert g.evaluate('chosen.length===2')
                else:
                    if g.locator('#fishGrid input').count():
                        fields=g.locator('#fishGrid input')
                        answers=g.evaluate('series[index].answers')
                    else:
                        fields=g.locator('.serie').first.locator('input')
                        answers=g.evaluate('seriesData[0].answers')
                    for i in range(3):fields.nth(i).fill(str(answers[i]))
                    assert fields.nth(2).input_value()==str(answers[2])
                g.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
                page.wait_for_timeout(450)
                visible=g.locator('body').inner_text()
                # Reject obvious untranslated primary game labels.
                if re.search(r'(?im)^(Vérifier|Défi suivant|Choisis un niveau|Trouve le nombre que tu entends|Encadre le nombre|Nombre précédent|Nombre suivant)$',visible):raise RuntimeError('Consignes françaises visibles')
                old=item['thumb']
                name=Path(unquote(old.split('?')[0])).stem+'-gameplay.webp'
                dest=root/f'assets/seo-images/{lang}'/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                Image.open(io.BytesIO(page.screenshot())).convert('RGB').save(dest,'WEBP',quality=88,method=6)
                new=f'/assets/seo-images/{lang}/'+quote(name)
                item['thumb']=item['screenshotUrl']=new
                item['imageAlt']=item['title']+' — '+alts[lang]
                replacements[old]=new
                success.append((lang,item['id']))
            except Exception as e:print('CAPTURE NON MODIFIÉE:',lang,item['id'],str(e),flush=True)
            finally:page.close()
        if replacements:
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
