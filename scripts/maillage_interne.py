#!/usr/bin/env python3
"""Regenerate useful, indexable related-game links from the four catalogues.
Only explicitly managed blocks may be replaced. No external dependencies.
"""
import argparse
from collections import Counter
from dataclasses import dataclass
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://bleja972.github.io"
LANGS = ("fr", "en", "es", "zh")
LEVELS = ("CP", "CE1", "CE2", "CM1", "CM2", "6e")
START, END = "<!-- maillage-auto:start -->", "<!-- maillage-auto:end -->"
OLD_START, OLD_END = "<!-- geometry-links-start -->", "<!-- geometry-links-end -->"
LABELS = {
    "fr": ("Pour poursuivre les apprentissages", "Tous les jeux de", LEVELS),
    "en": ("Keep practising", "More games: ", ("Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6")),
    "es": ("Sigue practicando", "Más juegos: ", ("1.º", "2.º", "3.º", "4.º", "5.º", "6.º")),
    "zh": ("继续练习", "更多游戏：", ("一年级", "二年级", "三年级", "四年级", "五年级", "六年级")),
}
HUB_ROOT = {"fr": "/niveau/", "en": "/en/level/", "es": "/es/nivel/", "zh": "/zh/grade/"}
HUB_FR = {"mental": "calcul-mental", "numeration": "numeration", "geometrie": "geometrie",
          "mesures": "mesures", "problemes": "problemes", "pose": "calcul-pose",
          "logique": "logique", "codage": "codage", "lecture": "lecture",
          "ecriture": "production-ecrits", "grammaire": "grammaire",
          "conjugaison": "conjugaison", "vocabulaire": "vocabulaire",
          "orthographe": "orthographe-dictees"}
HUB_OTHER = {"mental": "mental-arithmetic", "numeration": "number-sense", "geometrie": "geometry",
             "mesures": "measurement", "problemes": "word-problems", "pose": "written-calculation",
             "logique": "logic", "codage": "coding"}
PATH_ROOT = {"fr": "/parcours/", "en": "/en/skills/", "es": "/es/skills/", "zh": "/zh/skills/"}
PATH_LABEL = {"fr": "Parcours par compétence", "en": "Learning pathway",
              "es": "Itinerario de aprendizaje", "zh": "学习路径"}
LEVEL_LABEL = {"fr": "Tous les jeux", "en": "All games", "es": "Todos los juegos", "zh": "全部游戏"}

def route(href, base="/"):
    if not isinstance(href, str) or not href.strip():
        return None
    try:
        u = urlsplit(urljoin(BASE + base, href.strip()))
    except ValueError:
        return None
    if u.scheme != "https" or u.netloc.lower() != "bleja972.github.io":
        return None
    p = unquote(u.path)
    if ".." in p.split("/") or "\\" in p:
        return None
    if p.endswith("/index.html"):
        p = p[:-10]
    return p.rstrip("/") + "/"

def file_at(root, p):
    if not p or not p.startswith("/") or not p.endswith("/"):
        return None
    f = (root / p.strip("/") / "index.html").resolve()
    return f if f.is_relative_to(root.resolve()) and f.is_file() else None

class Page(HTMLParser):
    def __init__(self, source, address):
        super().__init__(convert_charrefs=True)
        self.source = source
        self.address = address
        self.offsets = [0]
        self.offsets.extend(m.end() for m in re.finditer("\n", source))
        self.anchors = set()
        self.follow_anchors = set()
        self.pathway_anchors = set()
        self.article_stack = []
        self.in_h1 = False
        self.h1_parts = []
        self.canonicals = set()
        self.noindex = self.nofollow = self.redirect = False
        self.language = ""
        self.ends = {}
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "h1":
            self.in_h1 = True
        if tag == "article":
            self.article_stack.append(bool(a.get("data-game")))
        if tag == "html":
            self.language = (a.get("lang") or "").lower().split("-")[0]
        if tag == "meta":
            directive = (a.get("content") or "").lower()
            if (a.get("name") or "").lower() in {"robots", "googlebot", "bingbot"}:
                self.noindex |= bool(re.search(r"\b(?:noindex|none)\b", directive))
                self.nofollow |= bool(re.search(r"\b(?:nofollow|none)\b", directive))
            self.redirect |= (a.get("http-equiv") or "").lower() == "refresh"
        if tag == "link" and "canonical" in (a.get("rel") or "").lower().split():
            self.canonicals.add(route(a.get("href"), self.address))
        if tag == "a":
            target = route(a.get("href"), self.address)
            if target:
                self.anchors.add(target)
                if "nofollow" not in (a.get("rel") or "").lower().split():
                    self.follow_anchors.add(target)
                    if any(self.article_stack):
                        self.pathway_anchors.add(target)

    def handle_data(self, data):
        if self.in_h1:
            self.h1_parts.append(data)

    def handle_endtag(self, tag):
        if tag == "h1":
            self.in_h1 = False
        if tag == "article" and self.article_stack:
            self.article_stack.pop()
        if tag in {"main", "body", "html"}:
            line, col = self.getpos()
            self.ends[tag] = self.offsets[line - 1] + col

    def indexable(self, lang):
        return (not self.noindex and not self.redirect and
                (not self.canonicals or self.canonicals == {self.address}) and
                (not self.language or self.language == lang))

    def insertion(self):
        return next((self.ends[k] for k in ("main", "body", "html") if k in self.ends), None)

    def heading(self):
        return " ".join("".join(self.h1_parts).split())

def clean(source):
    for start, end in ((START, END), (OLD_START, OLD_END)):
        if source.count(start) != source.count(end) or source.count(start) > 1:
            raise ValueError("Unbalanced managed link markers")
        source = re.sub(re.escape(start) + r".*?" + re.escape(end), "", source, flags=re.S)
        if start in source or end in source:
            raise ValueError("Invalid managed link markers")
    return source

def skill_key(value):
    return re.sub(r"-(?:cp|ce1|ce2|cm1|cm2|6e)$", "", str(value or "").lower().strip())

def group_key(g):
    return str(g.get("group") or g.get("category") or "").strip().lower()

def subject_key(g):
    s = str(g.get("subject") or "").casefold().strip()
    if s in {"mathématiques", "maths", "mathematics", "matemáticas", "数学"}:
        return "math"
    if s in {"français", "french", "francés", "法语"}:
        return "french"
    return s

@dataclass
class Game:
    path: str
    file: Path
    raw: str
    clean: str
    page: Page
    title: str
    levels: tuple
    subject: str
    group: str
    group_name: str
    skill_label: str
    skills: frozenset
    family: str

def family_key(g):
    return skill_key(g.get("sourceId") or g.get("slug") or g.get("id"))

def read_games(root, lang, fr_by_id):
    suffix = "" if lang == "fr" else "-" + lang
    rows = json.loads((root / "assets/catalogue-v2" / ("catalogue" + suffix + ".json")).read_text(encoding="utf-8"))
    prefix = "/fiches/" if lang == "fr" else "/" + lang + "/fiches/"
    games, seen, skipped = {}, set(), Counter()
    for g in rows:
        href = g.get("ficheUrl")
        p = route(href)
        if not p or not p.startswith(prefix) or not p[len(prefix):].strip("/"):
            skipped["invalid_route"] += 1
            continue
        if p in seen:
            skipped["duplicate_route"] += 1
            continue
        seen.add(p)
        f = file_at(root, p)
        if not f:
            skipped["missing_file"] += 1
            continue
        raw = f.read_bytes().decode("utf-8")
        page = Page(raw, p)
        if not page.indexable(lang):
            skipped["non_indexable_or_wrong_language"] += 1
            continue
        if page.nofollow:
            skipped["nofollow"] += 1
            continue
        source = clean(raw)
        parsed = Page(source, p)
        if parsed.insertion() is None:
            skipped["missing_insertion_point"] += 1
            continue
        lv = tuple(l for l in LEVELS if l in (g.get("levels") or [g.get("level")]))
        group = group_key(g)
        subject = subject_key(g)
        title = str(g.get("title") or "").strip()
        if not lv or not group or not subject or not title:
            skipped["incomplete_metadata"] += 1
            continue
        skills = {skill_key(g.get("skill"))}
        # Foreign catalogues sometimes use a generic or translated skill id.
        # Only recover the precise French id when the source explicitly matches.
        fr = fr_by_id.get(g.get("sourceId") or g.get("id"))
        if fr and group_key(fr) == group and subject_key(fr) == subject:
            skills.add(skill_key(fr.get("skill")))
        skills.difference_update({"", group, "mental", "calcul-mental", "numeration", "nombres", "geometrie", "pose", "problemes", "parcours-complet"})
        games[p] = Game(p, f, raw, source, parsed, title, lv, subject, group,
                        str(g.get("groupName") or "").strip(), str(g.get("skillName") or "").strip(),
                        frozenset(skills), family_key(g))
    return games, len(rows), skipped

def score(a, b):
    if a.path == b.path or a.subject != b.subject or a.group != b.group:
        return None
    distance = min(abs(LEVELS.index(x) - LEVELS.index(y)) for x in a.levels for y in b.levels)
    skill = bool(a.skills & b.skills)
    family = bool(a.family and a.family == b.family)
    if distance == 0:
        return 0 if family or skill else 2
    if distance == 1:
        return 1 if family or skill else 3
    return None

def hub(root, g, lang):
    category = (HUB_FR if lang == "fr" else HUB_OTHER).get(g.group)
    if not category or not g.group_name:
        return None
    for level in g.levels:
        address = HUB_ROOT[lang] + level.lower() + "/" + category + "/"
        f = file_at(root, address)
        if address not in g.page.anchors and f and Page(f.read_bytes().decode("utf-8"), address).indexable(lang):
            return address
    return None

def level_hub(root, g, lang):
    """Fall back to a real level page only when no category hub exists."""
    category = (HUB_FR if lang == "fr" else HUB_OTHER).get(g.group)
    if category:
        for level in g.levels:
            address = HUB_ROOT[lang] + level.lower() + "/" + category + "/"
            f = file_at(root, address)
            if f and Page(f.read_bytes().decode("utf-8"), address).indexable(lang):
                return None
    for level in g.levels:
        address = HUB_ROOT[lang] + level.lower() + "/"
        f = file_at(root, address)
        if address not in g.page.anchors and f and Page(f.read_bytes().decode("utf-8"), address).indexable(lang):
            return address, level
    return None

def pathways(root, lang, games):
    """Reverse only explicit catalogue-card links in real learning pathways.

    A general header/footer link is not evidence that a game belongs to a
    pathway. The smallest actual pathway is preferred to a broad collection.
    """
    result = {}
    directory = root / PATH_ROOT[lang].strip("/")
    count = 0
    for path in sorted(directory.glob("*/index.html")):
        address = "/" + path.parent.relative_to(root).as_posix() + "/"
        page = Page(path.read_bytes().decode("utf-8"), address)
        members = page.pathway_anchors & games.keys()
        heading = page.heading()
        if not members or not heading or not page.indexable(lang) or page.nofollow:
            continue
        count += 1
        for member in members:
            result.setdefault(member, []).append((len(members), address, heading))
    for matches in result.values():
        matches.sort()
    return result, count

def best_pathway(game, matches):
    if not matches:
        return None
    # Do not add a different, less specific pathway when the most useful
    # one already has an editorial link on the fiche.
    _, address, heading = matches[0]
    return (address, heading) if address not in game.page.anchors else None

FICHE_ROUTE = re.compile(r"^/(?:en/|es/|zh/)?fiches/[^/]+/$")

def audit_editorial(root, games):
    """Report unresolved manual fiche URLs; never rewrite them by guessing."""
    missing = {}
    for p, game in sorted(games.items()):
        for target in sorted(game.page.anchors):
            if FICHE_ROUTE.fullmatch(target) and not file_at(root, target):
                missing.setdefault(target, []).append(p)
    return missing

def render(g, targets, category_url, lang, pathway=None, level=None):
    title, more, grades = LABELS[lang]
    if not targets and not category_url and not pathway and not level:
        return ""
    def link(url, label, badge=""):
        b = ('<small style="display:block;color:#ffdc91;font-weight:bold">' + escape(badge) + '</small>') if badge else ""
        return ('<li style="margin:0;padding:0;min-width:0"><a style="box-sizing:border-box;display:block;'
                'height:100%;padding:11px 14px;border:1px solid #977545;border-radius:12px;'
                'background:#282019;color:#fff4da;text-decoration:underline;text-underline-offset:3px;'
                'font:500 16px/1.45 Arial,sans-serif;overflow-wrap:anywhere" href="' + escape(url, quote=True) +
                '">' + b + escape(label) + '</a></li>')
    items = [link(t.path, t.title, " · ".join([*(grades[LEVELS.index(l)] for l in t.levels),
                                                   *([t.skill_label] if t.skill_label else [])])) for t in targets]
    if category_url:
        label = ("Tous les jeux — " if lang == "fr" else more) + g.group_name
        items.append(link(category_url, label))
    if pathway:
        items.append(link(pathway[0], pathway[1], PATH_LABEL[lang]))
    if level:
        items.append(link(level[0], LEVEL_LABEL[lang] + " — " + grades[LEVELS.index(level[1])]))
    return (START + '<section id="maillage-auto" aria-labelledby="maillage-auto-titre" '
            'style="box-sizing:border-box;clear:both;width:100%;max-width:960px;margin:24px auto;'
            'padding:clamp(14px,3vw,24px);background:#1b1611;color:#fff4da;'
            'border:1px solid #977545;border-radius:18px;text-align:left">'
            '<h2 id="maillage-auto-titre" style="color:#ffe7b0;font:500 clamp(22px,3vw,30px)/1.25 Georgia,serif;'
            'margin:0 0 15px">' + escape(title) + '</h2><ul style="list-style:none;padding:0;margin:0;'
            'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:10px">'
            + "".join(items) + '</ul></section>' + END)

def process(root, lang, fr_by_id, write=False):
    games, total, skipped = read_games(root, lang, fr_by_id)
    pathway_index, pathway_count = pathways(root, lang, games)
    missing = audit_editorial(root, games)
    incoming = Counter()
    manual = {}
    choices = {}
    for p, g in games.items():
        manual[p] = (g.page.anchors & games.keys()) - {p}
        incoming.update(manual[p] & g.page.follow_anchors)
    # Deterministic relevance first; balance equally relevant candidates by
    # their existing inbound links to prevent directing traffic to only a few games.
    for p, g in sorted(games.items()):
        max_links = min(4, max(0, 6 - len(manual[p])))
        candidates = [b for q, b in games.items() if q not in manual[p] and score(g, b) is not None]
        candidates.sort(key=lambda b: (score(g, b), incoming[b.path], b.path))
        choices[p] = candidates[:max_links]
        incoming.update(b.path for b in choices[p])
    # Give a currently unlinked game a suitable incoming link when possible,
    # without replacing curated links or breaking the cap or subject/level rules.
    for p in sorted(games):
        if incoming[p]:
            continue
        target = games[p]
        donors = [g for q, g in games.items() if score(g, target) is not None and
                  p not in manual[q] and all(b.path != p for b in choices[q])]
        donors.sort(key=lambda g: (score(g, target), g.path))
        for donor in donors:
            q = donor.path
            cap = min(4, max(0, 6 - len(manual[q])))
            if len(choices[q]) < cap:
                choices[q].append(target)
                incoming[p] += 1
                break
            # Only replace an automatic edge if its old target remains linked
            # and the new relation is at least as pedagogically relevant.
            removable = [b for b in choices[q] if incoming[b.path] > 1 and
                         score(donor, b) >= score(donor, target)]
            if removable:
                old = max(removable, key=lambda b: (score(donor, b), incoming[b.path], b.path))
                choices[q][choices[q].index(old)] = target
                incoming[old.path] -= 1
                incoming[p] += 1
                break
    changed = links = hubs = blocks = pathway_links = level_links = 0
    for p, g in sorted(games.items()):
        targets = choices[p]
        cat = hub(root, g, lang)
        pathway = best_pathway(g, pathway_index.get(p))
        level = level_hub(root, g, lang)
        assert all(t.path not in g.page.anchors and t.path in games and score(g, t) is not None for t in targets)
        assert len({t.path for t in targets}) == len(targets) <= 4
        block = render(g, targets, cat, lang, pathway, level)
        i = g.page.insertion()
        result = g.clean[:i] + block + g.clean[i:]
        if result != g.raw:
            changed += 1
            if write:
                g.file.write_bytes(result.encode("utf-8"))
        links += len(targets)
        hubs += bool(cat)
        pathway_links += bool(pathway)
        level_links += bool(level)
        blocks += bool(block)
    zero_incoming = sum(not incoming[p] for p in games)
    print(f"{lang}: catalogue={total}, eligible={len(games)}, modified={changed}, "
          f"managed_sections={blocks}, related_links={links}, category_links={hubs}, "
          f"pathways_analyzed={pathway_count}, pathway_links={pathway_links}, level_links={level_links}, "
          f"editorial_missing_targets={len(missing)}, editorial_missing_edges={sum(map(len, missing.values()))}, "
          f"without_incoming_from_other_eligible_sheets={zero_incoming}, skipped={dict(skipped)}")
    for target, sources in sorted(missing.items()):
        print(f"  Editorial link missing: {target} ({len(sources)} sources; e.g. {sources[0]})")
    return changed

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--check", action="store_true", help="Fail if managed blocks are out of date")
    modes.add_argument("--dry-run", action="store_true", help="Report without writing")
    args = parser.parse_args()
    fr = json.loads((args.root / "assets/catalogue-v2/catalogue.json").read_text(encoding="utf-8"))
    fr_by_id = {g["id"]: g for g in fr if g.get("id")}
    changed = sum(process(args.root, lang, fr_by_id, write=not (args.check or args.dry_run)) for lang in LANGS)
    print(f"Total des fiches modifiées : {changed}")
    return int(args.check and changed > 0)

if __name__ == "__main__":
    raise SystemExit(main())
