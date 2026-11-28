from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import io

names = ['etre-avoir-aller', 'huit-verbes-present', 'futur', 'imparfait', 'passe-compose']
root = Path(__file__).resolve().parents[1]
captures = root / 'assets/catalogue-v2/captures'
with sync_playwright() as p:
    browser = p.chromium.launch()
    for name in names:
        slug = 'mission-conjugaison-' + name
        page = browser.new_page(viewport={'width': 1280, 'height': 1000}, device_scale_factor=1, reduced_motion='reduce')
        page.goto((root / 'jeux' / slug / 'index.html').as_uri())
        page.locator('#sound').click()
        page.locator('[data-level="3"]').click()
        for _ in range(3):
            answer = page.evaluate("typeof conjugated === 'function' ? conjugated(series[pos].v,series[pos].i,series[pos].g) : forms[series[pos].v][series[pos].i]")
            page.locator('#answer').fill(answer)
            page.locator('#check').click()
            page.locator('#next').click()
        assert 'Question 4 /' in page.locator('#progress').inner_text()
        assert page.locator('#choices button').count() > 0
        page.locator('#answer').blur()
        data = page.screenshot(full_page=True, animations='disabled')
        Image.open(io.BytesIO(data)).convert('RGB').save(captures / (slug + '.webp'), 'WEBP', quality=88, method=6)
        page.close()
    browser.close()

# Replace only the five exact image references, preserving the original SVGs.
for path in root.rglob('*'):
    if not path.is_file() or '.git' in path.parts or path.suffix not in {'.html','.json','.js','.xml'}:
        continue
    old = path.read_text(encoding='utf-8')
    new = old
    for name in names:
        slug = 'mission-conjugaison-' + name
        new = new.replace(slug + '.svg', slug + '.webp')
    if new != old:
        path.write_text(new, encoding='utf-8')
