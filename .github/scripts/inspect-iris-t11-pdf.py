"""Inspect the existing worker's chapter preview; no alternate PDF template."""
from pathlib import Path
import json
from pypdf import PdfReader
import pypdfium2 as pdfium
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2]
review = root / 'IRIS Development Professional Study Pack/T1 - Architecture/T1.1 - Determines Database Storage Strategy/editorial-review'
source = review / 'iris-dev-t1.1-study.pdf'
reader = PdfReader(source)
texts = [page.extract_text() for page in reader.pages]
text = '\n\f\n'.join(texts)
assert len(reader.pages) > 10
for marker in ['Selects databases for namespaces', 'Designs secure REST access', 'Italy', '114.4', 'Chapter summary', 'Key Points', 'Detailed Notes']:
    assert marker in text, marker
assert text.count('Key Points') == 10
links = sum(1 for p in reader.pages for a in p.get('/Annots', []) if a.get_object().get('/A', {}).get('/URI'))
assert links > 20
doc = pdfium.PdfDocument(str(source))
width, thumb_height = 300, 450
sheet = Image.new('RGB', (width * 4, thumb_height * ((len(doc) + 3) // 4)), '#dce4e4')
draw = ImageDraw.Draw(sheet)
for i in range(len(doc)):
    page = doc[i]
    bitmap = page.render(scale=1.4)
    im = bitmap.to_pil().convert('RGB')
    if i + 1 in [1, 4, 5, 9, 11, 16, 24, 31]:
        im.save(review / f'pdf-page-{i + 1:02}.png')
    im.thumbnail((288, 420))
    left, top = (i % 4) * width + 6, (i // 4) * thumb_height + 22
    sheet.paste(im, (left, top))
    draw.text((left, top - 18), f'Page {i + 1}', fill='#173735')
    bitmap.close()
    page.close()
sheet.save(review / 'pdf-contact-sheet.png')
doc.close()
(review / 'pdf-text.txt').write_text(text, encoding='utf-8')
result = {'pages': len(reader.pages), 'links': links, 'keyPointSections': 10, 'renderedPages': len(reader.pages), 'visualReview': 'Contact sheet plus representative text, code, table and diagram pages; see report.'}
(review / 'pdf-validation.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
print(json.dumps(result))
