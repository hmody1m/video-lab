import json, urllib.request, urllib.parse, os, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
OUT = r"C:\film\public\nv"
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "film-research/1.0 (personal project)"}

def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))

def search(term, n=6):
    d = api({"action": "query", "generator": "search", "gsrsearch": term, "gsrnamespace": 6,
             "gsrlimit": n, "prop": "imageinfo", "iiprop": "url|mime|size", "format": "json"})
    out = []
    for p in (d.get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]
        out.append((p["title"], ii["url"], ii["mime"], ii["width"], ii["height"]))
    return out

for term in ["Nvidia logo", "Nvidia H100", "GeForce 256"]:
    print("\n==", term)
    for t, u, m, w, h in search(term):
        print(f"{w}x{h} {m} {t}\n  {u}")
