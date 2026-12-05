#!/usr/bin/env python3
"""Restore curated PDF preview ALT text in static HTML. Run from repository root."""
import argparse
import html
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "assets/print-library/pdf-preview-alt.json"
IMG = re.compile(r'<img\b[^>]*>', re.I)
SRC = re.compile(r'\bsrc\s*=\s*(["\'])(.*?)\1', re.I)
ALT = re.compile(r'\balt\s*=\s*(["\'])(.*?)\1', re.I)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report drift without writing")
    args = parser.parse_args()
    registry = json.loads(REGISTRY.read_text(encoding="utf-8"))
    pages = 0
    changes = 0
    for folder in ("ressources-a-imprimer", "en/printables", "es/printables", "zh/printables", "fiches", "en/fiches", "es/fiches", "zh/fiches"):
        for path in sorted((ROOT / folder).rglob("*.html")):
            original = path.read_text(encoding="utf-8")
            count = 0
            def replace(match):
                nonlocal count
                tag = match.group(0)
                src = SRC.search(tag)
                if not src:
                    return tag
                url = urlsplit(html.unescape(src.group(2)))
                if url.netloc and url.netloc != "bleja972.github.io":
                    return tag
                key = url.path
                value = registry.get(key)
                if not value:
                    return tag
                attr = 'alt="' + html.escape(value, quote=True) + '"'
                new = ALT.sub(lambda _: attr, tag, count=1) if ALT.search(tag) else tag[:-2 if tag.endswith('/>') else -1].rstrip() + ' ' + attr + (' />' if tag.endswith('/>') else '>')
                if new != tag:
                    count += 1
                return new
            updated = IMG.sub(replace, original)
            if count:
                pages += 1
                changes += count
                if not args.check:
                    path.write_text(updated, encoding="utf-8")
    print(f"{changes} ALT descriptions across {pages} pages" + (" need restoring" if args.check else " restored"))
    return int(args.check and changes > 0)

if __name__ == "__main__":
    raise SystemExit(main())
