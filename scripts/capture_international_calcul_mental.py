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
jobs={'en':{'en-24':'double','en-23':'half','en-31':'choice','en-33':'choice','en-coral-bubbles-odd-even':'coral','en-29':'world'},'es':{},'zh':{}}
for lang in ['es','zh']:
    jobs[lang]={'jeu-83':'double','jeu-84':'half','jeu-6':'choice','jeu-8':'choice','jeu-2':'coral','jeu-4':'world'}
for lang in jobs:
    for ident in ['mission-ajouter-9-19-29','mission-ajouter-9-19-29-ce1','mission-enlever-9-19-29-ce1']:
        jobs[lang][('en-' if lang=='en' else '')+ident]='mission9'
alts={'en':'Mental maths game in progress','es':'Juego de cálculo mental en curso','zh':'口算游戏进行中'}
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
                    elif r.request.url.startswith('https://bleja972.github.io/'):r.continue_()
                    else:r.abort()
                page.route('**/*',route)
                page.goto(base+urlsplit(item['url']).path,wait_until='load',timeout=30000)
                g=page.main_frame
                iframe=page.locator('#translated-game, #math-game')
                if iframe.count():
                    g=iframe.first.element_handle().content_frame()
                    g.wait_for_function("document.documentElement.lang.startsWith("+json.dumps(lang)+")")
                assert g.locator('html').get_attribute('lang').startswith(lang)
                if kind=='mission9':
                    g.locator('#sound').click()
                    if g.locator('[data-size="3"]').count():g.locator('[data-size="3"]').click()
                    g.locator('[data-add="19"]').click()
                    for i in range(2):g.locator('#add').click()
                    g.locator('#remove').click()
                    assert g.evaluate('crossed && added===2 && !complete')
                    assert g.locator('#ones .block1').first.bounding_box()['height']>8
                elif kind in ('double','half'):
                    g.locator('[data-start="1"]').click()
                    for i in range(2):
                        field=g.locator('.dock input')
                        q=g.locator('.scene').get_by_text(re.compile(r'^(?:Double|Moitié|Half|Doble|Mitad|两倍|一半|一半是|求)[^0-9]*[0-9]+[^0-9]*$',re.I)).first
                        n=int(re.search(r'\d+',q.inner_text()).group())
                        field.fill(str(n*2 if kind=='double' else n//2))
                        g.locator('[data-check]').click()
                        page.wait_for_timeout(650)
                    assert g.locator('.dock input').is_visible()
                elif kind in ('choice','world'):
                    g.locator('#sound').click()
                    g.locator('#start').click()
                    for i in range(2):
                        g.wait_for_function('phase==="playing" && !locked')
                        if kind=='choice':
                            n=g.evaluate('current.sum')
                            g.locator('#answers button').filter(has_text=re.compile(r'^\s*'+str(n)+r'\s*$')).click()
                        else:
                            g.locator('#answer').fill(str(g.evaluate('current.b')))
                            g.locator('#validate').click()
                    g.wait_for_function('roundNumber>=3 && !locked')
                    assert g.evaluate('correct===2')
                else:
                    g.locator('[data-start="0"]').click()
                    page.wait_for_timeout(1800)
                    for i in range(2):
                        for bubble in g.locator('.bubble').all():
                            if bubble.is_visible() and bubble.inner_text().strip().isdigit() and int(bubble.inner_text())%2==0:
                                bubble.click(force=True)
                                break
                        page.wait_for_timeout(650)
                    assert g.locator('.bubble').count()>=2
                g.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
                page.wait_for_timeout(1200)
                visible=g.locator('body').inner_text()
                # Reject obvious untranslated primary game labels.
                if re.search(r'(?im)^(Vérifier|Défi suivant|Choisis un niveau|Trouve le nombre que tu entends|Encadre le nombre|Nombre précédent|Nombre suivant)$',visible):raise RuntimeError('Consignes françaises visibles')
                old=item.get('thumb') or ''
                name=(Path(unquote(old.split('?')[0])).stem if old else Path(urlsplit(item['url']).path.rstrip('/')).name)+'-gameplay.webp'
                dest=root/f'assets/seo-images/{lang}'/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                im=Image.open(io.BytesIO(g.locator('.wrap').screenshot(animations='disabled') if kind=='mission9' else page.screenshot())).convert('RGB')
                pixels=list(im.resize((160,100)).getdata())
                assert sum(min(rgb)>235 for rgb in pixels)/len(pixels)<0.35, 'Capture trop blanche'
                assert sum(max(rgb)<100 for rgb in pixels)/len(pixels)>0.25, 'Fond sombre absent'
                im.save(dest,'WEBP',quality=90,method=6)
                new=f'/assets/seo-images/{lang}/'+quote(name)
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
