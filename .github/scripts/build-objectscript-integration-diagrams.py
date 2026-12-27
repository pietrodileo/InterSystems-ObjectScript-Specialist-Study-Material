"""Render the integration's three original teaching figures (requires Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / 'ObjectScript Study Pack'
FONT = '/System/Library/Fonts/Supplemental/Arial.ttf'
if not Path(FONT).exists():
    FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
MONO = str(ROOT / 'tutor/vendor/DejaVuSansMono.ttf')
INK, BLUE, GREEN, ORANGE = '#19364a', '#dceefa', '#dcf1e7', '#fff0d9'

def figure(title, subtitle):
    im = Image.new('RGB', (1536, 1024), '#f6f9fc')
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((36, 34, 1500, 990), radius=25, fill='white', outline='#d0dce5', width=3)
    size = 43
    while d.textlength(title, font=ImageFont.truetype(FONT, size)) > 1384:
        size -= 1
    d.text((76, 65), title, font=ImageFont.truetype(FONT, size), fill=INK)
    d.text((76, 128), subtitle, font=ImageFont.truetype(FONT, 26), fill=INK)
    return im, d

def box(d, xy, title, lines, color=BLUE):
    d.rounded_rectangle(xy, radius=18, fill=color)
    x, y = xy[0]+25, xy[1]+20
    d.text((x,y), title, font=ImageFont.truetype(FONT,31), fill=INK)
    for i, line in enumerate(lines):
        d.text((x,y+53+42*i),line,font=ImageFont.truetype(MONO,25),fill=INK)

def arrow(d, x, y, length=65):
    d.line((x,y,x+length,y),fill=INK,width=5)
    d.polygon([(x+length,y),(x+length-15,y-10),(x+length-15,y+10)],fill=INK)

strings=PACK/'T4 - Functions & APIs/T4.3 - Manipulates Strings'
monitor=PACK/'T5 - Error Handling/T5.1 - Uses Troubleshooting Tools'
im,d=figure('Numbered message placeholders', 'T4.3 | A placeholder number selects an argument, wherever the slot occurs.')
box(d,(76,195,1460,330),'Template', ['My name is %1 and I am a %2'])
box(d,(76,375,710,550),'Argument 1 -> every %1', ['name = "Mario"'],GREEN)
box(d,(826,375,1460,550),'Argument 2 -> every %2', ['role = "Student"'],ORANGE)
d.line((380,333,380,370),fill=INK,width=5); d.line((1130,333,1130,370),fill=INK,width=5)
box(d,(76,595,1460,740),'Formatted result', ['My name is Mario and I am a Student'])
box(d,(76,785,1460,925),'Repeated slot: %1 / %2 / %1', ['Mario / Student / Mario'],GREEN)
im.save(strings/'worked-placeholder-values.png',optimize=True)
im,d=figure('Replacement: three different coordinate systems', 'T4.3 | Read argument names before predicting the returned string.')
box(d,(76,192,1460,405),'$CHANGE: occurrence-based; original prefix stays', ['Input:   cat cat cat cat', 'Args:    occurrences=1, begin=2', 'Output:  cat dog cat cat'],GREEN)
box(d,(76,437,1460,650),'$REPLACE: character-based; earlier prefix is excluded', ['Input:   cat cat cat cat', 'Args:    start=5, count=1', 'Output:  dog cat cat'],ORANGE)
box(d,(76,682,1460,895),'$TRANSLATE: independent character mapping', ['Input:   abcabc', 'Map:     a -> X, b -> Y, c unchanged', 'Output:  XYcXYc'],BLUE)
d.text((90,929),'One replacement limit does not mean the same argument position in both functions.',font=ImageFont.truetype(FONT,25),fill=INK)
im.save(strings/'worked-replacement-coordinates.png',optimize=True)
im,d=figure('Native IRIS metrics to a historical dashboard', 'T5.1 | Arrows show metric data flow; clients send requests in the reverse direction.')
box(d,(76,200,478,430),'InterSystems IRIS', ['Produces metrics', 'Native REST API'],BLUE)
arrow(d,493,310,45)
box(d,(554,200,972,430),'Prometheus', ['Scrapes every 15s', 'Stores time series'],GREEN)
arrow(d,988,310,45)
box(d,(1050,200,1460,430),'Grafana', ['Queries Prometheus', 'Displays dashboards'],ORANGE)
box(d,(76,475,1460,610),'Scrape request: Prometheus -> IRIS', ['GET /api/monitor/metrics'])
box(d,(76,650,1460,785),'Dashboard query: Grafana -> Prometheus', ['PromQL selects stored time series'],GREEN)
d.text((94,834),'Counter: completed imports (cumulative; may reset)',font=ImageFont.truetype(FONT,29),fill=INK)
d.text((94,883),'Gauge: imports waiting now (can increase or decrease)',font=ImageFont.truetype(FONT,29),fill=INK)
d.text((94,935),'Standard metrics need no custom REST API. Configure routing and access for your site.',font=ImageFont.truetype(FONT,25),fill=INK)
im.save(monitor/'worked-monitoring-pipeline.png',optimize=True)
