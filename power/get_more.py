import json, urllib.request, urllib.parse, sys, time, os

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
UA = {"User-Agent": "FilmResearchBot/1.0 (personal non-commercial project; contact hmody@local)"}
OUT = r"C:\film\public\paint"


def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    for a in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))
        except Exception as e:
            print("  api", a, type(e).__name__)
            time.sleep(10 * (a + 1))
    return {}


def grab(name, terms):
    dst = os.path.join(OUT, name)
    if os.path.exists(dst) and os.path.getsize(dst) > 200000:
        print("skip", name)
        return
    for term in terms:
        d = api({"action": "query", "generator": "search", "gsrsearch": term, "gsrnamespace": 6,
                 "gsrlimit": 8, "prop": "imageinfo", "iiprop": "url|mime|size",
                 "iiurlwidth": 2200, "format": "json"})
        cands = []
        for p in (d.get("query", {}).get("pages", {}) or {}).values():
            ii = p["imageinfo"][0]
            if ii["mime"] not in ("image/jpeg", "image/png") or ii["width"] < 1100:
                continue
            cands.append((ii["width"] * ii["height"], p["title"], ii.get("thumburl") or ii["url"]))
        cands.sort(reverse=True)
        for c in cands[:2]:
            print("  try", name, "<-", c[1][:85])
            for a in range(2):
                try:
                    data = urllib.request.urlopen(urllib.request.Request(c[2], headers=UA), timeout=150).read()
                    if len(data) < 100000:
                        raise ValueError("small")
                    open(dst, "wb").write(data)
                    print("   saved", round(len(data) / 1e6, 1), "MB")
                    return
                except Exception as e:
                    print("    dl", a, type(e).__name__)
                    time.sleep(18)
        time.sleep(8)


grab("orchestra.jpg", ["Honthorst The Concert painting", "baroque concert painting musicians"])
grab("pope.jpg", ["Pope Pius VII portrait", "Pius VII painting"])
grab("arrest.jpg", ["Arrest Scene from Musketeers Life Willems", "arrest musketeers painting"])
print("DONE")
