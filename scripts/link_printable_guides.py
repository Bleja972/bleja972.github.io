"""Add reciprocal links from printable cards to teaching guides and back, only for exact PDF matches."""
from pathlib import Path
from html.parser import HTMLParser
from html import escape, unescape
from urllib.parse import urlsplit, unquote, urljoin
from collections import defaultdict
import re
ROOT=Path(__file__).resolve().parents[1]
BASE="https://bleja972.github.io"
LABELS={"fr":("Fiche pédagogique","Fiches PDF à imprimer"),"en":("Teaching guide","Printable PDF worksheets"),"es":("Ficha pedagógica","Fichas PDF para imprimir"),"zh":("教学指南","可打印PDF练习")}
def url(p):
    return "/"+p.relative_to(ROOT).as_posix().removesuffix("index.html")
def local(href,base):
    u=urlsplit(urljoin(BASE+base,unescape(href)))
    if u.netloc!="bleja972.github.io": return None
    p=ROOT/unquote(u.path).lstrip("/")
    if not p.resolve().is_relative_to(ROOT): return None
    return p
class Links(HTMLParser):
    def __init__(self):
        super().__init__();self.hrefs=[]
    def handle_starttag(self,tag,attrs):
        if tag=="a":
            h=dict(attrs).get("href")
            if h:self.hrefs.append(h)
def hrefs(s):
    p=Links();p.feed(s);return p.hrefs
def pdfs(s,base):
    return {p for h in hrefs(s) if (p:=local(h,base)) and p.suffix.lower()==".pdf" and p.is_file()}
card_re=re.compile(r'<article\b[^>]*>[\s\S]*?</article>',re.I)
for lang,(guide_label,library_label) in LABELS.items():
    library=ROOT/("ressources-a-imprimer" if lang=="fr" else lang+"/printables")
    guides=ROOT/("fiches" if lang=="fr" else lang+"/fiches")
    index=defaultdict(set)
    guide_text={}
    for p in guides.rglob("index.html"):
        s=p.read_text(encoding="utf-8")
        guide_text[p]=s
        for pdf in pdfs(s,url(p)):index[pdf].add(p)
    backlinks=defaultdict(set)
    count=0
    for p in library.rglob("index.html"):
        s=p.read_text(encoding="utf-8")
        def update(m):
            global count
            c=m.group()
            if not re.search(r'class=["\'][^"\']*\bresource\b',c):return c
            pp=pdfs(c,url(p))
            if not pp:return c
            existing=set()
            for h in hrefs(c):
                target=local(h,url(p))
                if not target:continue
                if target.is_dir():target=target/"index.html"
                if target in guide_text:existing.add(target)
            candidates=set().union(*(index[x] for x in pp))
            # Never guess among multiple guides; explicit existing links take precedence.
            selected=existing or (candidates if len(candidates)==1 else set())
            for g in selected:backlinks[g].add(p)
            if existing or len(selected)!=1:return c
            g=next(iter(selected))
            count+=1
            return c.replace("</article>",f'<p class="print-library-guide"><a href="{escape(url(g),quote=True)}">{guide_label}</a></p></article>',1)
        new=card_re.sub(update,s)
        if new!=s:p.write_text(new,encoding="utf-8")
    n=0
    for g,targets in backlinks.items():
        s=guide_text[g]
        # Prefer specific domain/skill pages; one link per level, maximum three.
        bylevel={}
        for p in sorted(targets,key=lambda p:(-len(p.relative_to(library).parts),str(p))):
            parts=p.relative_to(library).parts
            key=parts[0] if len(parts)>1 else ""
            bylevel.setdefault(key,p)
        chosen=list(bylevel.values())[:3]
        links="".join(f'<li><a href="{escape(url(p),quote=True)}">{library_label}'+(f' — {p.relative_to(library).parts[0].upper()}' if len(p.relative_to(library).parts)>1 else "")+'</a></li>' for p in chosen)
        block=f'<section id="print-library-related" aria-label="{library_label}"><h2>{library_label}</h2><ul>{links}</ul></section>'
        old=re.compile(r'<section id="print-library-related"[^>]*>[\s\S]*?</section>')
        if old.search(s):new=old.sub(lambda _:block,s,count=1)
        elif "</main>" in s:new=s.replace("</main>",block+"</main>",1)
        else:continue
        if new!=s:g.write_text(new,encoding="utf-8");n+=1
    print(lang,"new guide links",count,"guide pages updated",n)
