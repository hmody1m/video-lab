"""Asset QA gate — run BEFORE every render.

Usage:
    python scripts/check_assets.py src/Film180v5.tsx

Produces a contact sheet of every still used by the composition so a human can
look at it and catch:
  - wrong content (a file named "fireworks_big" that was actually a child with a flag)
  - rotated images (cato.jpg was 90 degrees off in the original file)
  - portraits that would be cropped because they are missing from PORTRAITS
"""
import os, re, sys
from PIL import Image, ImageDraw

SRC = sys.argv[1] if len(sys.argv) > 1 else "src/Film180v5.tsx"
PUB = "public"
OUT = "check_assets.jpg"
PORTRAIT_AR = 0.85

code = open(SRC, encoding="utf-8").read()

# --- what the composition actually uses
assets = sorted(set(re.findall(r'src:\s*"([^"]+)"', code)))
stills = [a for a in assets if a.startswith(("archive/", "paint/", "power/", "library/"))]

# --- what the composition declares as portraits
m = re.search(r"PORTRAITS\s*=\s*new Set\(\[(.*?)\]\)", code, re.S)
declared = set(re.findall(r'"([^"]+)"', m.group(1))) if m else set()

rows = []
for a in stills:
    p = os.path.join(PUB, a)
    if not os.path.exists(p):
        rows.append((a, None, "MISSING", False))
        continue
    im = Image.open(p)
    w, h = im.size
    ar = w / h
    is_portrait = ar < PORTRAIT_AR
    handled = a in declared
    rows.append((a, (w, h), "portrait" if is_portrait else "wide", handled))

tw, th = 300, 300
cols = 7
rows_n = (len(rows) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows_n * (th + 18)), (8, 8, 8))
d = ImageDraw.Draw(sheet)

problems = []
for i, (a, size, kind, handled) in enumerate(rows):
    x0, y0 = (i % cols) * tw, (i // cols) * (th + 18)
    if size is None:
        d.text((x0 + 4, y0 + 4), f"MISSING {a}", fill=(255, 80, 80))
        problems.append(f"MISSING: {a}")
        continue
    im = Image.open(os.path.join(PUB, a)).convert("RGB")
    im.thumbnail((tw - 8, th - 8))
    sheet.paste(im, (x0 + (tw - im.width) // 2, y0 + (th - im.height) // 2))
    label = f"{os.path.basename(a)[:24]} {size[0]}x{size[1]}"
    if kind == "portrait":
        label += " [P]" if handled else " [P!]"
        if not handled:
            problems.append(f"PORTRAIT NOT IN PORTRAITS SET (will be cropped): {a}")
    d.text((x0 + 3, y0 + th + 2), label, fill=(235, 235, 235))

sheet.save(OUT, quality=82)
print(f"wrote {OUT} · {len(stills)} stills · {len(declared)} declared portraits")

if problems:
    print("\nATTENTION:")
    for p in problems:
        print("  -", p)
else:
    print("\nNo structural problems. Now OPEN the sheet and verify CONTENT and ORIENTATION by eye.")
