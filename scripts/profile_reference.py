"""Per-second visual profile of the reference: darkness, brightness, edge density, motion.
Detects: black card w/ text, dark scene, bright scene, fast motion, static image.
"""
import io, json, subprocess, sys
import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
SRC = r"C:\agents\ref\D65JhH_YV3w.webm"
W, H = 240, 135


def frame(t):
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", SRC, "-frames:v", "1",
                        "-vf", f"scale={W}:{H}", "-f", "image2pipe", "-vcodec", "png", "-"],
                       capture_output=True)
    if not p.stdout:
        return None
    return np.asarray(Image.open(io.BytesIO(p.stdout)).convert("L"), dtype=np.float32)


def edges(a):
    gx = np.abs(np.diff(a, axis=1)).mean()
    gy = np.abs(np.diff(a, axis=0)).mean()
    return gx + gy


prof = []
prev = None
for t in range(0, 1366, 2):
    a = frame(t)
    if a is None:
        continue
    luma = float(a.mean())
    dark = float((a < 30).mean())
    bright = float((a > 195).mean())
    e = edges(a)
    mot = float(np.abs(a - prev).mean()) if prev is not None else 0.0
    prev = a

    # text on black: mostly dark frame, some very bright pixels, low overall edge (text is sparse)
    if dark > 0.72 and bright > 0.004:
        kind = "text-on-dark"
    elif dark > 0.9:
        kind = "black"
    elif mot < 0.9 and e < 4.5:
        kind = "static-image"
    elif mot < 4.0:
        kind = "slow-scene"
    elif mot < 14.0:
        kind = "live"
    else:
        kind = "fast"
    prof.append({"t": t, "luma": round(luma, 1), "dark": round(dark * 100),
                 "bright": round(bright * 100, 2), "edge": round(float(e), 2),
                 "mot": round(mot, 2), "kind": kind})

with open(r"C:\agents\ref\profile_ref.json", "w", encoding="utf-8") as f:
    json.dump(prof, f)

from collections import Counter
c = Counter(p["kind"] for p in prof)
tot = len(prof) * 2
print("sampled seconds:", tot)
for k, v in c.most_common():
    print(f"{k:14s} {v*2:5d}s  {v*2/tot*100:5.1f}%")

# contiguous runs of text-on-dark
runs, cur = [], None
for p in prof:
    if p["kind"] == "text-on-dark":
        cur = [p["t"], p["t"]] if cur is None else [cur[0], p["t"]]
    elif cur:
        runs.append(tuple(cur)); cur = None
if cur:
    runs.append(tuple(cur))
print("\ntext-on-dark runs (>=2s):", len([r for r in runs if r[1] - r[0] >= 2]))
print([r for r in runs if r[1] - r[0] >= 4])
