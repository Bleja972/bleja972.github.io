import csv, collections, re, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit, unquote, urljoin
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
NS="{http://www.sitemaps.org/schemas/sitemap/0.9}"
class Audit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.desc=[]; self.robots=[]; self.canonical=[]; self.h1=0; self.in_title=False; self.title=""; self.lang=""
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="html": self.lang=a.get("lang","")
        if tag=="meta":
            n=(a.get("name") or "").lower()
            if n=="description": self.desc.append((a.get("content") or "").strip())
            if n in ("robots","bingbot"): self.robots.append(a.get("content") or "")
        if tag=="link" and "canonical" in (a.get("rel") or "").lower().split(): self.canonical.append(a.get("href") or "")
        if tag=="h1": self.h1+=1
        if tag=="title": self.in_title=True
    def handle_endtag(self,tag):
        if tag=="title": self.in_title=False
    def handle_data(self,data):
        if self.in_title: self.title+=data
def main():
    rows=[]; descriptions=collections.defaultdict(list)
    for loc in ET.parse(ROOT/"sitemap.xml").getroot().findall(NS+"url/"+NS+"loc"):
        u=loc.text.strip(); p=urlsplit(u); rel=unquote(p.path).lstrip("/")
        lang=rel.split("/")[0] if rel.split("/")[0] in ("en","es","zh") else "fr"
        row={"url":u,"lang":lang,"title":"","description":"","length":0,"h1":"","canonical":"","robots":"","issues":""}
        issues=[]
        if p.netloc!="bleja972.github.io": issues.append("external_url")
        else:
            file=ROOT/(rel+"index.html" if not rel or p.path.endswith("/") else rel)
            if not file.resolve().is_relative_to(ROOT) or not file.is_file(): issues.append("missing_file")
            elif file.suffix.lower()==".html":
                a=Audit();a.feed(file.read_text(encoding="utf-8",errors="replace"))
                d=a.desc[0] if a.desc else ""; n=len(d)
                row.update(title=a.title.strip(),description=d,length=n,h1=a.h1,canonical=" | ".join(a.canonical),robots=" | ".join(a.robots))
                if not d: issues.append("missing_description")
                elif n < (60 if lang=="zh" else 120): issues.append("short_description")
                elif n > (120 if lang=="zh" else 170): issues.append("long_description")
                if len(a.desc)>1: issues.append("multiple_description_tags")
                if d: descriptions[(lang," ".join(d.casefold().split()))].append(row)
                if a.h1!=1: issues.append("h1_count")
                if any(re.search(r"\bnoindex\b",x,re.I) for x in a.robots): issues.append("noindex_in_sitemap")
                if a.canonical and urljoin(u,a.canonical[0])!=u: issues.append("canonical_mismatch")
                if not a.canonical: issues.append("missing_canonical")
        row["issues"]=";".join(issues); rows.append(row)
    for matches in descriptions.values():
        if len(matches)>1:
            for r in matches: r["issues"]=(r["issues"]+";duplicate_description").strip(";")
    out=ROOT/"seo-audit.csv"
    with out.open("w",encoding="utf-8-sig",newline="") as stream:
        writer=csv.DictWriter(stream,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
    counts=collections.Counter()
    for r in rows:
        counts.update((r["lang"],issue) for issue in r["issues"].split(";") if issue)
    lines=["# Audit SEO",f"URL analysées : {len(rows)}","", "| Langue | Signalement | Nombre |","|---|---|---:|"]
    lines += [f"| {l} | {i} | {n} |" for (l,i),n in sorted(counts.items())]
    summary="\n".join(lines)+"\n"
    print(summary)
    import os
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write(summary)
if __name__=="__main__":main()
