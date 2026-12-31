import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import xml.etree.ElementTree as ET
import update_sitemaps as s


def xml(urls):
    root=ET.Element(f"{{{s.NS}}}urlset")
    for url in urls:
        item=ET.SubElement(root,f"{{{s.NS}}}url")
        ET.SubElement(item,f"{{{s.NS}}}loc").text=url
        ET.SubElement(item,f"{{{s.NS}}}lastmod").text="2026-12-30"
    return root


class SitemapQualityTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.root=Path(self.tmp.name)
        self.override=patch.object(s,"ROOT",self.root)
        self.override.start()

    def tearDown(self):
        self.override.stop()
        self.tmp.cleanup()

    def file(self,name,content):
        f=self.root/name
        f.parent.mkdir(parents=True,exist_ok=True)
        f.write_text(content,encoding="utf-8")

    def sitemap(self,name,urls):
        s.write(ET.ElementTree(xml(urls)),self.root/name)

    def urls(self,name):
        return [e.text for e in ET.parse(self.root/name).findall("*/{*}loc")]

    def test_only_real_same_site_pdf_urls(self):
        self.file("assets/new/maths-fr.pdf","%PDF-1.4")
        self.file("assets/new/fiche corrigée.pdf","%PDF-1.4")
        self.file("assets/catalogue-v2/catalogue.json",json.dumps([
            {"pdfUrl":"/assets/new/maths-fr.pdf","pdfResources":[
                {"url":"/assets/new/fiche corrigée.pdf?download=1"},
                {"url":"/assets/new/deleted.pdf"},
                {"url":"https://bleja972-github-io.pages.dev/assets/new/maths-fr.pdf"}]}]))
        self.sitemap("sitemap-pdf.xml",[s.BASE+"assets/new/maths-fr.pdf",s.BASE+"pdf/gone.pdf"])
        self.assertEqual(set(s.catalogue_pdfs()),{s.BASE+"assets/new/maths-fr.pdf",s.BASE+"assets/new/fiche%20corrig%C3%A9e.pdf"})

    def test_canonical_and_robots(self):
        p=s.Page();p.feed('<link rel="canonical" href="/en/real/">')
        self.assertTrue(s.indexable(s.BASE+"en/real/",p))
        self.assertFalse(s.indexable(s.BASE+"en/alias/",p))
        p=s.Page();p.feed('<meta name="robots" content="noindex,follow">')
        self.assertFalse(s.indexable(s.BASE+"hidden/",p))
        p=s.Page();p.feed('<meta http-equiv="refresh" content="0; url=/">')
        self.assertFalse(s.indexable(s.BASE+"redirect/",p))
        self.assertIsNone(s.local(s.BASE+"?q=1"))

    def test_partition_cdn_and_index_idempotent(self):
        external="https://bleja972-github-io.pages.dev/pdf/old.pdf"
        pdf=s.BASE+"assets/new/math.pdf"
        source=xml([s.BASE,s.BASE+"en/game/",s.BASE+"es/game/",s.BASE+"zh/game/",pdf])
        self.sitemap("sitemap-pdf.xml",[external,pdf])
        s.write_subsets(source,1)
        self.assertEqual(self.urls("sitemap-pdf.xml"),[pdf])
        self.assertEqual(self.urls("sitemap-pdf-cdn.xml"),[external])
        self.assertEqual(self.urls("sitemap-fr.xml"),[s.BASE])
        for lang in ("en","es","zh"):
            self.assertEqual(self.urls(f"sitemap-{lang}.xml"),[s.BASE+lang+"/game/"])
        index=self.urls("sitemap-index.xml")
        self.assertEqual(len(index),6)
        self.assertNotIn(s.BASE+"sitemap-pdf-cdn.xml",index)
        before={p.name:p.read_bytes() for p in self.root.glob("*.xml")}
        s.write_subsets(source,1)
        self.assertEqual(before,{p.name:p.read_bytes() for p in self.root.glob("*.xml")})

    def test_cleanup_of_missing_alias_and_noindex(self):
        self.file("real/index.html",'<html><head><link rel="canonical" href="/real/"></head><body>Real</body></html>')
        self.file("alias/index.html",'<html><head><link rel="canonical" href="/real/"></head></html>')
        self.file("hidden/index.html",'<html><head><meta name="robots" content="noindex"></head></html>')
        self.sitemap("sitemap.xml",[s.BASE+"real/",s.BASE+"alias/",s.BASE+"hidden/",s.BASE+"gone/",s.BASE+"real/"])
        self.sitemap("sitemap-images.xml",[])
        with patch.object(s,"discover",return_value=[]),patch.object(s.subprocess,"check_output",return_value="true"):
            s.main()
        self.assertEqual(self.urls("sitemap.xml"),[s.BASE+"real/"])
        self.assertEqual(self.urls("sitemap-fr.xml"),[s.BASE+"real/"])
        self.assertEqual(self.urls("sitemap-index.xml"),[s.BASE+"sitemap-fr.xml"])


if __name__=="__main__": unittest.main()
