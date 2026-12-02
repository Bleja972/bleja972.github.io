import fitz, re, json
from pathlib import Path
from collections import Counter
import unicodedata
src=Path("pdf/Les_poissons_des_nombres_CE1_exercices_et_corrige_sans_fond.pdf")
out=Path("fish-english-preview")
out.mkdir(exist_ok=True)
doc=fitz.open(src)
assert len(doc)==9, "French source has changed"
mapping={
"CORRIGÉ - DÉFIS DU RÉCIF":"ANSWER KEY - REEF CHALLENGES",
"CORRIGÉ - LES POISSONS DES NOMBRES":"ANSWER KEY - NUMBER FISH",
"LES POISSONS DES NOMBRES":"NUMBER FISH",
"Calcul mental CE1 - Une opération à la fois":"Year 3 mental maths - One calculation at a time",
"Défi du récif - Je passe d’un poisson à l’autre":"Reef challenge - From one fish to the next",
"Défi du récif - Je passe d'un poisson à l'autre":"Reef challenge - From one fish to the next",
"Défi du récif - Réponses":"Reef challenge - Answers",
"À conserver pour la vérification.":"Keep for checking answers.",
"Prénom":"First name",
"Je calcule":"Calculate",
"Écris le résultat dans chaque case.":"Write the answer in each box.",
"Mon défi : je vérifie chaque résultat avant de passer au suivant.":"My challenge: check each answer before moving on.",
"Consigne : pars du premier nombre et applique les opérations dans l’ordre.":"Start with the first number and apply the operations in order.",
"Consigne : pars du premier nombre et applique les opérations dans l'ordre.":"Start with the first number and apply the operations in order.",
"Écris le nombre obtenu sous chaque poisson.":"Write the resulting number under each fish.",
"Vérifie chaque étape en utilisant l’opération indiquée au-dessus du poisson.":"Check each step using the operation above the fish.",
"Vérifie chaque étape en utilisant l'opération indiquée au-dessus du poisson.":"Check each step using the operation above the fish.",
"Réponses à utiliser pour corriger les trois pages précédentes.":"Use these answers to check the previous three pages.",
"Réponses dans l’ordre, du premier au sixième poisson.":"Answers in order, from the first to the sixth fish.",
"Réponses dans l'ordre, du premier au sixième poisson.":"Answers in order, from the first to the sixth fish.",
"Chaînes supplémentaires - Pages 4 à 7":"Extra chains - Pages 4 to 7",
"Astuce : +10 change les dizaines ; +100 change les centaines.":"Tip: +10 changes the tens; +100 changes the hundreds.",
"Astuce : +1 ou −1 change les unités ; +10 change les dizaines.":"Tip: +1 or −1 changes the ones; +10 changes the tens.",
"CHAÎNE":"CHAIN",
"Chaîne":"Chain",
"CORRIGÉ":"ANSWER KEY"
}
def translate(s):
    t=unicodedata.normalize("NFC",s)
    for k,v in sorted(mapping.items(),key=lambda x:-len(x[0])):
        t=t.replace(k,v)
    return t
def spans(p):
    for block in p.get_text("dict")["blocks"]:
        for line in block.get("lines",[]):
            for s in line["spans"]:
                yield s
report=[]
for idx,p in enumerate(doc):
    before=p.get_text()
    p.get_pixmap(matrix=fitz.Matrix(1,1),alpha=False).save(out/f"fr-{idx+1:02}.png")
    changes=[]
    for s in spans(p):
        t=translate(s["text"])
        if t==s["text"]: continue
        r=fitz.Rect(s["bbox"])
        # Avoid erasing graphical elements; retain only a narrow text rectangle.
        key=(t,round(s["origin"][0],1),round(s["origin"][1],1))
        if any(c["key"]==key for c in changes): continue
        changes.append(dict(key=key,old=s["text"],new=t,rect=r,origin=s["origin"],size=s["size"],font=s["font"],color=s["color"]))
        p.add_redact_annot(r,fill=False,cross_out=False)
    if changes:
        p.apply_redactions(images=0,graphics=0,text=0)
        for c in changes:
            r=c["rect"]
            # Use original baseline and a standard embedded substitute; shrink only to fit the original text width.
            font="hebo" if "bold" in c["font"].lower() else "helv"
            t=c["new"].replace("−","-").replace("’","'")
            size=c["size"]
            width=fitz.get_text_length(t,fontname=font,fontsize=size)
            size=min(size,size*(r.width/max(width,0.01)))
            rgb=tuple(((c["color"]>>shift)&255)/255 for shift in (16,8,0))
            p.insert_text(fitz.Point(c["origin"]),t,fontname=font,fontsize=size,color=rgb,overlay=True)
    after=p.get_text()
    p.get_pixmap(matrix=fitz.Matrix(1,1),alpha=False).save(out/f"en-{idx+1:02}.png")
    report.append(dict(page=idx+1,changes=[{k:v for k,v in c.items() if k in ("old","new")} for c in changes],same_digits=Counter(re.findall(r"\d+",before))==Counter(re.findall(r"\d+",after)),remaining_french=[s["text"] for s in spans(p) if re.search(r"(?i)\b(?:poissons?|récif|corrigé|prénom|écris|consigne|réponses|chaîne|calcul mental|astuce|vérifie|défi|conserver)\b",s["text"])]))
doc.save(out/"fish-number-challenge-add-subtract-ce1-en.pdf",garbage=4,deflate=True)
(out/"translation-review.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
for r in report: print(f"Page {r['page']}: {len(r['changes'])} translations; digits unchanged={r['same_digits']}; remaining French={len(r['remaining_french'])}")
print("Draft only: inspect all nine page pairs and report before publishing.")
