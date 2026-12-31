"""Generate full-screen CE1 screenshots and keep the linked worksheets in sync."""
import io
import os
import re
import sys
from pathlib import Path
from functools import lru_cache
import subprocess
from concurrent.futures import ThreadPoolExecutor

from PIL import Image
from playwright.sync_api import sync_playwright, expect
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import Paragraph, Table, TableStyle, SimpleDocTemplate, Spacer, PageBreak

ROOT = Path(__file__).resolve().parents[1]
LABELS = {
    'fr': ('La mine aux diamants - CE1 · Fiche', 'Prénom', 'Date',
           'Tables de 2, 3, 4, 5 et 10. Retrouve 20 multiplications. Entoure trois cases voisines et alignées : deux facteurs puis leur produit. Cherche horizontalement, verticalement ou en diagonale, dans les deux sens.',
           'Écris les égalités trouvées :'),
    'en': ('The Diamond Mine - Grade 2 · Worksheet', 'Name', 'Date',
           'Tables of 2, 3, 4, 5 and 10. Find 20 multiplications. Circle three adjacent cells in a straight line: two factors followed by their product. Search horizontally, vertically or diagonally, in either direction.',
           'Write the equations you found:'),
    'es': ('La mina de diamantes - 2.º de Primaria · Ficha', 'Nombre', 'Fecha',
           'Tablas del 2, 3, 4, 5 y 10. Encuentra 20 multiplicaciones. Rodea tres casillas contiguas y alineadas: dos factores y su producto. Busca en horizontal, vertical o diagonal, en ambos sentidos.',
           'Escribe las igualdades encontradas:'),
}


def same_grids(path, grids):
    if not path.exists():
        return False
    pages = PdfReader(path).pages
    if len(pages) != len(grids):
        return False
    for page, grid in zip(pages, grids):
        rows = [line for line in page.extract_text().splitlines()
                if re.fullmatch(r'\s*\d+(?:\s+\d+){0,8}\s*', line)]
        if [int(v) for row in rows for v in row.split()] != grid:
            return False
    return True


def worksheet(lang, grids):
    path = ROOT / f'pdf/mine-diamants-{lang}.pdf'
    path.parent.mkdir(parents=True,exist_ok=True)
    if not path.exists():
        path.write_bytes(artwork("https://bleja972-github-io.pages.dev/pdf/"+path.name))
    if same_grids(path, grids):
        return
    title, name, date, instructions, task = LABELS[lang]
    doc = SimpleDocTemplate(str(path), pagesize=A4, topMargin=25, bottomMargin=25,
                            leftMargin=40, rightMargin=40, title=title, invariant=True)
    heading = getSampleStyleSheet()['Title']
    body = ParagraphStyle('Instructions', fontSize=12, leading=17, spaceAfter=12)
    story = []
    for i, grid in enumerate(grids, 1):
        if i > 1:
            story.append(PageBreak())
        cells = Table([grid[j:j+9] for j in range(0, 81, 9)], colWidths=45, rowHeights=45)
        cells.setStyle(TableStyle([
            ('GRID', (0, 0), (-1, -1), .8, colors.black),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('FONT', (0, 0), (-1, -1), 'Helvetica-Bold', 20),
        ]))
        lines = [[f'{n}. __________________', f'{n+10}. __________________'] for n in range(1, 11)]
        story.extend([Paragraph(f'{title} {i}', heading),
                      Paragraph(f'{name} : ________________________   {date} : ______________', body),
                      Paragraph(instructions, body), cells, Spacer(1, 12), Paragraph(task, body),
                      Table(lines, colWidths=245, rowHeights=17)])
    doc.build(story)
    if not same_grids(path, grids):
        raise ValueError(f'PDF does not match the eight grids: {path}')


def triples(board):
    seen = set()
    for i, a in enumerate(board):
        for step in (1, 9, 10, 8, -1, -9, -10, -8):
            j, k = i + step, i + 2 * step
            if not 0 <= k < 81 or abs(i % 9 - k % 9) > 2:
                continue
            b = board[j]
            key = tuple(sorted((i, j, k)))
            if (max(a, b) <= 10 and {a, b} & {2, 3, 4, 5, 10}
                    and a * b == board[k] and key not in seen):
                seen.add(key)
                yield i, j, k


@lru_cache(maxsize=32)
def artwork(url):
    return subprocess.check_output(['curl', '--fail', '--silent', '--show-error',
                                    '--retry', '3', '--max-time', '30', url])


def capture(browser, lang):
    directory = 'jeux' if lang == 'fr' else f'{lang}/games'
    path = ROOT / directory / 'grille-mystere-ce1/index.html'
    images = sorted(set(re.findall(r'https://bleja972-github-io\.pages\.dev/[\w./-]+\.webp', path.read_text())))
    if len(images) < 5:
        raise ValueError('Missing game artwork')
    with ThreadPoolExecutor(max_workers=5) as pool:
        media = dict(zip(images, pool.map(artwork, images)))
    page = browser.new_page(viewport={'width': 1920, 'height': 1080},
                            reduced_motion='reduce', device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    origin = 'https://mine.test/'
    def serve(route):
        u = route.request.url
        if u == origin:
            return route.fulfill(path=path)
        if u in media:
            return route.fulfill(body=media[u], content_type='image/webp')
        return route.abort()
    page.route('**/*', serve)
    page.goto(origin)
    expect(page.locator('html')).to_have_attribute('lang', re.compile('^' + lang))
    cells = page.locator('#grid button[data-i]')
    expect(cells).to_have_count(81)
    board = page.evaluate("Array.from(document.querySelectorAll('#grid button'), b => parseInt(b.ariaLabel.split(':').pop(), 10))")
    grids = page.evaluate('grids.slice(0,8)')
    if len(grids) != 8 or board != grids[0] or any(len(g) != 81 or len(list(triples(g))) < 20 for g in grids):
        raise ValueError(f'Invalid game boards: {lang}')
    page.evaluate("""urls => Promise.all(urls.map(async url => {
      const img = new Image(); img.src = url; await img.decode();
    }))""", images)
    for count, triple in enumerate(list(triples(board))[:7], 1):
        for index in triple:
            cells.nth(index).click()
        expect(page.locator('#score')).to_have_text(f'{count} / 20')
        page.wait_for_function('!locked && !document.querySelector(".fly")')
    expect(page.locator('#pile img')).to_have_count(7)
    page.mouse.move(1, 1)
    page.evaluate('document.fonts.ready')
    if errors:
        raise RuntimeError(errors)
    frame = Image.open(io.BytesIO(page.screenshot(animations='disabled')))
    target = ROOT / f'assets/catalogue-v2/captures/mine-diamants-{lang}.webp'
    target.parent.mkdir(parents=True, exist_ok=True)
    frame.save(target, quality=94, method=6)
    with Image.open(target) as saved:
        if saved.size != (1920, 1080) or saved.format != 'WEBP':
            raise ValueError(target)
    # The Chinese catalogue has no worksheet link.
    if lang in LABELS:
        expect(page.locator('a.pdf')).to_have_attribute('href', f'https://bleja972-github-io.pages.dev/pdf/mine-diamants-{lang}.pdf')
        worksheet(lang, grids)
    page.close()
    print(f'{lang}: 7/20, 1920x1080, {target.name}', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        for language in sys.argv[1:]:
            capture(browser, language)
        browser.close()
