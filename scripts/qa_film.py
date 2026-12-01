"""Film QA gate — run AFTER a render, BEFORE delivery.

Usage:
    python scripts/qa_film.py out/final.mp4

Produces check_film.jpg: one frame every 4 seconds, labelled, so every shot
can be judged against the narration at that second.
"""
import os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

V = sys.argv[1] if len(sys.argv) > 1 else "out/final.mp4"
STEP = int(sys.argv[2]) if len(sys.argv) > 2 else 4
OUT = "check_film.jpg"

dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "csv=p=0", V], capture_output=True, text=True).stdout.strip())

pts = list(range(2, int(dur) - 1, STEP))
tw, th = 380, 214
cols = 6
rows = (len(pts) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + 15)), (8, 8, 8))
d = ImageDraw.Draw(sheet)
tmp = "_qa_tmp.jpg"
black = []

for i, t in enumerate(pts):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", V,
                    "-frames:v", "1", "-vf", f"scale={tw}:{th}", tmp], check=False)
    if not os.path.exists(tmp):
        continue
    im = Image.open(tmp).convert("RGB")
    sheet.paste(im, ((i % cols) * tw, (i // cols) * (th + 15)))
    d.text(((i % cols) * tw + 3, (i // cols) * (th + 15) + th + 1), f"{t}s", fill=(235, 235, 235))
    a = np.asarray(im.convert("L"), dtype=float)
    if a.mean() < 3:
        black.append(t)

sheet.save(OUT, quality=84)
os.remove(tmp) if os.path.exists(tmp) else None

print(f"duration {dur:.1f}s · {len(pts)} frames -> {OUT}")
print(f"fully black frames: {len(black)}" + (f" at {black}" if black else ""))
print("\nNow OPEN the sheet and check every frame against the words spoken at that second.")
