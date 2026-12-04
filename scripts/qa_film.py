"""Film QA gate — run AFTER a render, BEFORE delivery.

Usage:
    python scripts/qa_film.py out/final.mp4 [step_seconds]

Produces check_film.jpg: one frame every `step` seconds, labelled, so every shot
can be judged against the narration at that second.

Also reports four things that were previously missed by eye:

  • truly empty frames   — no pixel above 40. Mean luma alone is a bad test:
                           a full-screen text card on black measures a mean of
                           ~1.6 while carrying 14,000 readable pixels, so the
                           old `mean < 3` rule called it "black" and sent us
                           hunting a bug that did not exist.
  • dead pictures        — a photo frame whose brightest area is still near
                           black: the source was dark and the grade crushed it.
                           This is a real defect the mean test always passes.
  • black stretch        — the longest run of consecutive empty frames, which
                           matters more than the count.
  • flat cards           — a card that is on screen but carries almost no text.
"""
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

V = sys.argv[1] if len(sys.argv) > 1 else "out/final.mp4"
STEP = int(sys.argv[2]) if len(sys.argv) > 2 else 4
OUT = "check_film.jpg"

TW, TH = 380, 214
COLS = 6


def probe_duration(path: str) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True).stdout.strip()
    return float(out)


def grab(t: float, tmp: str, w: int, h: int) -> bool:
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", V,
         "-frames:v", "1", "-vf", f"scale={w}:{h}", tmp],
        capture_output=True)
    return r.returncode == 0 and os.path.exists(tmp)


def main() -> int:
    dur = probe_duration(V)
    pts = list(range(2, max(3, int(dur) - 1), STEP))

    rows = (len(pts) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * TW, rows * (TH + 15)), (8, 8, 8))
    draw = ImageDraw.Draw(sheet)
    tmp = "_qa_tmp.jpg"

    empty: list[int] = []      # genuinely nothing readable on screen
    dead: list[tuple[int, float]] = []   # a picture that is effectively black
    flat_cards: list[int] = []

    for i, t in enumerate(pts):
        if not grab(t, tmp, TW, TH):
            continue
        im = Image.open(tmp).convert("RGB")
        sheet.paste(im, ((i % COLS) * TW, (i // COLS) * (TH + 15)))
        draw.text(((i % COLS) * TW + 3, (i // COLS) * (TH + 15) + TH + 1),
                  f"{t}s", fill=(235, 235, 235))

        a = np.asarray(im.convert("L"), dtype=float)
        lit = int((a > 40).sum())
        lit_pct = lit / a.size * 100

        if lit == 0:
            empty.append(t)
        elif lit_pct < 0.30:
            # something is there, but barely: a crushed picture or a tiny mark
            dead.append((t, round(float(a.mean()), 2)))
        elif lit_pct < 0.55:
            # a very sparse text card — legitimate, but worth eyeballing
            flat_cards.append(t)

    sheet.save(OUT, quality=84)
    if os.path.exists(tmp):
        os.remove(tmp)

    # longest consecutive run of empty samples
    run = best = 0
    for t in pts:
        if t in empty:
            run += 1
            best = max(best, run)
        else:
            run = 0

    print(f"duration {dur:.1f}s · {len(pts)} samples every {STEP}s -> {OUT}")
    print(f"إطارات فارغة تماماً: {len(empty)}"
          + (f"  عند {empty}" if empty else "")
          + (f"  (أطول تتابع {best * STEP}s)" if best else ""))
    if dead:
        print(f"صور ميتة (أصل معتم أو الفلتر قتلها): {len(dead)}")
        for t, m in dead:
            print(f"    {t}s  mean={m}")
    if flat_cards:
        print(f"كروت قليلة المحتوى (راجعها بالعين): {len(flat_cards)}  عند {flat_cards}")
    if not (empty or dead):
        print("لا إطارات فارغة ولا صور ميتة.")

    print("\nالآن افتح الشيت وطابق كل إطار مع الكلمة المسموعة في تلك الثانية.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
