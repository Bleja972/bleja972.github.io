from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import io
root = Path(__file__).resolve().parents[1]
games = [('droite-numerique-t-rex-cp','droite-t-rex-cp'),('droite-numerique-t-rex-anime-cp','droite-t-rex-anime-cp'),('droite-numerique-t-rex-ce1','droite-t-rex-ce1')]
with sync_playwright() as p:
    browser = p.chromium.launch()
    for game, name in games:
        page = browser.new_page(viewport={'width':1280,'height':900},device_scale_factor=1)
        page.goto((root/'jeux'/game/'index.html').as_uri())
        page.locator('[data-level="0"]').click()
        for i in range(2):
            target = str(page.evaluate('questions[index].target'))
            if game.endswith('ce1'):
                page.locator('#response').fill(target)
                page.locator('#validate').click()
            else:
                page.locator('#answers button').filter(has_text=__import__('re').compile('^'+target+'$')).click()
            page.locator('#next').click()
        assert page.locator('#game').is_visible()
        assert page.locator('#axis svg').count() > 0
        assert '3 /' in page.locator('#counter').inner_text()
        assert page.locator('#score').inner_text().strip() == '2'
        page.evaluate('document.activeElement.blur()')
        page.wait_for_timeout(500)
        data = page.screenshot(full_page=True)
        Image.open(io.BytesIO(data)).convert('RGB').save(root/'assets/catalogue-v2/captures'/(name+'.webp'), 'WEBP',quality=88,method=6)
        page.close()
    browser.close()
for path in root.rglob('*'):
    if not path.is_file() or '.git' in path.parts or path.suffix not in {'.html','.json','.js','.xml'}:
        continue
    old = path.read_text(encoding='utf-8')
    new = old
    for _, name in games:
        new = new.replace(name+'.svg',name+'.webp')
    if new != old:
        path.write_text(new,encoding='utf-8')
