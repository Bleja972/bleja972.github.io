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
        from .update_sitemaps import discover
    else:
        from update_sitemaps import discover
    pages.update((local(url), url) for url in discover())
    names = subprocess.check_output(["git", "diff", "--name-only", "-z", before, revision])
    changed = set(os.fsdecode(names).split("\0")) - {""}
    files = {f for f in changed & pages.keys() if Path(f).is_file()}
    urls = {pages[f] for f in files}
    for entry in ET.parse("sitemap-images.xml").getroot():
        page = entry.findtext("{*}loc")
        if page not in pages.values():
            continue
        for image in entry.findall("{*}image/{*}loc"):
            if image.text.startswith(ROOT):
                f = local(image.text)
                if f in changed and Path(f).is_file():
                    files.add(f)
                    urls.add(page)
    return urls, sorted(files, key=lambda x: (x not in pages, x))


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
    urls, files = select(os.getenv("BEFORE"))
    print("URL sélectionnées", len(urls), sorted(urls)[:5])
    if urls and wait_live(files):
        submit(sorted(urls))
