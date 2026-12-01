"""Build real-video clip library from Coverr, matching on tags/title not just query."""
import json, os, subprocess, sys, time, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
OUT = r"C:\film\public\clips"
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0"}

# name -> (query, required tag words any-of)
WANTS = {
    "candle":        ("candle", ["candle", "candles", "flame", "wax"]),
    "fireplace":     ("fireplace", ["fireplace", "chimney", "hearth", "fire"]),
    "fire_close":    ("fire", ["fire", "flame", "flames", "burning", "bonfire"]),
    "book_pages":    ("book", ["book", "pages", "reading", "library"]),
    "palace":        ("palace", ["palace", "castle", "chateau", "versailles", "mansion"]),
    "cathedral":     ("cathedral", ["cathedral", "church", "basilica", "chapel", "abbey"]),
    "statue":        ("statue", ["statue", "sculpture", "marble", "bust"]),
    "crowd":         ("crowd", ["crowd", "people", "concert", "protest", "audience"]),
    "rain":          ("rain", ["rain", "rainy", "raindrops", "storm"]),
    "smoke":         ("smoke", ["smoke", "fog", "mist", "steam"]),
    "coins":         ("coins", ["coin", "coins", "gold", "money", "treasure"]),
    "writing":       ("writing", ["writing", "handwriting", "pen", "paper", "notebook"]),
    "map":           ("map", ["map", "atlas", "globe"]),
    "dark_portrait": ("portrait", ["portrait", "man", "face", "shadow"]),
    "street_night":  ("street night", ["street", "night", "city", "lights"]),
    "drone_mountain": ("mountain drone", ["mountain", "drone", "aerial", "peaks"]),
    "drone_city":    ("city drone", ["city", "drone", "aerial", "skyline"]),
    "forest":        ("forest", ["forest", "trees", "woods"]),
    "ocean":         ("ocean", ["ocean", "sea", "waves", "water"]),
    "sky_clouds":    ("clouds", ["clouds", "sky", "cloudy", "storm"]),
    "crown_jewel":   ("jewelry gold", ["jewelry", "jewellery", "gold", "ring", "gem"]),
    "silk":          ("fabric", ["fabric", "silk", "cloth", "textile"]),
    "ink":           ("ink", ["ink", "paint", "watercolor", "liquid"]),
    "window_light":  ("window light", ["window", "light", "sunlight", "curtain"]),
    "chess":         ("chess", ["chess", "board game", "checkers"]),
    "old_building":  ("old building", ["old", "historic", "ancient", "ruins", "architecture"]),
}


def api(q, page=1):
    url = "https://coverr.co/api/videos?" + urllib.parse.urlencode({"page": page, "query": q})
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=40))
        except Exception:
            time.sleep(3 * (attempt + 1))
    return {}


def tags_of(h):
    t = [x.lower() for x in (h.get("tags") or [])]
    t.append((h.get("title") or "").lower())
    return " | ".join(t)


def pick(hits, words, used):
    scored = []
    for h in hits:
        if h.get("is_premium") or h.get("is_vertical"):
            continue
        try:
            dur = float(h.get("duration") or 0)
        except Exception:
            continue
        if dur < 5 or dur > 30:
            continue
        blob = tags_of(h)
        score = sum(1 for w in words if w in blob)
        if score == 0:
            continue
        slug = h.get("base_filename")
        if not slug or slug in used:
            continue
        scored.append((score, slug, dur, h.get("title", "")))
    scored.sort(key=lambda x: -x[0])
    return scored[0] if scored else None


def dl(slug, dest):
    url = f"https://cdn.coverr.co/videos/{slug}/1080p.mp4"
    subprocess.run(["curl", "-sL", "--max-time", "180", "-H", "User-Agent: Mozilla/5.0", "-o", dest, url], check=False)
    return os.path.exists(dest) and os.path.getsize(dest) > 100_000


manifest = {}
used = set()
for name, (q, words) in WANTS.items():
    dest = os.path.join(OUT, name + ".mp4")
    full = os.path.join(OUT, name + "_full.mp4")
    if os.path.exists(dest) and os.path.getsize(dest) > 100_000:
        manifest[name] = {"slug": "cached", "query": q}
        print(name, "cached")
        continue
    d = api(q)
    p = pick(d.get("hits", []), words, used)
    if not p:
        # second page fallback
        d = api(q, 2)
        p = pick(d.get("hits", []), words, used)
    if not p:
        print(name, "NO HIT")
        continue
    score, slug, dur, title = p
    used.add(slug)
    if not dl(slug, full):
        print(name, "DL FAIL")
        continue
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "0.5", "-i", full, "-t", "6",
                    "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080",
                    "-r", "25", "-an", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", dest], check=False)
    os.remove(full)
    size = os.path.getsize(dest) if os.path.exists(dest) else 0
    manifest[name] = {"slug": slug, "query": q, "title": title, "dur": dur, "score": score, "bytes": size}
    print(f"{name} OK {size/1048576:.1f}MB score={score} | {title[:55]}")
    time.sleep(1.2)

with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)
print("\nclips:", len(manifest))
