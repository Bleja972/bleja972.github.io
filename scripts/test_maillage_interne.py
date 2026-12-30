#!/usr/bin/env python3
"""Regression tests for the automatic internal-link maintenance."""
import contextlib
import io
import json
from pathlib import Path
import tempfile
import unittest

import maillage_interne as m

class InternalLinksTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / "assets/catalogue-v2").mkdir(parents=True)
        self.rows = {lang: [] for lang in m.LANGS}

    def tearDown(self):
        self.temp.cleanup()

    def add(self, lang, name, skill="additions", level="CE1", subject="Mathématiques",
            group="mental", extra="", meta="", exists=True, canonical=None):
        prefix = "" if lang == "fr" else "/" + lang
        p = prefix + "/fiches/" + name + "/"
        self.rows[lang].append(dict(id=name, ficheUrl=p, title="Jeu <" + name + "> &",
            level=level, levels=[level], subject=subject, group=group, skill=skill, groupName="Calcul"))
        f = self.root / p.strip("/") / "index.html"
        if exists:
            f.parent.mkdir(parents=True)
            f.write_text(f'<!doctype html><html lang="{lang}"><head>{meta}'
                f'<link rel="canonical" href="{m.BASE}{canonical or p}"></head>'
                f'<body><main><h1>{name}</h1>{extra}</main></body></html>', encoding="utf-8")
        return p, f

    def execute(self, write=True):
        for lang, rows in self.rows.items():
            name = "catalogue" + ("" if lang == "fr" else "-" + lang) + ".json"
            (self.root / "assets/catalogue-v2" / name).write_text(json.dumps(rows), encoding="utf-8")
        fr = {g["id"]:g for g in self.rows["fr"]}
        with contextlib.redirect_stdout(io.StringIO()):
            return sum(m.process(self.root, lang, fr, write=write) for lang in m.LANGS)

    def test_relevance_safety_and_idempotence(self):
        _, main = self.add("fr", "a", extra='<nav id="jeux-lies"><a href="/fiches/b/index.html">Lien éditorial</a></nav>'
            + m.OLD_START + '<a href="/fiches/missing/">Obsolete</a>' + m.OLD_END)
        self.add("fr", "b")
        self.add("fr", "c")
        self.add("fr", "d", level="CE2")
        self.add("fr", "far", level="CM2")
        self.add("fr", "other", subject="Français")
        self.add("fr", "geometry", group="geometrie")
        self.add("fr", "missing", exists=False)
        self.add("fr", "hidden", meta='<meta name="robots" content="noindex,follow">')
        self.add("fr", "redirect", meta='<meta http-equiv="refresh" content="0;url=/">')
        self.add("fr", "canonical-other", canonical="/fiches/b/")
        self.add("en", "english")
        self.assertGreater(self.execute(), 0)
        data = main.read_text()
        self.assertIn('Lien éditorial', data)
        self.assertNotIn(m.OLD_START, data)
        generated = data.split(m.START)[1].split(m.END)[0]
        self.assertIn('/fiches/c/', generated)
        self.assertIn('/fiches/d/', generated)
        self.assertIn('&lt;c&gt; &amp;', generated)
        for excluded in ("a", "b", "far", "other", "geometry", "missing", "hidden", "redirect", "canonical-other", "english"):
            self.assertNotIn('/fiches/' + excluded + '/', generated)
        self.assertEqual(self.execute(), 0)
        self.assertEqual(main.read_text(), data)

    def test_cap_and_language(self):
        _, main = self.add("es", "principal")
        for i in range(10):
            self.add("es", "peer" + str(i))
        self.add("fr", "france")
        self.add("zh", "china")
        self.execute()
        generated = main.read_text().split(m.START)[1].split(m.END)[0]
        self.assertEqual(generated.count('href='), 4)
        self.assertIn("Sigue practicando", generated)
        self.assertNotIn('/fiches/france/', generated)
        self.assertNotIn('/zh/', generated)
        self.assertEqual(self.execute(), 0)

    def test_category_link_exists_and_is_indexable(self):
        _, main = self.add("fr", "single")
        f = self.root / "niveau/ce1/calcul-mental/index.html"
        f.parent.mkdir(parents=True)
        f.write_text('<html lang="fr"><body><main>Calcul</main></body></html>', encoding="utf-8")
        self.execute()
        self.assertIn('/niveau/ce1/calcul-mental/', main.read_text())
        f.write_text('<html lang="fr"><meta name="robots" content="noindex"></html>', encoding="utf-8")
        self.execute()
        self.assertNotIn(m.START, main.read_text())
        self.assertEqual(self.execute(), 0)

    def test_insert_after_main_not_script(self):
        _, main = self.add("zh", "first", extra='<script>const text = "</main>";</script>')
        self.add("zh", "second")
        self.execute()
        self.assertIn('</script>' + m.START, main.read_text())
        self.assertIn(m.END + '</main>', main.read_text())

    def pathway(self, lang, name, heading, members, extra="", robots=""):
        address = m.PATH_ROOT[lang] + name + "/"
        f = self.root / address.strip("/") / "index.html"
        f.parent.mkdir(parents=True, exist_ok=True)
        cards = "".join(f'<article data-game="test"><a href="{p}">Fiche</a></article>' for p in members)
        f.write_text(f'<html lang="{lang}"><head>{robots}<link rel="canonical" href="{m.BASE}{address}"></head>'
                     f'<body><h1>{heading}</h1>{extra}{cards}</body></html>', encoding="utf-8")
        return address, f

    def test_select_specific_reciprocal_pathway(self):
        a, main = self.add("fr", "a")
        b, _ = self.add("fr", "b")
        c, _ = self.add("fr", "c")
        broad, _ = self.pathway("fr", "broad", "Calcul mental", [a, b, c])
        selected, path = self.pathway("fr", "narrow", "Compléments <em>à 10</em>", [a, b])
        false_match, _ = self.pathway("fr", "header-only", "Other", [c],
                                    extra=f'<nav><a href="{a}">Accueil</a></nav>')
        hidden, _ = self.pathway("fr", "hidden", "Hidden", [a], robots='<meta name="robots" content="noindex">')
        foreign, _ = self.pathway("en", "foreign", "English", [a])
        self.execute()
        block = main.read_text().split(m.START)[1].split(m.END)[0]
        self.assertIn(selected, block)
        self.assertIn("Compléments à 10", block)
        for excluded in (broad, false_match, hidden, foreign):
            self.assertNotIn(excluded, block)
        self.assertEqual(self.execute(), 0)
        # A pathway that no longer contains this game must not retain its backlink.
        path.write_text(path.read_text().replace(a, b), encoding="utf-8")
        self.execute()
        self.assertNotIn(selected, main.read_text())
        self.assertIn(broad, main.read_text())
        self.assertEqual(self.execute(), 0)

    def test_no_duplicate_pathway_and_level_fallback(self):
        address = m.PATH_ROOT["es"] + "specific/"
        p, main = self.add("es", "principal", group="mesures", extra=f'<a href="{address}">Editorial</a>')
        self.pathway("es", "specific", "Medidas", [p])
        level = self.root / "es/nivel/ce1/index.html"
        level.parent.mkdir(parents=True)
        level.write_text('<html lang="es"><main><h1>Segundo</h1></main></html>', encoding="utf-8")
        self.execute()
        html = main.read_text()
        self.assertEqual(html.count(address), 1)
        self.assertIn("/es/nivel/ce1/", html)
        self.assertEqual(self.execute(), 0)

    def test_editorial_missing_link_is_reported_and_preserved(self):
        _, main = self.add("fr", "a", extra='<a href="/fiches/obsolete/">Old</a>')
        self.execute()
        games, _, _ = m.read_games(self.root, "fr", {})
        self.assertEqual(m.audit_editorial(self.root, games), {"/fiches/obsolete/":["/fiches/a/"]})
        self.assertIn('href="/fiches/obsolete/"', main.read_text())

if __name__ == "__main__":
    unittest.main()
