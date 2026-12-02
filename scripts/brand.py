"""Generate web logo assets from the approved master logo (white background PNG).
Usage: python3 scripts/brand.py [brand-source/smarkitals-strategist-logo-original.png]
Requires Pillow. Writes to src/assets/brand/ and src/public/.
"""
import sys, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'brand-source/smarkitals-strategist-logo-original.png')
OUT = os.path.join(ROOT, 'src/assets/brand')
PUB = os.path.join(ROOT, 'src/public')
os.makedirs(OUT, exist_ok=True)
IVORY = (247, 243, 234)
NAVY = (8, 51, 77)

im = Image.open(SRC).convert('RGB')
bbox = im.convert('L').point(lambda v: 255 if v < 235 else 0).getbbox()
pad = 6
crop = im.crop((bbox[0] - pad, bbox[1] - pad, bbox[2] + pad, bbox[3] + pad))

def unwhite(img):
    """White background -> transparency, un-premultiplying colour against white."""
    out = Image.new('RGBA', img.size)
    px = []
    for r, g, b in img.getdata():
        a = max(255 - r, 255 - g, 255 - b)
        if a == 0:
            px.append((0, 0, 0, 0)); continue
        f = a / 255
        un = lambda c: max(0, min(255, round((c - (1 - f) * 255) / f)))
        px.append((un(r), un(g), un(b), a))
    out.putdata(px)
    return out

def is_yellow(r, g, b):
    return r > 150 and g > 100 and b < 120 and r - b > 120

def recolour(img, colour):
    """Every non-yellow pixel takes `colour`, keeping alpha (for dark backgrounds)."""
    out = Image.new('RGBA', img.size)
    out.putdata([(r, g, b, a) if is_yellow(r, g, b) else (*colour, a) for r, g, b, a in img.getdata()])
    return out

def save_h(img, name, h):
    w = round(img.width * h / img.height)
    img.resize((w, h), Image.LANCZOS).save(os.path.join(OUT, name), optimize=True)
    return w, h

clear = unwhite(crop)
light = recolour(clear, IVORY)
sizes = {}
for name, img in [('logo', clear), ('logo-light', light)]:
    sizes[name] = save_h(img, f'{name}.png', 96)        # header/footer @2x (displayed at 48px tall)
    save_h(img, f'{name}-hires.png', 290)                # print / social / downloads

# Square logo on white for structured data and app icons (the master is already square).
im.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'logo-512.png'), optimize=True)

# Favicon: the K and its dot, ivory on brand navy.
# Column range measured from the master: K serif starts at x=607 (r ends at 605); i ends at x=846 (t starts at 850).
kc = im.crop((607, 452, 847, 656)).copy()
kc.paste((255, 255, 255), (0, 515 - 452, 622 - 607, 580 - 452))  # erase the tip of the r beside the K stem (stem starts at x=623)
k = unwhite(kc)
k = recolour(k, IVORY)
side = 512
tile = Image.new('RGBA', (side, side), (*NAVY, 255))
scale = (side * 0.70) / max(k.size)
kk = k.resize((round(k.width * scale), round(k.height * scale)), Image.LANCZOS)
tile.alpha_composite(kk, ((side - kk.width) // 2, (side - kk.height) // 2))
tile.save(os.path.join(OUT, 'icon-512.png'), optimize=True)
tile.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)
tile.resize((48, 48), Image.LANCZOS).save(os.path.join(PUB, 'favicon-48.png'), optimize=True)
tile.resize((32, 32), Image.LANCZOS).convert('RGB').save(os.path.join(PUB, 'favicon.ico'), sizes=[(32, 32), (16, 16)])
print('logo sizes (w,h @2x):', sizes)
