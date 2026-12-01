"""Targeted IA fetch: real documentary/newsreel items chosen by identifier."""
import json, os, subprocess, sys, time, urllib.parse, urllib.request
import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
OUT = r"C:\film\public\clips"
TMP = r"C:\agents\data\assets\archive"
os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
UA = {"User-Agent": "research-bot/1.0"}

ITEMS = {
    "cn_parade_1912":   "ParadeCe1912",                                  # الصين 1912 - موكب
    "cn_people_1940":   "Peopleof1940",                                   # غرب الصين
    "cn_bits_1944":     "6027_Bits_of_China_01_49_44_00",                 # الصين 1944
    "fire_berkeley_1923": "0208_Pathe_Newsreel_Berkeley_Fire_1923_03_08_31_20",
    "fire_lumber":      "Pa2119Lumber",
    "us_news_1945":     "news_parade_of_1945",
    "skid_row_1930s":   "rpsalvationarmyskidrow001",
}


def files_of(ident):
    url = f"https://archive.org/metadata/{ident}"
    d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90))
    return d.get("files", [])


def pick(files):
    c = []
    for f in files:
        n = f.get("name", "")
        if not n.lower().endswith((".mp4", ".ogv", ".webm")):
            continue
        s = int(f.get("size") or 0)
        if 300_000 < s < 120_000_000:
            c.append((s, n))
    c.sort()
    return c[0][1] if c else None


def dl(ident, name, dest):
    url = f"https://archive.org/download/{ident}/{urllib.parse.quote(name)}"
    subprocess.run(["curl", "-sL", "--max-time", "420", "-H", "User-Agent: research-bot/1.0",
                    "-o", dest, url], check=False)
    return os.path.exists(dest) and os.path.getsize(dest) > 100_000


def cut(raw, dest):
    try:
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                    "-of", "csv=p=0", raw], capture_output=True, text=True).stdout.strip())
    except Exception:
        dur = 60
    for frac in (0.35, 0.55, 0.7, 0.2, 0.85):
        start = max(2.0, dur * frac)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(round(start, 1)), "-i", raw, "-t", "6",
                        "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,hue=s=0",
                        "-r", "25", "-an", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast",
                        dest], check=False)
        if not os.path.exists(dest) or os.path.getsize(dest) < 60_000:
            continue
        t1, t2 = os.path.join(TMP, "_a.jpg"), os.path.join(TMP, "_b.jpg")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", dest, "-frames:v", "1", "-vf", "scale=160:90", t1], check=False)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "4", "-i", dest, "-frames:v", "1", "-vf", "scale=160:90", t2], check=False)
        if not (os.path.exists(t1) and os.path.exists(t2)):
            continue
        a = np.asarray(Image.open(t1).convert("L"), dtype=float)
        b = np.asarray(Image.open(t2).convert("L"), dtype=float)
        mot = float(abs(a - b).mean())
        dark = float((a < 35).mean()); bright = float((a > 150).mean())
        if mot < 3 or (dark > 0.72 and bright > 0.004):
            os.remove(dest)
            continue
        return mot
    return 0


mpath = os.path.join(OUT, "manifest.json")
man = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else {}
for name, ident in ITEMS.items():
    dest = os.path.join(OUT, name + ".mp4")
    if os.path.exists(dest) and os.path.getsize(dest) > 60_000:
        print(name, "cached"); continue
    if not os.path.exists(os.path.join(TMP, ident + ".raw")):
        try:
            files = files_of(ident)
        except Exception as e:
            print(name, "meta fail", type(e).__name__); continue
        fname = pick(files)
        if not fname:
            print(name, "no file"); continue
        raw = os.path.join(TMP, ident + ".raw")
        if not dl(ident, fname, raw):
            print(name, "dl fail"); continue
    else:
        raw = os.path.join(TMP, ident + ".raw")
    mot = cut(raw, dest)
    if mot:
        man[name] = {"source": f"https://archive.org/details/{ident}",
                     "license": "Public domain / Prelinger", "motion": round(mot, 1)}
        print(f"{name} OK motion={mot:.1f}")
        try: os.remove(raw)
        except OSError: pass
    else:
        print(name, "rejected (no motion / title card)")
    time.sleep(1)

json.dump(man, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("manifest:", len(man))
