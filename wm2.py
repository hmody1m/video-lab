import json, urllib.request, urllib.parse, os, sys, time

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
UA = {"User-Agent": "FilmResearchBot/1.0 (personal non-commercial project; contact hmody@local)"}
OUT = r"C:\film\public\nv"
os.makedirs(OUT, exist_ok=True)

def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))

def search(term, n=5):
    d = api({"action": "query", "generator": "search", "gsrsearch": term, "gsrnamespace": 6,
             "gsrlimit": n, "prop": "imageinfo", "iiprop": "url|mime|size", "format": "json"})
    out = []
    for p in (d.get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]
        out.append((p["title"], ii["url"].split("?")[0], ii["mime"], ii["width"], ii["height"]))
    return out

for term in ["Jensen Huang", "Nvidia headquarters building", "Nvidia H100 GPU"]:
    print("\n==", term)
    try:
        for t, u, m, w, h in search(term):
            print(f"{w}x{h} {m}\n  {u}")
    except Exception as e:
        print("ERR", e)
    time.sleep(2)
