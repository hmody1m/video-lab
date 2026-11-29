import json, urllib.request, urllib.parse, sys, time, os

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
UA = {"User-Agent": "FilmResearchBot/1.0 (personal non-commercial project)"}
OUT = r"C:\film\public\power"

def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))

def first(term, mime="image"):
    d = api({"action": "query", "generator": "search", "gsrsearch": term, "gsrnamespace": 6,
             "gsrlimit": 5, "prop": "imageinfo", "iiprop": "url|mime|size", "format": "json"})
    for p in (d.get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]
        if mime in ii["mime"]:
            return p["title"], ii["url"].split("?")[0], ii["width"], ii["height"]
    return None

targets = [
    ("fouquet.jpg", "Nicolas Fouquet portrait"),
    ("louis14.jpg", "Louis XIV Rigaud portrait"),
    ("prison.jpg", "Pignerol fortress"),
    ("scipio.jpg", "Scipio Africanus"),
    ("notredame.jpg", "Notre-Dame de Paris interior"),
]

for name, term in targets:
    try:
        r = first(term)
        print("\n==", term, "->", r[0] if r else None, r[2:] if r else "")
        if r:
            data = urllib.request.urlopen(urllib.request.Request(r[1], headers=UA), timeout=180).read()
            open(os.path.join(OUT, name), "wb").write(data)
            print("   saved", name, round(len(data) / 1e6, 1), "MB")
    except Exception as e:
        print("ERR", term, type(e).__name__, str(e)[:80])
    time.sleep(4)
