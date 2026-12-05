"""Maintain existing sitemap entries and real Git modification dates; discover page images."""
import re, subprocess, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit, unquote, urljoin, quote
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
BASE="https://bleja972.github.io/"
NS="http://www.sitemaps.org/schemas/sitemap/0.9"
IMG="http://www.google.com/schemas/sitemap-image/1.1"
ET.register_namespace("",NS)
ET.register_namespace("image",IMG)
def local(url):
    p=urlsplit(url)
    if p.scheme!="https" or p.netloc!="bleja972.github.io": return None
    s=unquote(p.path).lstrip("/")
    if not s or p.path.endswith("/"): s+="index.html"
    target=ROOT/s
    return target if target.resolve().is_relative_to(ROOT) and target.is_file() else None
class Page(HTMLParser):
    def __init__(self):
        super().__init__();self.images=[];self.noindex=False;self.canonical=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="meta" and (a.get("name") or "").lower()=="robots" and "noindex" in (a.get("content") or "").lower(): self.noindex=True
        if tag=="link" and "canonical" in (a.get("rel") or "").lower().split(): self.canonical=a.get("href")
        if tag=="img" and a.get("src"): self.images.append(a["src"])
def write(tree,path):
    ET.indent(tree,space="  ")
    tree.write(path,encoding="utf-8",xml_declaration=True)
def main():
    sitemap=ROOT/"sitemap.xml"; images=ROOT/"sitemap-images.xml"
    st=ET.parse(sitemap); sr=st.getroot(); it=ET.parse(images); ir=it.getroot()
    seen=set(); imgmap={}
    for e in ir.findall(f"{{{NS}}}url"):
        u=e.findtext(f"{{{NS}}}loc")
        if u: imgmap.setdefault(u,set()).update(x.text.split("?")[0] for x in e.findall(f"{{{IMG}}}image/{{{IMG}}}loc") if x.text and local(x.text))
    for e in list(sr):
        u=e.findtext(f"{{{NS}}}loc")
        if not u or u in seen: sr.remove(e);continue
        p=local(u)
        if not p:
            print("Missing sitemap target, retained for review:",u);continue
        seen.add(u)
        d=subprocess.check_output(["git","log","-1","--format=%cs","--",p.relative_to(ROOT).as_posix()],cwd=ROOT,text=True).strip()
        if d:
            m=e.find(f"{{{NS}}}lastmod")
            if m is None: m=ET.SubElement(e,f"{{{NS}}}lastmod")
            m.text=d
        if p.suffix.lower()==".html" and any(part in urlsplit(u).path for part in ("/fiches/", "/ressources-a-imprimer/", "/printables/")):
            parser=Page();parser.feed(p.read_text(encoding="utf-8",errors="replace"))
            if parser.noindex or (parser.canonical and urljoin(u,parser.canonical)!=u): continue
            for src in parser.images:
                v=urljoin(u,src).split("?")[0]
                if local(v): imgmap.setdefault(u,set()).add(v)
    for e in list(ir): ir.remove(e)
    for u,vs in sorted(imgmap.items()):
        if not local(u): continue
        if not vs: continue
        e=ET.SubElement(ir,f"{{{NS}}}url");ET.SubElement(e,f"{{{NS}}}loc").text=u
        for v in sorted(vs):
            ET.SubElement(ET.SubElement(e,f"{{{IMG}}}image"),f"{{{IMG}}}loc").text=v
    write(st,sitemap);write(it,images)
    from copy import deepcopy
    for filename, pdf_only in (("sitemap-pdf.xml", True), ("sitemap-pages.xml", False)):
        subset = ET.Element(f"{{{NS}}}urlset")
        for entry in sr.findall(f"{{{NS}}}url"):
            url = entry.findtext(f"{{{NS}}}loc") or ""
            if urlsplit(url).path.lower().endswith(".pdf") == pdf_only:
                subset.append(deepcopy(entry))
        write(ET.ElementTree(subset), ROOT / filename)
    print(f"{len(seen)} verified sitemap URLs; {len(ir)} image pages")
if __name__=="__main__": main()
