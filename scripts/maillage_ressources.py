#!/usr/bin/env python3
"""Connect teaching sheets, worksheet generators and printable collections.
Only published, same-language, indexable HTML destinations are linked.
Match exact catalogue skills and, for printable cards, existing fiche links
or a unique identical on-site PDF. Managed blocks are replaceable and bounded.
"""
import argparse
from collections import Counter, defaultdict
from dataclasses import dataclass
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit, unquote

import maillage_interne as m

GEN_ROOT = {"fr": "/generateurs/", **{l: "/" + l + "/generators/" for l in ("en", "es", "zh")}}
LIB_ROOT = {"fr": "/ressources-a-imprimer/", **{l: "/" + l + "/printables/" for l in ("en", "es", "zh")}}
START, END = "<!-- maillage-ressources:start -->", "<!-- maillage-ressources:end -->"
CARD_START, CARD_END = "<!-- maillage-pdf:start -->", "<!-- maillage-pdf:end -->"
WORDS = {
    "fr": ("Pour s'entraîner sur papier ou en ligne", "Générateur de fiches", "Jeu et fiche pédagogique", "Ressources PDF à imprimer", "Fiche pédagogique"),
    "en": ("Practise on paper or online", "Worksheet generator", "Game and teaching guide", "Printable PDF resources", "Teaching guide"),
    "es": ("Practica en papel o en línea", "Generador de fichas", "Juego y ficha didáctica", "Recursos PDF para imprimir", "Ficha didáctica"),
    "zh": ("纸笔练习与在线游戏", "练习单生成器", "游戏与教学指南", "可打印PDF资源", "教学指南"),
}
# Strict matches on explicit catalogue skill keys, grouped by teaching domain.
# Generic mental or numeration labels are deliberately not matched.
RULES = {
    "mental": {
        "complements": ("complements",),
        "chronometre": ("chronomaths",), "chronomaths-enchantes": ("chronomaths",),
        "tables": ("multiplications-divisions",), "tables-1-10": ("multiplications-divisions",),
        "tables-2-3-4-5-10": ("multiplications-divisions",),
        "tables-multiplications-divisions": ("multiplications-divisions",),
        "times-tables-and-division": ("multiplications-divisions",),
        "division-groupement-partage": ("multiplications-divisions",),
        "divisions-2-3-4-5-10": ("multiplications-divisions",),
    },
    "numeration": {
        "droites": ("droites-graduees",), "droite": ("droites-graduees",),
        "droite-graduee": ("droites-graduees",), "droite-numerique": ("droites-graduees",),
        "pairs-impairs": ("pairs-impairs",), "parite": ("pairs-impairs",),
        "encadrer-nombres": ("encadrement-nombres",),
        "composer-decomposer": ("cartes-montessori", "materiel-numeration"),
        "composer": ("cartes-montessori", "materiel-numeration"),
        "representations": ("materiel-numeration",), "fractions": ("fractions",),
        "decimaux": ("fractions-decimales",), "proportionnalite": ("proportionnalite",),
    },
    "geometrie": {
        "symetrie": ("symetrie",), "reconnaitre-solides": ("solides",),
        "reconnaitre-figures": ("figures-planes-lignes",),
    },
    "mesures": {
        "masses": ("balances",), "contenances": ("contenances",),
        "longueurs": ("mesures-longueurs",), "aires": ("aires-perimetres",),
        "perimetres": ("aires-perimetres",), "durees": ("calculs-durees",),
        "monnaie": ("monnaie",),
    },
    "grammaire": {
        "accord-groupe-nominal": ("accords",),
        "groupe-sujet": ("sujet-verbe",),
        "phrase-interrogative": ("types-phrases",),
        "la-phrase": ("types-phrases",),
    },
    "vocabulaire": {
        "ordre-alphabetique": ("ordre-alphabetique",),
        "mission-familles-de-mots": ("familles-mots",),
    },
}
# These catalogue domains describe the same activity as the generator.
DOMAIN = {"pose": ("calculs-poses-seyes",), "codage": ("codage-deplacements",),
          "conjugaison": ("conjugaison",)}
# Some advanced topics are classified as mental arithmetic or word problems.
for group in ("mental", "problemes"):
    RULES.setdefault(group, {}).update({"fractions": ("fractions",),
        "decimaux": ("fractions-decimales",), "proportionnalite": ("proportionnalite",)})

def remove_blocks(source, start, end):
    if source.count(start) != source.count(end):
        raise ValueError("Unbalanced resource link markers")
    clean = re.sub(re.escape(start) + r".*?" + re.escape(end), "", source, flags=re.S)
    if start in clean or end in clean:
        raise ValueError("Invalid resource link markers")
    return clean

class Scan(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.links, self.cards, self.stack = set(), [], []
        self.offsets = [0] + [x.end() for x in re.finditer("\n", source)]
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "article":
            levels = tuple(l for l in m.LEVELS if l in (a.get("data-levels") or "").split())
            card = {"levels": levels, "resource": "resource" in (a.get("class") or "").split(),
                    "links": set(), "end": None}
            self.stack.append(card)
        if tag == "a" and a.get("href") and "nofollow" not in (a.get("rel") or "").lower().split():
            self.links.add(a["href"])
            if self.stack:
                self.stack[-1]["links"].add(a["href"])

    def handle_endtag(self, tag):
        if tag == "article" and self.stack:
            card = self.stack.pop()
            line, col = self.getpos()
            card["end"] = self.offsets[line - 1] + col
            self.cards.append(card)

def pdf(root, href, address):
    try:
        u = urlsplit(urljoin(m.BASE + address, href))
    except ValueError:
        return None
    if u.scheme != "https" or u.netloc.lower() not in ("bleja972.github.io","bleja972-github-io.pages.dev"):
        return None
    p = (root / unquote(u.path).lstrip("/")).resolve()
    return p if p.is_relative_to(root.resolve()) and p.suffix.lower() == ".pdf" and (p.is_file() or u.netloc.lower()=="bleja972-github-io.pages.dev") else None

@dataclass
class Resource:
    address: str
    file: Path
    raw: str
    clean: str
    page: m.Page
    title: str
    levels: tuple = ()

def load_resource(root, address, lang, levels=()):
    f = m.file_at(root, address)
    if not f:
        return None
    raw = f.read_bytes().decode("utf-8")
    clean = remove_blocks(remove_blocks(raw, START, END), CARD_START, CARD_END)
    page = m.Page(clean, address)
    if not page.indexable(lang) or page.nofollow or page.insertion() is None or not page.heading():
        return None
    return Resource(address, f, raw, clean, page, page.heading(), levels)

def generators(root, lang):
    prefix = GEN_ROOT[lang]
    f = m.file_at(root, prefix)
    if not f:
        return {}
    found = defaultdict(set)
    # Translated catalogues currently omit data-levels. Reuse the explicit
    # level metadata of the canonical French catalogue only for the identical
    # generator slug, and only if the translated page is actually listed.
    fr_levels = {}
    if lang != "fr":
        fr_levels = {a.removeprefix(GEN_ROOT["fr"]): g.levels
                     for a, g in generators(root, "fr").items()}
    for card in Scan(f.read_bytes().decode("utf-8")).cards:
        for href in card["links"]:
            address = m.route(href, prefix)
            if address and re.fullmatch(re.escape(prefix) + r"[^/]+/", address):
                levels = card["levels"] or fr_levels.get(address.removeprefix(prefix), ())
                if levels:
                    found[address].update(levels)
    result = {}
    for address, levels in sorted(found.items()):
        g = load_resource(root, address, lang, tuple(l for l in m.LEVELS if l in levels))
        if g:
            result[address] = g
    return result

def matching_generators(game, gen, lang):
    if lang != "fr" and game.subject != "math":
        return []
    slugs = set(DOMAIN.get(game.group, ()))
    for skill in game.skills:
        slugs.update(RULES.get(game.group, {}).get(skill, ()))
    # Bar-model problems: the skill grouping alone is not sufficient.
    if game.group == "problemes" and re.search(r"modèles? en barres|bar models?|modelos? de barras|条形图",
            game.title + " " + game.skill_label, re.I):
        slugs.add("problemes-barres")
    return [gen[address] for slug in sorted(slugs)
            if (address := GEN_ROOT[lang] + slug + "/") in gen and
            set(game.levels) & set(gen[address].levels)][:2]

def printables(root, lang):
    result = {}
    directory = root / LIB_ROOT[lang].strip("/")
    for file in sorted(directory.rglob("index.html")):
        relative = file.parent.relative_to(directory)
        if len(relative.parts) not in (1, 2) or relative.parts[0].upper() not in m.LEVELS:
            continue
        address = "/" + file.parent.relative_to(root).as_posix() + "/"
        page = load_resource(root, address, lang, (relative.parts[0].upper(),))
        if page:
            result[address] = page
    return result

def managed_section(items, lang):
    if not items:
        return ""
    rows = []
    for address, label, badge in items:
        rows.append('<li style="margin:0;min-width:0"><a style="box-sizing:border-box;display:block;height:100%;'
                    'border:1px solid #977545;border-radius:12px;padding:11px 14px;background:#282019;'
                    'color:#fff4da;text-decoration:underline;font:500 16px/1.45 Arial,sans-serif;overflow-wrap:anywhere" href="'
                    + escape(address, quote=True) + '"><small style="display:block;color:#ffdc91;font-weight:bold">'
                    + escape(badge) + '</small>' + escape(label) + '</a></li>')
    return (START + '<style>@media print{#maillage-ressources-auto,.maillage-pdf-auto{display:none!important}}</style>'
            '<section id="maillage-ressources-auto" aria-labelledby="maillage-ressources-title" style="box-sizing:border-box;'
            'clear:both;width:min(calc(100% - 24px),960px);margin:24px auto;padding:clamp(14px,3vw,24px);'
            'background:#1b1611;color:#fff4da;border:1px solid #977545;border-radius:18px;text-align:left">'
            '<h2 id="maillage-ressources-title" style="color:#ffe7b0;font:500 clamp(22px,3vw,30px)/1.25 Georgia,serif;'
            'margin:0 0 15px">' + escape(WORDS[lang][0]) + '</h2><ul style="list-style:none;padding:0;margin:0;'
            'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:10px">'
            + "".join(rows) + '</ul></section>' + END)

def add_card(address, lang):
    return CARD_START + '<p class="maillage-pdf-auto"><a href="' + escape(address, quote=True) + '">' + escape(WORDS[lang][4]) + '</a></p>' + CARD_END

def save(resource, items, lang, write, extra=(), bottom=False, before_games=False):
    # All positions refer to the unmodified source, insert from the end back.
    insertion = resource.page.ends.get("body") if bottom else resource.page.insertion()
    if insertion is None:
        insertion = resource.page.insertion()
    if before_games and m.START in resource.clean:
        # Keep a stable order with the older independent game-link block.
        insertion = resource.clean.index(m.START)
    inserts = list(extra)
    if items:
        inserts.append((insertion, managed_section(items, lang)))
    result = resource.clean
    for pos, block in sorted(inserts, key=lambda x:x[0], reverse=True):
        result = result[:pos] + block + result[pos:]
    if result != resource.raw:
        if write:
            resource.file.write_bytes(result.encode("utf-8"))
        return 1
    return 0

def new_items(items, page):
    seen = set(page.anchors)
    out = []
    for item in items:
        if item[0] not in seen:
            out.append(item)
            seen.add(item[0])
    return out

def process(root, lang, fr_by_id, write=False):
    games, total, _ = m.read_games(root, lang, fr_by_id)
    game_resources = {}
    for p, game in games.items():
        resource = load_resource(root, p, lang, game.levels)
        if resource:
            game_resources[p] = resource
    games = {p:g for p,g in games.items() if p in game_resources}
    gen = generators(root, lang)
    libs = printables(root, lang)
    matches = {p:matching_generators(g, gen, lang) for p,g in games.items()}
    game_by_pdf = defaultdict(set)
    for p, res in game_resources.items():
        for h in Scan(res.clean).links:
            if key := pdf(root, h, p):
                game_by_pdf[key].add(p)
    game_libs = defaultdict(set)
    lib_games = defaultdict(set)
    lib_new_cards = defaultdict(list)
    for p, res in libs.items():
        for card in Scan(res.clean).cards:
            if not card["resource"]:
                continue
            existing = {m.route(h, p) for h in card["links"]} & games.keys()
            fiche_prefix = "/fiches/" if lang == "fr" else "/" + lang + "/fiches/"
            existing_guide = any(address and address.startswith(fiche_prefix) and m.file_at(root,address)
                                 for address in (m.route(h,p) for h in card["links"]))
            # An exact, already editorially linked game takes priority.
            candidates = existing
            if not candidates and not existing_guide:
                keys = {key for h in card["links"] if (key := pdf(root, h, p))}
                all_candidates = set().union(*(game_by_pdf[k] for k in keys))
                candidates = all_candidates if len(all_candidates) == 1 else set()
            candidates = {q for q in candidates if set(games[q].levels) & set(res.levels)}
            for q in candidates:
                game_libs[q].add(p)
                lib_games[p].add(q)
            if not existing_guide and len(candidates) == 1:
                q = next(iter(candidates))
                lib_new_cards[p].append((card["end"], add_card(q, lang)))
    counts = Counter()
    for p, game in sorted(games.items()):
        r = game_resources[p]
        items = [(g.address, g.title, WORDS[lang][1]) for g in matches[p]]
        chosen = sorted(game_libs[p], key=lambda q:(-q.count("/"), q))
        if chosen and not (set(chosen) & r.page.anchors):
            lib = libs[chosen[0]]
            items.append((lib.address, lib.title, WORDS[lang][3]))
        items = new_items(items, r.page)
        counts["fiche_generator_links"] += sum(x[0] in gen for x in items)
        counts["fiche_library_links"] += sum(x[0] in libs for x in items)
        counts["fiche_pages_changed"] += save(r, items, lang, write, before_games=True)
    for p, r in sorted(gen.items()):
        candidates = [g for q,g in games.items() if r in matches[q] and q not in r.page.anchors]
        # Include multiple levels when available rather than six games at the same level.
        selected = []
        for lv in r.levels:
            pool = [g for g in candidates if lv in g.levels and g not in selected]
            if pool:
                selected.append(sorted(pool, key=lambda g:(len(g.levels), g.path))[0])
        for g in sorted(candidates, key=lambda g:g.path):
            if g not in selected and len(selected) < 6:
                selected.append(g)
        items = [(g.path, g.title, WORDS[lang][2] + " · " + " / ".join(m.LABELS[lang][2][m.LEVELS.index(l)] for l in g.levels)) for g in selected[:6]]
        items = new_items(items, r.page)
        counts["generator_game_links"] += len(items)
        counts["generator_pages_changed"] += save(r, items, lang, write, bottom=True)
    for p, r in sorted(libs.items()):
        gen_count = Counter(g.address for q in lib_games[p] for g in matches[q])
        chosen = [q for q,_ in sorted(gen_count.items(), key=lambda t:(-t[1],t[0])) if q not in r.page.anchors][:3]
        items = [(q, gen[q].title, WORDS[lang][1]) for q in chosen]
        counts["library_generator_links"] += len(items)
        counts["library_card_links"] += len(lib_new_cards[p])
        counts["library_pages_changed"] += save(r, items, lang, write, lib_new_cards[p])
    # If a catalogue entry is deleted or becomes non-indexable, remove only
    # our old generated blocks from the remaining physical file.
    prefix = "/fiches/" if lang == "fr" else "/" + lang + "/fiches/"
    for folder, active in ((prefix, games), (GEN_ROOT[lang], gen), (LIB_ROOT[lang], libs)):
        directory = root / folder.strip("/")
        for path in sorted(directory.rglob("index.html")):
            address = "/" + path.parent.relative_to(root).as_posix() + "/"
            if address in active:
                continue
            raw = path.read_bytes().decode("utf-8")
            if START not in raw and CARD_START not in raw:
                continue
            clean = remove_blocks(remove_blocks(raw, START, END), CARD_START, CARD_END)
            if write:
                path.write_bytes(clean.encode("utf-8"))
            counts["stale_pages_changed"] += 1
    changed = sum(v for k,v in counts.items() if k.endswith("_pages_changed"))
    print(f"{lang}: games={len(games)}, generators={len(gen)}, printable_pages={len(libs)}, "
          f"changed={changed}, " + ", ".join(f"{k}={v}" for k,v in sorted(counts.items())))
    return changed

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=m.ROOT)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--check", action="store_true")
    modes.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    fr = json.loads((args.root / "assets/catalogue-v2/catalogue.json").read_text(encoding="utf-8"))
    changed = sum(process(args.root, lang, {g["id"]:g for g in fr if g.get("id")},
                          write=not(args.check or args.dry_run)) for lang in m.LANGS)
    print(f"Total des pages ressources modifiées : {changed}")
    return int(args.check and changed > 0)

if __name__ == "__main__":
    raise SystemExit(main())
