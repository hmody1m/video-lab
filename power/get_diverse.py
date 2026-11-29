import json, urllib.request, urllib.parse, sys, time, os

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
UA = {"User-Agent": "FilmResearchBot/1.0 (personal non-commercial project; contact hmody@local)"}
OUT = r"C:\film\public\power"

def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))

def pick(term):
    d = api({"action": "query", "generator": "search", "gsrsearch": term, "gsrnamespace": 6,
             "gsrlimit": 8, "prop": "imageinfo", "iiprop": "url|mime|size", "format": "json"})
    best = None
    for p in (d.get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]
        if ii["mime"].startswith("image/") and ii["width"] >= 1200:
            if best is None or ii["width"] * ii["height"] > best[3]:
                best = (p["title"], ii["url"].split("?")[0], ii["mime"], ii["width"] * ii["height"], ii["width"], ii["height"])
    return best

targets = [
    ("vaux_interior.jpg", "Vaux-le-Vicomte interior salon"),
    ("versailles_hall.jpg", "Hall of Mirrors Versailles"),
    ("notredame_ext.jpg", "Notre-Dame de Paris facade west"),
    ("napoleon_portrait.jpg", "Napoleon Crossing the Alps David"),
    ("carthage_byrsa.jpg", "Carthage Byrsa ruins"),
    ("roman_bust.jpg", "Cato the Elder bust"),
    ("vaux_aerial.jpg", "Vaux-le-Vicomte aerial view"),
    ("crown.jpg", "Napoleon crown coronation regalia"),
]

for name, term in targets:
    try:
        r = pick(term)
        print("\n==", term, "->", r[0] if r else None, (r[4], r[5]) if r else "")
        if r:
            data = urllib.request.urlopen(urllib.request.Request(r[1], headers=UA), timeout=180).read()
            open(os.path.join(OUT, name), "wb").write(data)
            print("   saved", name, round(len(data) / 1e6, 1), "MB")
    except Exception as e:
        print("ERR", term, type(e).__name__, str(e)[:80])
    time.sleep(7)
