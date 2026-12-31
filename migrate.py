from pathlib import Path
import json,re,posixpath,urllib.parse as url,html,os,hashlib
H='https://bleja972.github.io'
D='https://bleja972-github-io.pages.dev'
rx=re.compile(r'''(?<=[\s"'\x60(=>,])((?:https?://bleja972\.github\.io)?(?:[\w/%.@+~!()\-]+(?: [\w/%.@+~!()\-]+){0,7})\.(?:pdf|webp|svg|png|jpg|jpeg))(?=[?\#\s"'\x60)<&,;]|$)''',re.I)
def key(p,v):
 if v.startswith(H):v=v[len(H):]
 return posixpath.normpath(url.unquote(v) if v.startswith('/') else posixpath.join('/'+posixpath.dirname(p),url.unquote(v))).lstrip('/')
def rewrite(p,t,s):
 if p.startswith(('assets/pdf-previews/','assets/catalogue-v2/localized-image','assets/print-library/pdf-preview-alt','assets/catalogue-v2/image-filename')):return t
 if p.endswith(('.html','.js','.json','.xml','.css','.mjs')):
  def sub(mt):
   v=mt[1];pr=''
   if 'url(' in v:pr,v=v.split('url(',1);pr+='url('
   if t[mt.end():mt.end()+2] in ('":',"':") and p.endswith(('.js','.json')):return mt[0]
   k=key(p,v)
   if k not in s:return mt[0]
   return pr+D+'/'+url.quote(k,safe='/()-_.~')
  t=rx.sub(sub,t)
  if p.endswith('.html'):
   if 'download' in t and D+'/' in t and '.pdf' in t and '</head>' in t:
    t=t.replace('</head>','<script defer src="/assets/cloud-download.js"></script></head>',1)
   t=t.replace('https://bleja972.github.iohttps://','https://')
 if p=='assets/print-library/shelf.js':
  t="const mediaOrigin='"+D+"'\n"+t
  t=t.replace('u.origin===location.origin&&','[location.origin,mediaOrigin].includes(u.origin)&&').replace("src&&src.startsWith('/')&&!src.startsWith('//')","src&&((src.startsWith('/')&&!src.startsWith('//'))||src.startsWith(mediaOrigin+'/'))")
  t=t.replace("mode:'same-origin'","mode:'cors'").replace('path(v.url)===k))','''path(v.url)===k).map(([k,v])=>{
 if(!v.local&&new URL(v.url,location.href).origin===location.origin&&legacy.has(k))v.url=mediaOrigin+new URL(v.url,location.href).pathname+new URL(v.url,location.href).search
 return [k,v]
 }))''').replace('let saved=new Map()', 'const legacy=new Set('+json.dumps(sorted('/'+k for k in s if k.endswith('.pdf')),ensure_ascii=False)+')\nlet saved=new Map()')
  t+="\nimport('/assets/cloud-download.js');\n"
 if p=='assets/onglet-pdf-jeux.js':t=t.replace('a.href=location.origin+url','a.href=new URL(url,location.origin).href')
 if p=='assets/associated-player-pdfs.js':t=t.replace('!/^\\/(?:pdf',f"!resource.url.startsWith('{D}/')&&!/^\\/(?:pdf")
 if p=='assets/pdf-jeux.js':t=t.replace('u.origin===origin&&',f"[origin,'{D}'].includes(u.origin)&&")
 if p=='assets/cinema/fiches.js':
  for a in ('a','u'):t=t.replace(a+'.origin!==location.origin',f"![location.origin,'{D}'].includes({a}.origin)")
 if p=='assets/cinema/levels.js':t=t.replace('url(/assets/catalogue-v2/captures/', 'url('+D+'/assets/catalogue-v2/captures/')
 if p=='scripts/update_sitemaps.py':
  t=t.replace('if local(v) and not',f'if (local(v) or v.startswith("{D}/")) and not').replace('if not path:\n            print("Missing', 'if not path and urlsplit(url).path.lower().endswith(".pdf"):\n            sr.remove(entry)\n            continue\n        if not path:\n            print("Missing')
 if p=='scripts/synchroniser_images_fiches.py':
  t=t.replace('p.netloc!=urlsplit(BASE).netloc','p.netloc not in (urlsplit(BASE).netloc,"bleja972-github-io.pages.dev")').replace('if not u:return False',f'if not u:return False\n    if u.startswith("{D}/"):return True')
 if p=='scripts/render_printable_previews.py':
  t=t.replace('if not done:',f'if not done and not any("{D}/" in page.read_text(encoding="utf-8") for page in pages):')
 if p=='scripts/mine_ce1.py':
  t=t.replace("f'/pdf/mine-diamants-{lang}.pdf'", "f'"+D+"/pdf/mine-diamants-{lang}.pdf'").replace('    frame.save(target','    target.parent.mkdir(parents=True, exist_ok=True)\n    frame.save(target').replace('    if same_grids(path, grids):', '''    path.parent.mkdir(parents=True,exist_ok=True)
    if not path.exists():
        path.write_bytes(artwork("'''+D+'''/pdf/"+path.name))
    if same_grids(path, grids):''')
 if p=='en/games/mission-multiplication/index.html':
  t=t.replace('href="/mission-tables-multiplication-ce1-exercices-en.pdf"',f'href="{D}/pdf/mission-tables-multiplication-ce1-exercices-en.pdf"')
 if p=='niveau/ce1/tous-les-jeux/index.html':
  t=t.replace('"/jeux/royaume-doubles-moities-ce1/menu.webp"',f'"{D}/jeux/royaume-doubles-moities-ce1/menu.webp"')
 if p in ('scripts/generate_seo.py','scripts/synchroniser_images_fiches.py'):
  for x in ('image','pdf'):t=t.replace('if '+x+' and (not local_path(',f'if {x} and not {x}.startswith("{D}/") and (not local_path(')
 if p=='scripts/maillage_ressources.py':
  t=t.replace('u.netloc.lower() != "bleja972.github.io"', 'u.netloc.lower() not in ("bleja972.github.io","bleja972-github-io.pages.dev")').replace('== ".pdf" and p.is_file()', '== ".pdf" and (p.is_file() or u.netloc.lower()=="bleja972-github-io.pages.dev")')
 if p=='scripts/update_sitemaps.py':
  t=t.replace('        subset = ET.Element','        if pdf_only: continue  # PDF links are maintained on the CDN.\n        subset = ET.Element')
 return t
