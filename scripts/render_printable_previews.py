"""Render genuine printable PDF previews and insert crawlable HTML images."""
from pathlib import Path
from urllib.parse import urlsplit, unquote, quote
from html import escape, unescape
import hashlib, json, re, unicodedata
import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/pdf-previews"
MANIFEST = OUT / "manifest.json"
ALT_REGISTRY = ROOT / "assets/print-library/pdf-preview-alt.json"
# Curated descriptions survive every preview regeneration.
curated_alt = json.loads(ALT_REGISTRY.read_text(encoding="utf-8"))
try:
    cache = json.loads(MANIFEST.read_text(encoding="utf-8"))
except (OSError, ValueError):
    cache = {}
labels = {
    "fr": ("Aperçu du PDF", "Page"),
    "en": ("PDF preview", "Page"),
    "es": ("Vista previa del PDF", "Página"),
    "zh": ("PDF预览", "第"),
}
article = re.compile(r'<article\b[^>]*>[\s\S]*?</article>', re.I)
anchor = re.compile(r'<a\b[^>]*\bhref\s*=\s*["\']([^"\']+)["\'][^>]*>', re.I)
old_figure = re.compile(r'<figure\b[^>]*class=["\'][^"\']*\b(?:pdf-thumbnail|pdf-preview|real-pdf-preview)\b[^"\']*["\'][^>]*>[\s\S]*?</figure>', re.I)
heading = re.compile(r'<h[234]\b[^>]*>([\s\S]*?)</h[234]>', re.I)
css = """<style id="real-pdf-previews-style">
article.resource figure.real-pdf-preview{display:block!important;position:relative;width:100%;margin:0 0 12px;aspect-ratio:3/4;max-height:340px;overflow:hidden;background:#fff;border:1px solid #536e94;border-radius:10px;box-shadow:0 3px 12px #0005}
article.resource figure.real-pdf-preview>a{display:flex;width:100%;height:100%;align-items:center;justify-content:center;text-decoration:none}
article.resource figure.real-pdf-preview img{display:block;width:100%;height:100%;object-fit:contain;max-width:100%;max-height:100%}
article.resource figure.real-pdf-preview figcaption{position:absolute;bottom:0;left:0;right:0;background:#101b2be8;color:#fff;text-align:center;padding:4px 8px;font-size:.75rem;pointer-events:none}
article.resource .download{margin-top:auto}
@media(max-width:600px){article.resource figure.real-pdf-preview{max-height:320px}}
</style>"""
done = {}
failures = set()
def resolve(href):
    parsed = urlsplit(unescape(href))
    if parsed.netloc and parsed.netloc != "bleja972.github.io":
        return None
    if not parsed.path.startswith("/") or not parsed.path.lower().endswith(".pdf"):
        return None
    p = (ROOT / unquote(parsed.path).lstrip("/")).resolve()
    if not p.is_relative_to(ROOT) or not p.is_file():
        return None
    return p

def slugify(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii","ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+","-",s).strip("-")[:105] or "document"

def preview(pdf, lang):
    rel = pdf.relative_to(ROOT).as_posix()
    key = lang + ":" + rel
    if key in done:
        return done[key]
    digest = hashlib.sha256(pdf.read_bytes()).hexdigest()
    filename = slugify(pdf.stem) + "-" + hashlib.sha256(rel.encode()).hexdigest()[:10] + ".webp"
    dest = OUT / lang / filename
    dest.parent.mkdir(parents=True, exist_ok=True)
    prev = cache.get(key, {})
    if prev.get("sha256") == digest and prev.get("version") == 1 and dest.is_file():
        info = prev
    else:
        with fitz.open(pdf) as doc:
            if len(doc) == 0:
                raise ValueError("Empty PDF")
            page_number = 0
            first = doc[0].get_text().lower()
            # Skip a cover only when it explicitly identifies itself as one.
            if len(doc) > 1 and len(first.strip()) < 220 and re.search(r"\b(?:page de garde|page de couverture|cover page|portada)\b", first):
                page_number = 1
            page = doc[page_number]
            scale = min(560 / page.rect.width, 760 / page.rect.height)
            pix = page.get_pixmap(matrix=fitz.Matrix(scale,scale), colorspace=fitz.csRGB, alpha=False)
            im = Image.frombytes("RGB", (pix.width,pix.height), pix.samples)
            im.save(dest, format="WEBP", quality=82, method=5)
            with Image.open(dest) as check:
                check.verify()
            info = {"sha256":digest,"version":1,"page":page_number+1,"width":pix.width,"height":pix.height,"src":"/"+dest.relative_to(ROOT).as_posix()}
    if "pages" not in info:
        with fitz.open(pdf) as doc:
            info["pages"] = len(doc)
    if info.get("answer_audit_version") != 1:
        evidence = []
        pattern = re.compile(r"^(?:(?:les |des )?(?:corrig[ée]s?|corrections?|solutions?|answer key|answers|solutions|respuestas|soluciones|correcci[oó]n)(?:\s*[:–—-]\s*.*|\s+(?:des exercices|de l.évaluation|livret|booklet|page|página|\d+).*)?|(?:参考答案|练习答案|答案|解答)\s*[:：]?)$", re.I)
        with fitz.open(pdf) as doc:
            for n, p in enumerate(doc):
                if n == 0:
                    continue
                lines = [line.strip() for line in p.get_text().splitlines() if line.strip()]
                for line in lines[:20]:
                    if pattern.fullmatch(re.sub(r"\s*·\s*\d+$", "", line)):
                        evidence.append(n+1)
                        break
        # The five CM1 evaluation booklets were verified as 7 exercises + 7 answer pages.
        if re.fullmatch(r"evaluations-calcul-mental-cm1-livret-[1-5](?:-en|-es|-zh)?\.pdf", pdf.name, re.I) and info["pages"] == 14:
            evidence = list(range(8,15))
        info["answer_pages"] = evidence
        info["answer_audit_version"] = 1
    cache[key] = info
    done[key] = info
    return info

# The game library reads its covers from one PDF-to-WebP map per language.
# These PDFs are linked from the game catalogues, not from static print cards.
def game_covers():
    for lang in labels:
        suffix = "" if lang == "fr" else "-" + lang
        catalogue = ROOT / "assets/catalogue-v2" / f"catalogue{suffix}.json"
        games = json.loads(catalogue.read_text(encoding="utf-8"))
        index = ROOT / "assets/print-library" / f"{lang}.json"
        raw = index.read_text(encoding="utf-8")
        covers = json.loads(raw)
        before = covers.copy()
        for slug in ("chantier-leonard-cm1", "chantier-leonard-cm2", "laboratoire-leonard-cm1", "laboratoire-leonard-ce2", "palais-leonard-cm2", "palais-leonard-cm1", "palais-leonard-ce2", "laboratoire-leonard-cm2"):
            game = next((g for g in games if g.get("slug") == slug), None)
            if game is None:
                continue
            url = game["pdfUrl"]
            pdf = resolve(url)
            if pdf is None:
                raise FileNotFoundError(f"{lang} / {slug}: {url}")
            info = preview(pdf, lang)
            covers[unquote(urlsplit(url).path)] = info["src"] + "?v=" + info["sha256"][:12]
        if covers != before:
            compact = (",", ":") if '": "' not in raw else (", ", ": ")
            index.write_text(json.dumps(covers, ensure_ascii=False, separators=compact)
                             + ("\n" if raw.endswith("\n") else ""), encoding="utf-8")

game_covers()

pages = sorted((ROOT/"ressources-a-imprimer").rglob("index.html"))
pages += sorted(p for lang in ("en","es","zh") for p in (ROOT/lang/"printables").rglob("index.html"))
cards = 0
changed = 0
for path in pages:
    lang = path.relative_to(ROOT).parts[0]
    if lang not in labels:
        lang = "fr"
    caption, pg = labels[lang]
    original = path.read_text(encoding="utf-8")
    page_cards = [0]
    def replace(m):
        card = m.group()
        if not re.search(r'<article\b[^>]*class=["\'][^"\']*\bresource\b',card,re.I):
            return card
        pdf, href = None, None
        for a in anchor.finditer(card):
            candidate = resolve(a.group(1))
            if candidate:
                pdf, href = candidate, a.group(1)
                break
        if pdf is None:
            return card
        try:
            info = preview(pdf,lang)
        except Exception as exc:
            failures.add(str(pdf.relative_to(ROOT)) + ": " + str(exc))
            return card
        match = heading.search(card)
        title = unescape(re.sub(r"<[^>]*>","",match.group(1))).strip() if match else pdf.stem
        previous_alt = None
        existing = old_figure.search(card)
        if existing:
            img = re.search(r'<img\b[^>]*>', existing.group(), re.I)
            if img:
                old_src = re.search(r'\bsrc\s*=\s*(["\'])(.*?)\1', img.group(), re.I)
                old_alt = re.search(r'\balt\s*=\s*(["\'])(.*?)\1', img.group(), re.I)
                if old_src and old_alt and urlsplit(unescape(old_src.group(2))).path == info["src"]:
                    candidate = unescape(old_alt.group(2)).strip()
                    if candidate and not candidate.startswith(caption + " — "):
                        previous_alt = candidate
        alt = escape(curated_alt.get(info["src"]) or previous_alt or (caption + " — " + title), quote=True)
        page_label = (pg+str(info["page"])+"页") if lang == "zh" else (pg+" "+str(info["page"]))
        figure = (f'<figure class="real-pdf-preview"><a href="{escape(unescape(href),quote=True)}" target="_blank" rel="noopener">'
                  f'<img src="{info["src"]}" alt="{alt}" width="{info["width"]}" height="{info["height"]}" loading="lazy" decoding="async"></a>'
                  f'<figcaption>{escape(caption)} · {escape(page_label)}</figcaption></figure>')
        count_text = (str(info["pages"])+"页") if lang == "zh" else (str(info["pages"]) + (" página" if info["pages"] == 1 else " páginas") if lang == "es" else str(info["pages"]) + (" page" if info["pages"] == 1 else " pages"))
        zoom_label = {"fr":"Agrandir l’aperçu","en":"Enlarge preview","es":"Ampliar vista previa","zh":"放大预览"}[lang]
        meta = f'<div class="pdf-verified-meta"><span>{escape(count_text)}</span><button type="button" class="pdf-zoom" aria-label="{escape(zoom_label,quote=True)}">{escape(zoom_label)}</button></div>'
        if info.get("answer_pages"):
            answer_label = {"fr":"Corrigé inclus","en":"Answer key included","es":"Soluciones incluidas","zh":"附答案"}[lang]
            meta = meta.replace("</span>", '</span><span class="pdf-answer-confirmed">'+answer_label+'</span>', 1)
        card = re.sub(r' data-answer-key="[^"]*"', "", card, count=1)
        card = re.sub(r'<article\b', '<article data-answer-key="'+("confirmed" if info.get("answer_pages") else "unverified")+'"', card, count=1)
        card = re.sub(r'<div class="pdf-verified-meta">[\s\S]*?</div>', "", card)
        card = old_figure.sub("", card)
        card = re.sub(r'(<article\b[^>]*>)',lambda m:m.group(1)+figure+meta,card,count=1,flags=re.I)
        page_cards[0] += 1
        return card
    updated = article.sub(replace,original)
    if page_cards[0] and 'id="real-pdf-previews-style"' not in updated:
        updated = updated.replace("</head>",css+"\n</head>",1)
    if page_cards[0] and 'id="pdf-preview-enhancements"' not in updated:
        updated = updated.replace("</head>", '<link id="pdf-preview-enhancements" rel="stylesheet" href="/assets/print-library/preview-enhancements.css"><script defer src="/assets/print-library/preview-enhancements.js"></script>\n</head>', 1)
    if updated != original:
        path.write_text(updated,encoding="utf-8")
        changed += 1
    cards += page_cards[0]
    print(f"{path.relative_to(ROOT)}: {page_cards[0]} cards")
OUT.mkdir(parents=True,exist_ok=True)
MANIFEST.write_text(json.dumps(cache,ensure_ascii=False,indent=2,sort_keys=True)+"\n",encoding="utf-8")
print(f"{len(done)} previews; {cards} cards; {changed} pages changed")
if failures:
    print("Rendering failures:\n" + "\n".join(sorted(failures)))
if not done and not any("https://bleja972-github-io.pages.dev/" in page.read_text(encoding="utf-8") for page in pages):
    raise SystemExit("No PDF previews generated")
