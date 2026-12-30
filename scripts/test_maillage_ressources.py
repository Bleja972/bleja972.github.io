import contextlib
import io
import json
from pathlib import Path
import tempfile
import unittest

import maillage_interne as m
import maillage_ressources as r

class ResourceLinksTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / "assets/catalogue-v2").mkdir(parents=True)
        self.rows = {lang: [] for lang in m.LANGS}

    def tearDown(self):
        self.temp.cleanup()

    def page(self, route, lang, name, content="", meta=""):
        p = self.root / route.strip("/") / "index.html"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(f'<html lang="{lang}"><head>{meta}<link rel="canonical" href="{m.BASE}{route}"></head>'
                     f'<body><main><h1>{name}</h1>{content}</main><script>const text = "</body>";</script></body></html>', encoding="utf-8")
        return p

    def game(self, name, lang="fr", skill="complements", group="mental", levels=("CE1",), extra=""):
        route = ("" if lang=="fr" else "/"+lang) + "/fiches/" + name + "/"
        self.rows[lang].append(dict(id=name, title=name, ficheUrl=route, levels=list(levels),
                                    subject="Mathématiques", skill=skill, group=group, skillName=skill))
        return route, self.page(route, lang, name, extra)

    def generator(self, name, lang="fr", levels=("CE1",), meta=""):
        root = r.GEN_ROOT[lang]
        address = root + name + "/"
        index = self.root / root.strip("/") / "index.html"
        html = f'<article data-levels="{" ".join(levels)}"><a href="{address}">{name}</a></article>'
        if index.exists():
            index.write_text(index.read_text().replace("</main>",html+"</main>"), encoding="utf-8")
        else:
            self.page(root, lang, "Catalogue", html)
        return address, self.page(address, lang, name, meta=meta)

    def run_links(self):
        for lang, rows in self.rows.items():
            suffix = "" if lang=="fr" else "-"+lang
            (self.root / "assets/catalogue-v2" / ("catalogue"+suffix+".json")).write_text(json.dumps(rows),encoding="utf-8")
        fr = {g["id"]:g for g in self.rows["fr"]}
        with contextlib.redirect_stdout(io.StringIO()):
            return sum(r.process(self.root, l, fr, write=True) for l in m.LANGS)

    def test_exact_skill_and_level_language_reciprocity(self):
        route, p = self.game("game")
        gen, q = self.generator("complements")
        unrelated, _ = self.generator("symetrie")
        foreign, _ = self.generator("complements",lang="en")
        self.game("older",levels=("CM2",))
        self.game("unrelated",skill="symetrie",group="geometrie")
        self.assertGreater(self.run_links(),0)
        self.assertIn(gen,p.read_text())
        self.assertNotIn(unrelated,p.read_text())
        self.assertNotIn(foreign,p.read_text())
        self.assertIn(route,q.read_text())
        self.assertNotIn("/fiches/older/",q.read_text())
        self.assertNotIn("/fiches/unrelated/",q.read_text())
        self.assertIn(r.END+"</body>",q.read_text())
        self.assertEqual(self.run_links(),0)

    def test_noindex_and_removed_catalogue_target(self):
        _, p = self.game("a")
        _, q = self.generator("complements",meta='<meta name="robots" content="noindex">')
        self.run_links()
        self.assertNotIn(r.START,p.read_text())
        self.assertNotIn(r.START,q.read_text())
        q.write_text(q.read_text().replace('content="noindex"','content="index"'),encoding="utf-8")
        self.run_links()
        self.assertIn(r.START,p.read_text())
        index=self.root/"generateurs/index.html"
        index.write_text("<html lang=fr><h1>Catalogue</h1></html>",encoding="utf-8")
        self.run_links()
        self.assertNotIn(r.START,p.read_text())
        self.assertNotIn(r.START,q.read_text())

    def test_translated_generator_catalogue_without_level_metadata(self):
        self.generator("complements", levels=("CE1",))
        for lang in ("en", "es", "zh"):
            address, q = self.generator("complements", lang=lang, levels=())
            route, p = self.game("translated-"+lang, lang=lang)
            _, older = self.game("older-"+lang, lang=lang, levels=("CM2",))
            self.run_links()
            self.assertIn(address, p.read_text())
            self.assertIn(route, q.read_text())
            self.assertNotIn(address, older.read_text())
            self.assertEqual(self.run_links(), 0)

    def test_unique_pdf_card_and_library_backlink(self):
        pdf=self.root/"pdf/exo.pdf";pdf.parent.mkdir()
        pdf.write_bytes(b"%PDF-1.4")
        route,p=self.game("a",extra='<a href="/pdf/exo.pdf">PDF</a>')
        gen,_=self.generator("complements")
        lib="/ressources-a-imprimer/ce1/calcul-mental/"
        q=self.page(lib,"fr","Calcul mental",'<article class="resource"><a href="/pdf/exo.pdf">PDF</a></article>')
        self.run_links()
        self.assertIn(lib,p.read_text())
        self.assertIn(route,q.read_text())
        self.assertIn(gen,q.read_text())
        self.assertEqual(self.run_links(),0)
        self.game("b",extra='<a href="/pdf/exo.pdf">PDF</a>')
        self.run_links()
        self.assertNotIn(r.CARD_START,q.read_text())
        self.assertNotIn(lib,p.read_text())
        self.assertEqual(self.run_links(),0)

    def test_preserve_manual_link_without_duplicate(self):
        route="/fiches/a/"
        gen="/generateurs/complements/"
        _,p=self.game("a",extra=f'<a href="{gen}">Manuel</a>')
        _,q=self.generator("complements")
        q.write_text(q.read_text().replace("</main>",f'<a href="{route}">Manuel</a></main>'),encoding="utf-8")
        self.run_links()
        self.assertEqual(p.read_text().count(gen),1)
        self.assertEqual(q.read_text().count(route),1)
        self.assertEqual(self.run_links(),0)

    def test_existing_game_automation_and_resource_blocks_are_idempotent(self):
        _,a=self.game("a")
        self.game("b")
        self.generator("complements")
        self.run_links()
        fr={g["id"]:g for g in self.rows["fr"]}
        with contextlib.redirect_stdout(io.StringIO()):
            m.process(self.root,"fr",fr,write=True)
            self.assertEqual(r.process(self.root,"fr",fr,write=True),0)
            self.assertEqual(m.process(self.root,"fr",fr,write=False),0)
        html=a.read_text()
        self.assertLess(html.index(r.START),html.index(m.START))

if __name__=="__main__":
    unittest.main()
