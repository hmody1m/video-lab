"""Pair every spoken block (no aggressive merging) with 2 frames from its midpoint."""
import json, os, re, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")

VID = sys.argv[1]
SRC = os.path.join(r"C:\agents\ref2", VID + ".mp4")
OUT = os.path.join(r"C:\agents\study\pairs2", VID)
FRM = os.path.join(OUT, "f")
os.makedirs(FRM, exist_ok=True)

def t2s(t):
    h, m, rest = t.split(":")
    return int(h) * 3600 + int(m) * 60 + float(rest.replace(",", "."))

raw = open(os.path.join(r"C:\agents\ref2", VID + ".ar-orig.srt"), encoding="utf-8", errors="replace").read()
blocks = [b for b in raw.split("\n\n") if "-->" in b]
segs = []
for b in blocks:
    ln = b.splitlines()
    a, e = [x.strip() for x in ln[1].split(" --> ")]
    txt = re.sub(r"\s+", " ", " ".join(ln[2:])).strip()
    if txt and txt not in ("[موسيقى]", "همم"):
        segs.append((t2s(a), t2s(e), txt))
segs.sort()

pairs = []
for i, (a, e, txt) in enumerate(segs):
    mid = (a + e) / 2
    fs = []
    for j, t in enumerate([a + 0.2, mid]):
        f = os.path.join(FRM, f"{i:04d}_{j}.jpg")
        if not os.path.exists(f):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(round(t, 2)), "-i", SRC,
                            "-frames:v", "1", "-vf", "scale=426:240", "-q:v", "5", f], check=False)
        if os.path.exists(f):
            fs.append(f)
    pairs.append({"i": i, "start": round(a, 2), "end": round(e, 2), "text": txt, "frames": fs})

json.dump(pairs, open(os.path.join(OUT, "pairs.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

from PIL import Image, ImageDraw
PER, tw, th, txt_h = 10, 426, 240, 30
for s in range(0, len(pairs), PER):
    chunk = pairs[s:s + PER]
    sheet = Image.new("RGB", (tw * 2, (th + txt_h) * len(chunk)), (8, 8, 8))
    d = ImageDraw.Draw(sheet)
    for r, p in enumerate(chunk):
        y = r * (th + txt_h)
        for c, f in enumerate(p["frames"][:2]):
            try:
                sheet.paste(Image.open(f).convert("RGB"), (c * tw, y))
            except Exception:
                pass
        d.text((4, y + th + 6), f'#{p["i"]} {int(p["start"])//60}:{int(p["start"])%60:02d} {p["text"][:80]}', fill=(235, 235, 235))
    sheet.save(os.path.join(OUT, f"sheet_{s//PER:02d}.jpg"), quality=82)
print(VID, "blocks:", len(pairs), "sheets:", (len(pairs) + PER - 1) // PER)
