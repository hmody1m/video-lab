"""Fetch the RIGHT palace images: grand hall / salon interiors for Fouquet's banquet."""
import json, os, subprocess, sys, time, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
OUT = r"C:\film\public\power"
UA = {"User-Agent": "research-bot/1.0 (film study)"}

WANT = {
    "hall_mirrors":   ("File:Galeries des Glaces (Versailles) 2.jpg", "Hall of Mirrors Versailles interior"),
    "hall_banquet":   ("File:Versailles Grand Appartement du Roi - salon d'Apollon.jpg", "Versailles Apollo salon interior"),
    "hall_ceiling":   ("File:Chateau de Vaux-le-Vicomte - Salon.jpg", "Vaux-le-Vicomte grand salon interior"),
    "hall_dining":    ("File:Vaux-le-Vicomte chambre.jpg", "Vaux-le-Vicomte bedroom interior"),
}


def _get(url, tries=5):
    for i in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))
        except Exception as e:
            if "429" in str(e) or "403" in str(e):
                time.sleep(7 * (i + 1)); continue
            raise
    raise RuntimeError("rate limited")


def search(q):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "list": "search", "srsearch": q, "srnamespace": 6, "srlimit": 6, "format": "json"})
    for h in _get(u).get("query", {}).get("search", []):
        if h["title"].lower().endswith((".jpg", ".jpeg", ".png")):
            return h["title"]
    return None


def info(title):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "titles": title, "prop": "imageinfo",
         "iiprop": "url|size|extmetadata", "iiurlwidth": "1920", "format": "json"})
    for _, p in _get(u).get("query", {}).get("pages", {}).items():
        ii = (p.get("imageinfo") or [{}])[0]
        if not ii.get("url"):
            return None
        md = ii.get("extmetadata") or {}
        return {"url": ii.get("thumburl") or ii["url"], "w": ii.get("width"), "h": ii.get("height"),
                "license": (md.get("LicenseShortName") or {}).get("value", "?"), "page": ii.get("descriptionurl", "")}
    return None


mp = os.path.join(OUT, "manifest_extra.json")
man = json.load(open(mp, encoding="utf-8")) if os.path.exists(mp) else {}

for name, (title, q) in WANT.items():
    dest = os.path.join(OUT, name + ".jpg")
    if os.path.exists(dest) and os.path.getsize(dest) > 40_000:
        print(name, "exists"); continue
    t = title
    i = None
    try:
        i = info(t)
    except Exception:
        i = None
    if not i:
        try:
            t = search(q)
        except Exception:
            t = None
        if t:
            try: i = info(t)
            except Exception: i = None
    if not i:
        print(name, "NOT FOUND"); time.sleep(4); continue
    subprocess.run(["curl", "-sL", "--max-time", "120", "-H", "User-Agent: research-bot/1.0", "-o", dest, i["url"]], check=False)
    if not (os.path.exists(dest) and os.path.getsize(dest) > 30_000):
        print(name, "DL FAIL"); continue
    man[name] = {**i, "title": t}
    print(f"{name} OK {i['w']}x{i['h']} | {i['license']} | {t[:60]}")
    time.sleep(3)

json.dump(man, open(mp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("extra manifest:", len(man))
