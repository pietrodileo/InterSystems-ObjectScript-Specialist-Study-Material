"""Verify native card pixels, page bounds and rendering in the existing full export."""
from pathlib import Path
import hashlib
import json
from pypdf import PdfReader
import pypdfium2 as pdfium
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2]
chapter = root / 'IRIS Development Professional Study Pack/T1 - Architecture/T1.1 - Determines Database Storage Strategy'
review = chapter / 'visual-card-review'
manifest = json.loads((chapter / 'visual-card-sources/cards.json').read_text(encoding='utf-8'))
cards = manifest['cards'] + [manifest['reused']]
def pixels(image):
    return hashlib.sha256(image.convert('RGB').tobytes()).hexdigest()
expected = {pixels(Image.open(chapter / card['file'])): card['id'] for card in cards}
assert len(expected) == 8
reader = PdfReader(review / 'iris-dev-t1.1-full.pdf')
texts = [page.extract_text() for page in reader.pages]
assert '\n'.join(texts).count('Key Points') == 10
found = {}
for number, page in enumerate(reader.pages, 1):
    for image in page.images:
        card_id = expected.get(pixels(image.image))
        if card_id:
            found.setdefault(card_id, []).append(number)
assert set(found) == set(range(1, 9)), found
assert all(len(pages) == 1 for pages in found.values()), found
doc = pdfium.PdfDocument(str(review / 'iris-dev-t1.1-full.pdf'))
sheet = Image.new('RGB', (1200, 450 * ((len(doc) + 3) // 4)), '#dce4ef')
draw = ImageDraw.Draw(sheet)
bounds_checked = 0
for i in range(len(doc)):
    page = doc[i]
    width, height = page.get_size()
    for obj in page.get_objects(filter=[pdfium.raw.FPDF_PAGEOBJ_IMAGE]):
        x1, y1, x2, y2 = obj.get_bounds()
        assert x1 >= -0.5 and y1 >= -0.5 and x2 <= width + 0.5 and y2 <= height + 0.5
        pxw, pxh = obj.get_px_size()
        if (pxw, pxh) == (1536, 1024):
            assert abs((x2 - x1) / (y2 - y1) - 1.5) < 0.02
        bounds_checked += 1
    bitmap = page.render(scale=1.5)
    image = bitmap.to_pil().convert('RGB')
    if i + 1 in {p for pages in found.values() for p in pages}:
        image.save(review / f'pdf-card-page-{i + 1:02}.png')
    image.thumbnail((288, 420))
    left, top = (i % 4) * 300 + 6, (i // 4) * 450 + 22
    sheet.paste(image, (left, top))
    draw.text((left, top - 18), f'Page {i + 1}', fill='#0B1946')
    bitmap.close()
    page.close()
sheet.save(review / 'pdf-contact-sheet.png')
doc.close()
(review / 'pdf-text.txt').write_text('\n\f\n'.join(texts), encoding='utf-8')
result = {'pages': len(reader.pages), 'renderedPages': len(reader.pages), 'cardPages': found,
          'cardsEmbeddedWithExactSourcePixels': 8, 'imageBoundsChecked': bounds_checked,
          'keyPointSections': 10, 'aspectRatiosPreserved': True}
(review / 'pdf-validation.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps(result))
