import fitz, re, json
from pathlib import Path
src=Path("pdf/mission-tables-multiplication-ce1-exercices.pdf")
target=Path("pdf/mission-tables-multiplication-ce1-exercices-en.pdf")
out=Path("multiplication-english-preview");out.mkdir(exist_ok=True)
fr=fitz.open(src);en=fitz.open(target)
assert len(fr)==15 and len(en)==13
def operations(p):
    return re.findall(r"(\d+)\s*[x×]\s*(\d+)\s*=",p.get_text(sort=True))
for i in range(13):
    assert operations(fr[i])==operations(en[i]),f"Operations differ on page {i+1}"
def replace(p, old, new):
    # Text-only redaction: retain all original graphics.
    hits=p.search_for(old)
    assert len(hits)==1,(p.number,old,len(hits))
    r=hits[0]
    spans=[s for b in p.get_text("dict")["blocks"] for l in b.get("lines",[]) for s in l["spans"] if fitz.Rect(s["bbox"]).intersects(r)]
    assert spans,old
    s=spans[0]
    font="hebo" if "bold" in s["font"].lower() else "helv"
    size=s["size"]
    color=tuple(((s["color"]>>shift)&255)/255 for shift in (16,8,0))
    p.add_redact_annot(r,fill=False,cross_out=False)
    p.apply_redactions(images=0,graphics=0,text=0)
    width=fitz.get_text_length(new,fontname=font,fontsize=size)
    size=min(size,size*r.width/max(width,0.01))
    p.insert_text((r.x0,s["origin"][1]),new,fontname=font,fontsize=size,color=color)
for i,p in enumerate(en):
    replace(p,f"Page {i+1} / 13",f"Page {i+1} / 15")
en.insert_pdf(fr,from_page=13,to_page=14)
for i in (13,14):
    p=en[i]
    fr[i].get_pixmap().save(out/f"fr-{i+1}.png")
    for a,b in [
        ("CE1  / CALCUL MENTAL","GRADE 2 / MENTAL MATH"),
        ("Mission Multiplications","Multiplication Mission"),
        ("Je calcule sans les boules","Mixed times tables - Mental math"),
        ("Calcule les produits des tables mélangées.","Calculate the products from mixed times tables."),
        ("Prénom","Name"),
        ("Tables de 2, 3, 4, 5 et 10","Times tables: 2, 3, 4, 5 and 10")
    ]: replace(p,a,b)
    p.get_pixmap().save(out/f"en-{i+1}.png")
for i in range(15):
    assert operations(fr[i])==operations(en[i]),f"Final operation mismatch on page {i+1}"
    assert f"Page {i+1} / 15" in en[i].get_text(),f"Missing page footer {i+1}"
en[0].get_pixmap().save(out/"en-01.png")
en[12].get_pixmap().save(out/"en-13.png")
en.save(out/target.name,garbage=4,deflate=True)
(out/"report.json").write_text(json.dumps({"pages":15,"all_operations_match":True,"mixed_pages":[operations(en[i]) for i in (13,14)]},indent=2))
print("15 pages; all multiplication expressions match French source. Visual review required.")
