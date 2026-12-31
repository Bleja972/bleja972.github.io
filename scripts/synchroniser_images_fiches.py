#!/usr/bin/env python3
"""Synchronise uniquement les aperçus des fiches, sans réécrire leur contenu."""
import json,re,html
from generate_seo import render, local_path
from pathlib import Path
from urllib.parse import urljoin,urlsplit,unquote
from bs4 import BeautifulSoup
import xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
BASE="https://bleja972.github.io/"
NS="http://www.sitemaps.org/schemas/sitemap/0.9"
IM="http://www.google.com/schemas/sitemap-image/1.1"
ET.register_namespace("",NS)
ET.register_namespace("image",IM)
def clean(u):
    p=urlsplit(urljoin(BASE,html.unescape(u)))
    if p.scheme!="https" or p.netloc not in (urlsplit(BASE).netloc,"bleja972-github-io.pages.dev"):return None
    return p._replace(query="",fragment="").geturl()
def exists(u):
    if not u:return False
    if u.startswith("https://bleja972-github-io.pages.dev/"):return True
    p=(ROOT/unquote(urlsplit(u).path).lstrip("/")).resolve()
    return p.is_relative_to(ROOT) and p.is_file()
def attr(tag,key,value):
    pattern=r'(?i)\b'+re.escape(key)+r'\s*=\s*(["\'])(.*?)\1'
    replacement=key+'="'+html.escape(value,quote=True)+'"'
    if re.search(pattern,tag):return re.sub(pattern,lambda m:replacement,tag,count=1)
    return tag[:-1].rstrip()+' '+replacement+'>'
tree=ET.parse(ROOT/"sitemap-images.xml")
root=tree.getroot()
entries={e.findtext(f"{{{NS}}}loc"):e for e in root.findall(f"{{{NS}}}url")}
changed=0
created=0
pages_tree=ET.parse(ROOT/'sitemap.xml')
pages_root=pages_tree.getroot()
pages_seen={e.findtext(f'{{{NS}}}loc') for e in pages_root}
pages_added=0
added=0
skipped=[]
def register(page,image):
    global added
    if page not in entries:
        entries[page]=ET.SubElement(root,f"{{{NS}}}url")
        ET.SubElement(entries[page],f"{{{NS}}}loc").text=page
    e=entries[page]
    if image not in [clean(n.text or "") for n in e.findall(f"{{{IM}}}image/{{{IM}}}loc")]:
        ET.SubElement(ET.SubElement(e,f"{{{IM}}}image"),f"{{{IM}}}loc").text=image
        added+=1
for lang in ("fr","en","es","zh"):
    games=json.loads((ROOT/("assets/catalogue-v2/catalogue"+("" if lang=="fr" else "-"+lang)+".json")).read_text())
    for g in games:
        image=clean(g.get("thumb",""))
        if not exists(image) or not urlsplit(image).path.lower().endswith((".webp",".png",".jpg",".jpeg")):
            skipped.append((lang,g["id"],"image absente ou non matricielle"));continue
        register(BASE+("" if lang=="fr" else lang+"/"),image)
        if lang!="fr":continue
        route=g.get("ficheUrl") or "/fiches/"+g["slug"]+"/"
        if not route.startswith("/fiches/"):continue
        file=ROOT/route.strip("/")/"index.html"
        if not file.is_file():
            play=local_path(g["url"])
            if not play or not play.is_file():
                skipped.append((lang,g["id"],"jeu absent"));continue
            pdf=g.get("pdfUrl")
            if pdf and not pdf.startswith("https://bleja972-github-io.pages.dev/") and (not local_path(pdf) or not local_path(pdf).is_file()):pdf=None
            file.parent.mkdir(parents=True,exist_ok=True)
            file.write_text(render(g,route,pdf),encoding="utf-8")
            created+=1
        canonical=urljoin(BASE,route)
        if canonical not in pages_seen:
            ET.SubElement(ET.SubElement(pages_root,f"{{{NS}}}url"),f"{{{NS}}}loc").text=canonical
            pages_seen.add(canonical)
            pages_added+=1
        source=file.read_text(encoding="utf-8")
        soup=BeautifulSoup(source,"html.parser")
        article=soup.find("article") or soup.find("main")
        if not article:skipped.append((lang,g["id"],"zone descriptive absente"));continue
        imgs=article.find_all("img")
        # Ne jamais remplacer arbitrairement une illustration parmi plusieurs.
        candidates=[im for im in imgs if im.get("src") and ("/captures/" in im["src"] or "/seo-images/" in im["src"])]
        if len(candidates)==1:target=candidates[0]
        elif len(imgs)==1 and imgs[0].get("src"):target=imgs[0]
        else:
            skipped.append((lang,g["id"],"aperçu ambigu ou absent"));continue
        old=clean(target["src"])
        alt=g.get("imageAlt") or g["title"]
        count=[0]
        def replace(m):
            tag=m.group()
            parsed=BeautifulSoup(tag,"html.parser").find("img")
            if count[0] or not parsed or clean(parsed.get("src",""))!=old:return tag
            count[0]+=1
            tag=attr(tag,"src",g["thumb"])
            return attr(tag,"alt",alt)
        new=re.sub(r"<img\b[^>]*>",replace,source,flags=re.I)
        if count[0]!=1:continue
        # Mettre à jour uniquement les métadonnées pointant sur l'ancien aperçu.
        def meta(m):
            tag=m.group()
            node=BeautifulSoup(tag,"html.parser").find("meta")
            if node and node.get("property")=="og:image" and clean(node.get("content",""))==old:return attr(tag,"content",image)
            return tag
        new=re.sub(r"<meta\b[^>]*>",meta,new,flags=re.I)
        if new!=source:
            file.write_text(new,encoding="utf-8");changed+=1
        register(urljoin(BASE,route),image)
if added:
    ET.indent(tree,space="  ")
    tree.write(ROOT/"sitemap-images.xml",encoding="utf-8",xml_declaration=True)
if pages_added:
    ET.indent(pages_tree,space="  ")
    pages_tree.write(ROOT/"sitemap.xml",encoding="utf-8",xml_declaration=True)
print(f"Fiches créées: {created}; pages ajoutées au sitemap: {pages_added}")
print(f"Fiches synchronisées: {changed}; références ajoutées: {added}; cas à examiner: {len(skipped)}")
for row in skipped:print("À EXAMINER:",*row)
