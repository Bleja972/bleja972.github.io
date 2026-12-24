"""Maintain existing sitemap entries and real Git modification dates; discover page images."""
import json, re, subprocess, xml.etree.ElementTree as ET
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
        if tag=="meta" and (a.get("name") or "").lower() in {"robots", "bingbot"}:
            directives = re.split(r"[,\s]+", (a.get("content") or "").lower())
            if "noindex" in directives or "none" in directives: self.noindex = True
        if tag=="meta" and (a.get("http-equiv") or "").lower()=="refresh": self.noindex=True
        if a.get("style"):
            self.images.extend(re.findall(r"""background-image:\s*url\(['"]?([^'")]+)""", a["style"], re.I))
        if tag=="link" and "canonical" in (a.get("rel") or "").lower().split(): self.canonical=a.get("href")
        if tag=="img" and a.get("src"): self.images.append(a["src"])
def write(tree,path):
    ET.indent(tree,space="  ")
    tree.write(path,encoding="utf-8",xml_declaration=True)
def main():
    sitemap=ROOT/"sitemap.xml"; images=ROOT/"sitemap-images.xml"
    st=ET.parse(sitemap); sr=st.getroot(); it=ET.parse(images); ir=it.getroot()
    # Pages with a stable public URL, including language editions absent from the old list.
    listing = re.compile(r"^/(?:en/|es/|zh/)?(?:catalogue|fiches/[^/]+|niveau/[^/]+/tous-les-jeux)/$")
    current = {entry.findtext(f"{{{NS}}}loc") for entry in sr}
    for path in sorted(ROOT.glob("**/index.html")):
        route = "/" + path.parent.relative_to(ROOT).as_posix() + "/"
        if not listing.match(route):
            continue
        url = urljoin(BASE, quote(route))
        if url not in current:
            ET.SubElement(ET.SubElement(sr, f"{{{NS}}}url"), f"{{{NS}}}loc").text = url
            current.add(url)
    seen=set()
    imgmap={}
    shallow = subprocess.check_output(["git","rev-parse","--is-shallow-repository"],cwd=ROOT,text=True).strip()=="true"
    for entry in list(sr):
        url=entry.findtext(f"{{{NS}}}loc")
        if not url or url in seen:
            sr.remove(entry)
            continue
        path=local(url)
        if not path:
            print("Missing sitemap target, retained for review:",url)
            continue
        route=urlsplit(url).path
        if path.suffix.lower()==".html":
            content=path.read_text(encoding="utf-8",errors="replace")
            parser=Page()
            full = (listing.match(route) or route in ("/","/en/","/es/","/zh/","/generateurs/")
                    or any(x in route for x in ("/ressources-a-imprimer/","/printables/","/niveau/","/level/","/nivel/","/grade/")))
            parser.feed(content if full else re.split(r"</head>|<body\b",content,1,flags=re.I)[0])
            if parser.noindex:
                sr.remove(entry)
                continue
            if full and (not parser.canonical or urljoin(url,parser.canonical)==url):
                sources = list(parser.images)
                # The home carousel and filtered catalogue also load cards from JSON.
                if route in ("/","/en/","/es/","/zh/","/catalogue/","/en/catalogue/","/es/catalogue/","/zh/catalogue/"):
                    lang=route.replace("catalogue/","").strip("/")
                    file=ROOT/"assets/catalogue-v2"/("catalogue"+("-"+lang if lang else "")+".json")
                    sources.extend(game["thumb"] for game in json.loads(file.read_text()) if game.get("thumb"))
                for src in sources:
                    v=urlsplit(urljoin(url,src))
                    if not v.path.lower().endswith((".webp",".jpg",".png",".jpeg",".gif",".avif",".svg")):
                        continue
                    v=v._replace(query="",fragment="",path=quote(unquote(v.path),safe="/-._~")).geturl()
                    if local(v) and not v.endswith("/logo.svg"):
                        imgmap.setdefault(url,set()).add(v)
        seen.add(url)
        # A shallow checkout can report the clone boundary as a modification date.
        if not shallow:
            date=subprocess.check_output(["git","log","-1","--format=%cs","--",path.relative_to(ROOT).as_posix()],cwd=ROOT,text=True).strip()
            if date:
                m=entry.find(f"{{{NS}}}lastmod")
                if m is None: m=ET.SubElement(entry,f"{{{NS}}}lastmod")
                m.text=date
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
