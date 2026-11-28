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
jobs={'en':{'en-45':'cassage','en-47':'simple-en','en-48':'orbite','en-49':'jetons'},'es':{'jeu-48':'cassage','jeu-50':'orbite','jeu-51':'orbite','jeu-52':'jetons'},'zh':{'jeu-48':'cassage','jeu-50':'orbite','jeu-51':'orbite','jeu-52':'jetons','jeu-106':'jetons','jeu-107':'jetons','jeu-108':'blocs-ce2','soustractions-sans-echange-en-orbite':'soustraction'}}
alts={'en':'Column calculation in progress','es':'Cálculo en columna en curso','zh':'竖式计算练习进行中'}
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
                iframe=page.locator('#translated-game, #math-game')
                if iframe.count():
                    g=iframe.first.element_handle().content_frame()
                    g.wait_for_function("document.documentElement.lang.startsWith("+json.dumps(lang)+")")
                assert g.locator('html').get_attribute('lang').startswith(lang)
                if kind=='cassage':
                    for _ in range(20):
                        if g.locator('#breakTen').is_visible() and g.locator('#breakTen').is_enabled():break
                        g.locator('#restart').click()
                    g.locator('#breakTen').click()
                    g.wait_for_function('state.broken.t && !busy')
                elif kind=='jetons':
                    g.locator('#unitsSum').fill(str(g.evaluate('current.unitsTotal')))
                    g.locator('#checkUnits').click()
                    g.locator('#exchange').click()
                    g.wait_for_function('!locked && phase==="tensInput"')
                elif kind=='blocs-ce2':
                    g.wait_for_function('typeof directSteps !== "undefined" && directSteps.length>0')
                    for _ in range(4):
                        phase=g.evaluate('phase')
                        step=g.evaluate('directSteps[stepIndex]')
                        if phase=='directLine':
                            col=step['line']
                            g.locator('#'+col.lower()+'Sum').fill(str(step['value']))
                            g.locator('#check'+col).click()
                        elif phase=='directExchange':
                            g.locator('#'+step['button']).click()
                            g.wait_for_function('!locked')
                            break
                        elif phase=='direct':
                            g.locator('#'+step['id']+' input').fill(str(step['value']))
                            g.locator('#checkDirect').click()
                        else: raise RuntimeError(phase)
                    assert g.evaluate('stepIndex>0')
                elif kind=='simple-en':
                    g.locator('[data-level="1"]').click()
                    result=g.evaluate('String(list[index].a+list[index].b)')
                    fields=g.locator('.result-input')
                    assert fields.count()==len(result)
                    for i in range(len(result)-1,0,-1):fields.nth(i).fill(result[i])
                elif kind=='orbite':
                    g.locator('[data-level="1"]').click()
                    g.evaluate('activeInput().value=String(columnTotal(list[index].a,list[index].b,place,carry))')
                    if g.locator('#posedAnswer').count() and g.locator('#posedAnswer').is_visible():
                        g.locator('#posedAnswer').fill(str(g.evaluate('columnTotal(list[index].a,list[index].b,place,carry)')))
                    g.locator('#verify').click()
                    g.wait_for_function('!busy')
                    assert g.locator('#play').is_visible()
                else:
                    g.locator('[data-level="3"]').click()
                    vals=re.findall(r'\d+',g.locator('#calculation').inner_text())
                    assert len(vals)>=2
                    g.locator('#columnInput').fill(str(int(vals[0])-int(vals[1])))
                    g.locator('#verify').click()
                    assert g.locator('#play').is_visible()
                g.evaluate('document.activeElement.blur();window.scrollTo(0,0)')
                page.wait_for_timeout(1200)
                visible=g.locator('body').inner_text()
                # Reject obvious untranslated primary game labels.
                if re.search(r'(?im)^(Vérifier|Défi suivant|Choisis un niveau|Trouve le nombre que tu entends|Encadre le nombre|Nombre précédent|Nombre suivant)$',visible):raise RuntimeError('Consignes françaises visibles')
                old=item['thumb']
                name=Path(unquote(old.split('?')[0])).stem+'-gameplay.webp'
                dest=root/f'assets/seo-images/{lang}'/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                im=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
                pixels=list(im.resize((160,100)).getdata())
                assert sum(min(rgb)>235 for rgb in pixels)/len(pixels)<0.35, 'Capture trop blanche'
                assert sum(max(rgb)<100 for rgb in pixels)/len(pixels)>0.25, 'Fond sombre absent'
                im.save(dest,'WEBP',quality=90,method=6)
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
