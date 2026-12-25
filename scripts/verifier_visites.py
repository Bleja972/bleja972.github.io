"""Contrôle les quatre catalogues en isolant les jeux du réseau."""
import os, sys, json, re, asyncio, urllib.request, urllib.parse as u
from pathlib import Path
from playwright.async_api import async_playwright

origin = 'https://bleja972.github.io'
endpoint = 'https://lesjeuxdemathsetdefrancais.goatcounter.com/count'
roots = [Path(p).resolve() for p in sys.argv[1:]] + [Path.cwd()]
remote = {}

def local(name):
    for root in roots:
        path = (root / name).resolve()
        if path.is_relative_to(root) and path.is_file():
            return path

def external(name):
    # Les anciens jeux sont publiés dans des dépôts GitHub Pages distincts.
    url = f'https://raw.githubusercontent.com/Bleja972/{name}/HEAD/index.html'
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=12) as res:
                return res.read()
        except OSError:
            if attempt == 2:
                return None

async def check(browser, lang, url):
    page = await browser.new_page(service_workers='block')
    hits, errors = [], []
    await page.expose_function('auditVisit', lambda value: hits.append(value))

    async def route(r):
        req = r.request
        parts = u.urlsplit(req.url)
        if parts.hostname == 'gc.zgo.at' and parts.path == '/count.js':
            return await r.fulfill(content_type='application/javascript',
                body='window.auditVisit(document.currentScript?.dataset.goatcounter || "sans destination")')
        if req.url.startswith(endpoint):
            hits.append(endpoint)
            return await r.fulfill(status=204)
        if not req.url.startswith(origin + '/') or req.resource_type in ('image','media','font','stylesheet'):
            return await r.abort()
        name = u.unquote(parts.path).lstrip('/')
        if name.endswith('/'):
            name += 'index.html'
        path = local(name)
        if path:
            return await r.fulfill(path=path)
        if req.resource_type == 'document':
            m = re.fullmatch(r'([A-Za-z0-9_-]+)/index.html', name)
            if m:
                if name not in remote:
                    remote[name] = asyncio.create_task(asyncio.to_thread(external, m[1]))
                data = await remote[name]
                if data:
                    return await r.fulfill(body=data, content_type='text/html; charset=utf-8')
            errors.append(name)
        await r.abort()

    await page.route('**/*', route)
    try:
        await page.goto(u.urljoin(origin,url), wait_until='commit',timeout=15000)
        await page.wait_for_timeout(700 if 'jouer/' in url else 400)
        for _ in range(80):
            if hits and all(f.url and f.url != 'about:blank' for f in page.frames):
                break
            if errors:
                break
            await page.wait_for_timeout(250)
        await page.wait_for_timeout(150)
    except Exception as exc:
        errors.append(str(exc)[:140])
    finally:
        await page.context.close()
    if errors or hits != [endpoint]:
        print(lang, url, hits, errors, flush=True)
        return False
    return True

async def main():
    tasks = []
    for lang in ('fr','en','es','zh'):
        suffix = '' if lang == 'fr' else '-' + lang
        games = json.loads(local(f'assets/catalogue-v2/catalogue{suffix}.json').read_text())
        if not games:
            raise ValueError(lang)
        tasks.extend((lang,g['url']) for g in games)
        print(lang,len(games),flush=True)
    total = len(tasks)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=os.getenv('CHROME_BIN_AUDIT'),
            args=['--disable-gpu','--mute-audio','--disable-background-networking'])
        async def worker():
            passed = 0
            while tasks:
                passed += await check(browser,*tasks.pop())
            return passed
        passed = sum(await asyncio.gather(*(worker() for _ in range(5))))
        await browser.close()
    print(f'{passed}/{total} ouvertures avec un seul compteur attendu')
    if passed != total:
        sys.exit(1)

if __name__ == '__main__':
    asyncio.run(main())
