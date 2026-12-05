"""Connect genuinely corresponding printable topic pages across languages."""
from pathlib import Path
import re
from html import escape
ROOT=Path(__file__).resolve().parents[1]
BASE="https://bleja972.github.io/"
LANGS={"en":"English","es":"Español","zh":"中文","fr":"Français"}
def route(lang,level,topic):
    if lang=="fr":
        return f"ressources-a-imprimer/{level}/{topic}/"
    return f"{lang}/printables/{level}/{topic}/"
groups=[]
for level in ("cp","ce1","ce2","cm1"):
    for topic in ("number-sense","mental-arithmetic","written-calculation","multiplication-division","coding","cut-out-materials","word-problems"):
        group={lang:route(lang,level,topic) for lang in ("en","es","zh") if (ROOT/route(lang,level,topic)/"index.html").is_file()}
        # French classifications differ: multiplication belongs to mental arithmetic,
        # fractions are separate, and cut-out materials span multiple subjects.
        # Do not label those broader/narrower pages as direct translations.
        if level=="ce1" and topic=="coding":
            fr=route("fr",level,"codage")
            if (ROOT/fr/"index.html").is_file():group["fr"]=fr
        if len(group)>=2:groups.append(group)
count=0
for group in groups:
    tags="".join(f'<link rel="alternate" hreflang="{("zh-CN" if l=="zh" else l)}" href="{BASE+u}">' for l,u in group.items())
    tags+=f'<link rel="alternate" hreflang="x-default" href="{BASE+group.get("fr",group["en"])}">'
    for lang,uri in group.items():
        p=ROOT/uri/"index.html"
        s=p.read_text(encoding="utf-8")
        new=re.sub(r'<link\b(?=[^>]*\brel=["\x27]alternate["\x27])(?=[^>]*\bhreflang=)[^>]*>\s*',"",s,flags=re.I)
        new=new.replace("</head>",tags+"\n</head>",1)
        links=" ".join(f'<a href="/{escape(u,quote=True)}" lang="{("zh-CN" if l=="zh" else l)}"'+(' aria-current="page"' if l==lang else '')+f'>{LANGS[l]}</a>' for l,u in group.items())
        aria={"fr":"Langues disponibles","en":"Available languages","es":"Idiomas disponibles","zh":"可用语言"}[lang]
        nav=f'<nav id="print-topic-languages" aria-label="{aria}" style="display:flex;flex-wrap:wrap;gap:12px;margin:12px 0">{links}</nav>'
        new=re.sub(r'<nav id="print-topic-languages"[^>]*>[\s\S]*?</nav>',"",new)
        new=new.replace("</h1>","</h1>"+nav,1)
        if new!=s:p.write_text(new,encoding="utf-8");count+=1
print(f"{len(groups)} corresponding topic groups; {count} pages updated")
