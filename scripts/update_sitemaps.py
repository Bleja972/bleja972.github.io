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
        super().__init__();self.images=[];self.links=[];self.noindex=False;self.canonical=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="meta" and (a.get("name") or "").lower() in {"robots", "googlebot", "bingbot"}:
            directives = re.split(r"[,\s]+", (a.get("content") or "").lower())
            if "noindex" in directives or "none" in directives: self.noindex = True
        if tag=="meta" and (a.get("http-equiv") or "").lower()=="refresh": self.noindex=True
        if a.get("style"):
            self.images.extend(re.findall(r"""background-image:\s*url\(['"]?([^'")]+)""", a["style"], re.I))
        if tag=="link" and "canonical" in (a.get("rel") or "").lower().split(): self.canonical=a.get("href")
        if a.get("data-src") and ("data-preview" in a or tag=="img"):
            self.images.append(a["data-src"])
        if tag=="img" and a.get("src"): self.images.append(a["src"])
        if tag=="a" and a.get("href"): self.links.append(a["href"])
def write(tree,path):
    ET.indent(tree,space="  ")
    tree.write(path,encoding="utf-8",xml_declaration=True)
# Keep legacy game variants that were never listed out of the automatic import.
# This is the last revision before automatic game discovery was enabled.
BASELINE = "04a3901e84ba5cb9fa7b41285ab2580e51dc6ceb"
GAME = re.compile(r"^(?:jeux|(?:en|es|zh)/games)/[^/]+/index\.html$")
GENERATOR = re.compile(r"^/(?:generateurs|(?:en|es|zh)/generators)/(?:[^/]+/)?$")
# Discover real landing pages, including international learning pathways.
# Only existing HTML pages without noindex or a foreign canonical are added.
LISTING = re.compile(
    r"^/(?:"
    r"(?:en/|es/|zh/)?(?:catalogue|fiches/[^/]+)"
    r"|(?:parcours|competences)/[^/]+"
    r"|(?:en|es|zh)/skills/[^/]+"
    r"|(?:ressources-a-imprimer|(?:en|es|zh)/printables)(?:/(?:cp|ce1|ce2|cm1|cm2)(?:/[^/]+)?)?"
    r"|(?:niveau|en/level|es/nivel|zh/grade)/(?:cp|ce1|ce2|cm1|cm2)(?:/[^/]+)?"
    r")/$"
)

def catalogue_pdfs():
    # Keep only published, same-site PDF links from the four catalogues.
    for prefix in ("", "en/", "es/", "zh/"):
        page = Page()
        path = ROOT / prefix / "catalogue/index.html"
        if not path.is_file():
            continue
        page.feed(path.read_text(encoding="utf-8"))
        for href in page.links:
            target = urlsplit(urljoin(BASE + prefix + "catalogue/", href))
            if not re.fullmatch(r"/pdf/[A-Za-z0-9._-]+[.]pdf", target.path, re.I):
                continue
            url = target._replace(query="", fragment="").geturl()
            if local(url):
                yield url

def discover():
    yield from sorted(set(catalogue_pdfs()))
    legacy = set(subprocess.check_output(
        ["git","ls-tree","-r","--name-only",BASELINE],
        cwd=ROOT,text=True).splitlines())
    candidates = set()
    for name in ("sitemap-blackbeard.xml","sitemap-zh.xml"):
        candidates.update(e.text for e in ET.parse(ROOT/name).findall("*/{*}loc") if e.text)
    # Also support new standalone HTML games linked by the four catalogues.
    for suffix in ("","-en","-es","-zh"):
        catalogue = ROOT / "assets/catalogue-v2" / ("catalogue"+suffix+".json")
        for game in json.loads(catalogue.read_text()):
            url = urlsplit(urljoin(BASE, game.get("url") or ""))
            rel = unquote(url.path).lstrip("/")
            if rel.endswith(".html") and rel not in legacy and url.netloc == urlsplit(BASE).netloc:
                route = rel.removesuffix("index.html") if rel.endswith("/index.html") else rel
                candidates.add(BASE + quote(route))
    # Discover only generator pages linked from an actual language catalogue.
    for route in ("/generateurs/","/en/generators/","/es/generators/","/zh/generators/"):
        url = urljoin(BASE, route)
        path = local(url)
        if not path:
            continue
        candidates.add(url)
        page = Page()
        page.feed(path.read_text(encoding="utf-8", errors="replace"))
        for href in page.links:
            target = urlsplit(urljoin(url, href))
            if (target.scheme == "https" and target.netloc == urlsplit(BASE).netloc
                    and not target.query and not target.fragment and GENERATOR.fullmatch(target.path)):
                candidates.add(target.geturl())
    for path in ROOT.glob("**/index.html"):
        rel = path.relative_to(ROOT).as_posix()
        route = "/" + rel[:-len("index.html")]
        if LISTING.match(route) or (GAME.fullmatch(rel) and rel not in legacy):
            candidates.add(urljoin(BASE,quote(route)))
    for url in sorted(candidates):
        path = local(url)
        if not path or path.suffix != ".html" or urlsplit(url).query or urlsplit(url).fragment:
            continue
        page = Page()
        page.feed(re.split(r"</head>|<body\b",path.read_text(errors="replace"),1,flags=re.I)[0])
        if not page.noindex and (not page.canonical or urljoin(url,page.canonical)==url):
            yield url

def main(preview=False):
    sitemap=ROOT/"sitemap.xml"; images=ROOT/"sitemap-images.xml"
    st=ET.parse(sitemap); sr=st.getroot(); it=ET.parse(images); ir=it.getroot()
    current = {entry.findtext(f"{{{NS}}}loc") for entry in sr}
    for url in discover():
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
        if not path and urlsplit(url).path.lower().endswith(".pdf"):
            sr.remove(entry)
            continue
        if not path:
            print("Missing sitemap target, retained for review:",url)
            continue
        route=urlsplit(url).path
        if path.suffix.lower()==".html":
            content=path.read_text(encoding="utf-8",errors="replace")
            parser=Page()
            full = ("data-preview" in content or LISTING.match(route) or route in ("/","/en/","/es/","/zh/","/generateurs/","/en/generators/","/es/generators/","/zh/generators/")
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
                    for game in json.loads(file.read_text()):
                        thumb = game.get("thumb") or game.get("image")
                        capture = game.get("screenshotUrl") or game.get("image")
                        sources.extend(src for src in (thumb,capture) if src)
                for src in sources:
                    v=urlsplit(urljoin(url,src))
                    if not v.path.lower().endswith((".webp",".jpg",".png",".jpeg",".gif",".avif",".svg")):
                        continue
                    v=v._replace(query="",fragment="",path=quote(unquote(v.path),safe="/-._~")).geturl()
                    if (local(v) or v.startswith("https://bleja972-github-io.pages.dev/")) and not v.endswith("/logo.svg"):
                        imgmap.setdefault(url,set()).add(v)
        seen.add(url)
        # A shallow checkout can report the clone boundary as a modification date.
        if not preview and not shallow:
            date=subprocess.check_output(["git","log","-1","--format=%cs","--",path.relative_to(ROOT).as_posix()],cwd=ROOT,text=True).strip()
            if date:
                m=entry.find(f"{{{NS}}}lastmod")
                if m is None: m=ET.SubElement(entry,f"{{{NS}}}lastmod")
                m.text=date
    if preview: return imgmap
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
        if pdf_only: continue  # PDF links are maintained on the CDN.
        subset = ET.Element(f"{{{NS}}}urlset")
        for entry in sr.findall(f"{{{NS}}}url"):
            url = entry.findtext(f"{{{NS}}}loc") or ""
            if urlsplit(url).path.lower().endswith(".pdf") == pdf_only:
                subset.append(deepcopy(entry))
        write(ET.ElementTree(subset), ROOT / filename)
    chinese = ET.Element(f"{{{NS}}}urlset")
    for entry in sr.findall(f"{{{NS}}}url"):
        url = entry.findtext(f"{{{NS}}}loc") or ""
        route = urlsplit(url).path
        if route.startswith("/zh/") and not route.lower().endswith(".pdf"):
            chinese.append(deepcopy(entry))
    chinese[:] = sorted(chinese, key=lambda e: e.findtext(f"{{{NS}}}loc") or "")
    write(ET.ElementTree(chinese), ROOT / "sitemap-zh.xml")
    print(f"{len(seen)} verified sitemap URLs; {len(ir)} image pages")
if __name__=="__main__": main()
