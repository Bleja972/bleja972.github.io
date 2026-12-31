"""Notify Bing for changed public pages and pages using changed images."""
import json
import os
from pathlib import Path
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

HOST = "bleja972.github.io"
ROOT = "https://" + HOST + "/"
KEY = "a83f920b7c4e46d19f2a865b3e710cd4"
KEY_URL = ROOT + KEY + ".txt"


def local(url):
    path = unquote(urlsplit(url).path).lstrip("/")
    if not url.startswith(ROOT) or ".." in path.split("/"):
        raise ValueError(url)
    return path + "index.html" if not path or path.endswith("/") else path


def select(before, revision="HEAD"):
    pages = {local(e.text): e.text for e in ET.parse("sitemap.xml").findall("*/{*}loc")
             if e.text and e.text.startswith(ROOT)}
    if not before or not before.strip("0"):
        return set(pages.values()), ["sitemap.xml"]
    # The sitemap publishing job runs concurrently with this job.
    if __package__:
        from .update_sitemaps import discover, main as build_sitemaps
    else:
        from update_sitemaps import discover, main as build_sitemaps
    pages.update((local(url), url) for url in discover())
    # New sitemap entries may refer to already-published pages whose HTML did not change.
    old_sitemap = subprocess.check_output(["git", "show", f"{before}:sitemap.xml"])
    old_urls = {e.text for e in ET.fromstring(old_sitemap).findall("*/{*}loc") if e.text}
    new_urls = {url for path, url in pages.items() if url not in old_urls and Path(path).is_file()}
    names = subprocess.check_output(["git", "diff", "--name-only", "-z", before, revision])
    changed = set(os.fsdecode(names).split("\0")) - {""}
    files = {f for f in changed & pages.keys() if Path(f).is_file()}
    urls = {pages[f] for f in files} | new_urls
    if new_urls:
        files.update(local(url) for url in new_urls)
        if "sitemap.xml" in changed:
            files.add("sitemap.xml")
    # Resolve new captures from this commit, even before sitemap publication.
    catalogues = {p for p in changed if p.startswith("assets/catalogue-v2/catalogue") and p.endswith(".json")}
    if catalogues or any(p.lower().endswith((".webp",".jpg",".png",".jpeg",".gif",".avif",".svg")) for p in changed):
        images = build_sitemaps(preview=True)
        for page, sources in images.items():
            for src in sources:
                # IndexNow verifies ownership of the blog, not of its image CDN.
                if not src.startswith(ROOT):
                    continue
                f = local(src)
                if f in changed:
                    files.add(f)
                    urls.add(page)
        for f in catalogues:
            lang = Path(f).stem.removeprefix("catalogue").lstrip("-")
            if lang in ("", "en", "es", "zh") and Path(f).is_file():
                prefix = ROOT + (lang + "/" if lang else "")
                urls.update(p for p in (prefix, prefix + "catalogue/") if p in images)
                files.add(f)
    return urls, sorted(files, key=lambda x: (x != "sitemap.xml", x not in pages, x))


def fetch(request):
    with urlopen(request, timeout=30) as response:
        return response.status, response.read()


def wait_live(files):
    # Check a sample of changed pages or captures on the public site.
    deadline = time.monotonic() + 1200
    attempts = 0
    while time.monotonic() < deadline:
        try:
            for f in files[:3]:
                url = ROOT + f + "?revision=" + os.environ.get("GITHUB_SHA", "test")
                if fetch(url)[1] != Path(f).read_bytes():
                    raise ValueError(f)
            if fetch(KEY_URL)[1].decode().strip() != KEY:
                raise ValueError("Clé IndexNow incorrecte")
            return True
        except (URLError, OSError, ValueError) as err:
            print("En attente de publication", err)
            attempts += 1
            if attempts % 5 == 0 and os.getenv("GITHUB_ACTIONS"):
                # Drop superseded paths only. The newer push handles them.
                subprocess.run(["git", "fetch", "-q", "origin", "main"], check=True, timeout=90)
                newer = subprocess.check_output(["git", "diff", "--name-only", "-z", "HEAD", "FETCH_HEAD"])
                replaced = set(os.fsdecode(newer).split("\0"))
                files = [f for f in files if f not in replaced]
                if not files:
                    return False
            time.sleep(20)
    raise RuntimeError("Publication non confirmée, aucun envoi")


def submit(urls):
    for start in range(0, len(urls), 1000):
        batch = urls[start:start + 1000]
        body = json.dumps(dict(host=HOST, key=KEY, keyLocation=KEY_URL, urlList=batch)).encode()
        req = Request("https://www.bing.com/indexnow", data=body,
                      headers={"Content-Type": "application/json; charset=utf-8"})
        for attempt in range(4):
            try:
                status, _ = fetch(req)
                print("IndexNow HTTP", status, "URL", len(batch))
                if status not in (200, 202):
                    raise RuntimeError(status)
                break
            except (URLError, OSError) as exc:
                if isinstance(exc, HTTPError) and exc.code < 500 and exc.code != 429:
                    raise
                if attempt == 3:
                    raise
                time.sleep(30 * 2**attempt)


if __name__ == "__main__":
    before = os.getenv("BEFORE")
    # Replay the interrupted migration notification only on this repair push.
    if before == "fd523a6678c06d0e3a7e11a611bc390b6c9e258e":
        before = "a4fe1fb6ea12307e84506b7de53878cf308bfada"
    urls, files = select(before)
    print("URL sélectionnées", len(urls), sorted(urls)[:5])
    if urls and wait_live(files):
        submit(sorted(urls))
