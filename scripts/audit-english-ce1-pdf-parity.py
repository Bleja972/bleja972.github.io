import fitz, json, re, csv
from pathlib import Path
from collections import Counter
import unicodedata
PAIRS = [["labo","pdf/labo-des-calculs-exercices.pdf","pdf/labo-des-calculs-exercices-en.pdf"],["halves","vallee-des-moities-exercices-4-pages.pdf","pdf/vallee-des-moities-exercices-4-pages-en.pdf"],["doubles","temple-des-doubles-exercices.pdf","pdf/temple-des-doubles-exercices-en.pdf"],["island","ile-mysterieuse-soustractions-exercices.pdf","pdf/ile-mysterieuse-soustractions-exercices-en.pdf"],["near-doubles","voyage-centre-terre-presque-doubles-exercices.pdf","pdf/voyage-centre-terre-presque-doubles-exercices-en.pdf"],["mars","mission-mars-additions-exercices.pdf","pdf/mission-mars-additions-exercices-en.pdf"],["chronomaths","Chronomaths_CE1_20_series_A5_double_A4.pdf","Chronomaths_20_series_A5_double_A4_en.pdf"],["term-1","pdf/Calcul_mental_CE1_Periode_1_une_competence_par_page.pdf","pdf/calcul-mental-ce1-periode-1-en.pdf"],["term-2","pdf/Calcul_mental_CE1_Periode_2_fond_blanc.pdf","pdf/calcul-mental-ce1-periode-2-en.pdf"],["multiply","pdf/mission-tables-multiplication-ce1-exercices.pdf","pdf/mission-tables-multiplication-ce1-exercices-en.pdf"],["add-9","pdf/ajouter-9-19-29-exercices.pdf","pdf/adding-9-19-29-worksheets-en.pdf"],["subtract-9","pdf/mission-enlever-9-19-29-exercices.pdf","pdf/mission-enlever-9-19-29-exercices-en.pdf"],["fish","pdf/Les_poissons_des_nombres_CE1_exercices_et_corrige_sans_fond.pdf","pdf/fish-number-challenge-add-subtract-ce1-en.pdf"],["bonds-10","pdf/complements-a-10-ce1-exercices.pdf","pdf/complements-a-10-ce1-exercices-en.pdf"],["subtract-100","pdf/mission-soustraire-a-100-exercices-corrige.pdf","pdf/mission-soustraire-a-100-exercices-en.pdf"]]
out=Path("pdf-parity-report")
out.mkdir(exist_ok=True)
def inspect(path):
    with fitz.open(path) as doc:
        pages=[]
        for p in doc:
            t=unicodedata.normalize("NFKC",p.get_text(sort=True))
            # Compare digit sequences, not translated wording. Page labels and numbering may affect results.
            nums=re.findall(r"\d+",t)
            pages.append(dict(size=[round(p.rect.width,1),round(p.rect.height,1)],numbers=nums,images=len(p.get_image_info()),vectors=len(p.get_drawings()),text=t))
        return pages
rows=[]
for name,fr,en in PAIRS:
    row=dict(resource=name,fr=fr,en=en)
    try:
        a,b=inspect(fr),inspect(en)
        row.update(fr_pages=len(a),en_pages=len(b),same_page_count=len(a)==len(b),same_numbers_by_page=[p["numbers"]==q["numbers"] for p,q in zip(a,b)],same_number_multiset_by_page=[Counter(p["numbers"])==Counter(q["numbers"]) for p,q in zip(a,b)],same_size_by_page=[p["size"]==q["size"] for p,q in zip(a,b)],fr_images=[p["images"] for p in a],en_images=[p["images"] for p in b],fr_vectors=[p["vectors"] for p in a],en_vectors=[p["vectors"] for p in b])
        row["status"]="manual review" if len(a)==len(b) and all(row["same_numbers_by_page"]) else "differences detected"
        (out/(name+"-fr.txt")).write_text("\n\n".join(f"PAGE {i+1}\n"+p["text"] for i,p in enumerate(a)),encoding="utf-8")
        (out/(name+"-en.txt")).write_text("\n\n".join(f"PAGE {i+1}\n"+p["text"] for i,p in enumerate(b)),encoding="utf-8")
    except Exception as e:
        row.update(status="error",error=str(e))
    rows.append(row)
(out/"report.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding="utf-8")
with (out/"report.csv").open("w",encoding="utf-8-sig",newline="") as f:
    fields=["resource","fr","en","fr_pages","en_pages","status","same_numbers_by_page","same_number_multiset_by_page","same_size_by_page","fr_images","en_images","error"]
    w=csv.DictWriter(f,fieldnames=fields,extrasaction="ignore",delimiter=";");w.writeheader();w.writerows(rows)
print("| PDF | FR pages | EN pages | Status |")
print("| --- | ---: | ---: | --- |")
for r in rows: print(f"| {r['resource']} | {r.get('fr_pages','?')} | {r.get('en_pages','?')} | {r['status']} |")
print("\nNumeric comparisons are indicators only; visual and pedagogical inspection is still required.")
