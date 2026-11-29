import json, urllib.request, urllib.parse, sys, time

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
UA = {"User-Agent": "FilmResearchBot/1.0 (personal non-commercial project)"}

def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))

def search(term, n=8, mime=None):
    q = {"action": "query", "generator": "search", "gsrsearch": term, "gsrnamespace": 6,
         "gsrlimit": n, "prop": "imageinfo", "iiprop": "url|mime|size", "format": "json"}
    try:
        d = api(q)
    except Exception as e:
        print("ERR", term, e); return []
    out = []
    for p in (d.get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]
        if mime and mime not in ii["mime"]:
            continue
        out.append((p["title"], ii["url"].split("?")[0], ii["mime"], ii["width"], ii["height"]))
    return out

for term in ["Vaux-le-Vicomte", "Carthage ruins", "Coronation of Napoleon David", "Versailles gardens"]:
    print("\n==", term)
    for t, u, m, w, h in search(term, 8):
        print(f"{w}x{h} {m}\n  {u}")
    time.sleep(2)

print("\n== VIDEOS: Versailles")
for t, u, m, w, h in search("Versailles video", 10, mime="video"):
    print(t, m, u)
print("\n== VIDEOS: Carthage")
for t, u, m, w, h in search("Carthage video", 10, mime="video"):
    print(t, m, u)
