"""Download historical stills from Wikimedia Commons with licence capture.
These become painting/archive stills (moved with Ken Burns) for the film.
"""
import json, os, subprocess, sys, time, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
OUT = r"C:\film\public\archive"
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "research-bot/1.0 (film study; contact: local)"}

# name -> (exact title, fallback search query)
WANTED = {
    # China / rule 4-5
    "china_emperor_kangxi":   ("File:Portrait of the Kangxi Emperor in Court Dress.jpg", "Kangxi Emperor portrait"),
    "china_emperor_qianlong":   ("File:Emperor Qianlong.jpg", "china emperor qianlong"),
    "china_throne_hall":   ("File:Hall of Supreme Harmony, Forbidden City.jpg", "china throne hall"),
    "china_wall":   ("File:Great Wall of China July 2006.JPG", "china wall"),
    "china_army_terracotta":   ("File:Terracotta Army 2.jpg", "china army terracotta"),
    "china_map_qing":   ("File:Qing Dynasty 1820.png", "china map qing"),
    "china_great_wall_old":   ("File:Great Wall of China, c. 1907.jpg", "china great wall old"),
    # America 1800s / rule 5
    "us_circus_1800s":   ("File:P.T. Barnum.jpg", "us circus 1800s"),
    "us_street_1900":   ("File:Ludlow Street 1900.jpg", "us street 1900"),
    "us_crowd_1900":   ("File:Newsboys on a street corner in New York, 1908.jpg", "us crowd 1900"),
    "us_old_map_ny":   ("File:NYC map 1860.jpg", "us old map ny"),
    "us_barnum_poster":   ("File:P.T. Barnum's Greatest Show on Earth poster.jpg", "us barnum poster"),
    # symbols / graphics bases
    "chess_board":   ("File:Chess board opening position.jpg", "chess board"),
    "astrolabe":   ("File:Astrolabe-Persian-18C.jpg", "astrolabe"),
    "ancient_map_world":   ("File:World map 1689.JPG", "ancient map world"),
    "mask_tragedy":   ("File:Tragedy mask.jpg", "mask tragedy"),
    "crown_old":   ("File:Crown of the Holy Roman Empire.jpg", "crown old"),
    "eagle_emblem":   ("File:Roman eagle standard.jpg", "eagle emblem"),
    # byzantine / rule 2
    "byzantine_emperor":   ("File:Emperor Justinian I.jpg", "byzantine emperor"),
    "byzantine_mosaic":   ("File:Justinian mosaic.jpg", "byzantine mosaic"),
    "byzantine_castle":   ("File:Walls of Constantinople.jpg", "byzantine castle"),
    # witnesses
    "louis14":   ("File:Louis XIV of France.jpg", "louis14"),
    "fouquet":   ("File:Fouquet portrait.jpg", "fouquet"),
    "voltaire":   ("File:Voltaire.jpg", "voltaire"),
    "napoleon":   ("File:Napoleon I of France.jpg", "napoleon"),
    "taj_mahal":   ("File:Taj Mahal, Agra, India edit3.jpg", "taj mahal"),
    "persepolis":   ("File:Persepolis relief.jpg", "persepolis"),
}


def _get(url, tries=5):
    for i in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))
        except Exception as e:
            if "429" in str(e) or "403" in str(e):
                time.sleep(6 * (i + 1))
                continue
            raise
    raise RuntimeError("rate limited")


def search_title(query):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "list": "search", "srsearch": query, "srnamespace": 6,
         "srlimit": 1, "format": "json"})
    d = _get(url)
    hits = d.get("query", {}).get("search", [])
    return hits[0]["title"] if hits else None


def info(title):
    params = {"action": "query", "titles": title, "prop": "imageinfo",
              "iiprop": "url|size|extmetadata|mime", "iiurlwidth": "1920", "format": "json"}
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    d = _get(url)
    for _, p in d.get("query", {}).get("pages", {}).items():
        ii = (p.get("imageinfo") or [{}])[0]
        if not ii.get("url"):
            return None
        md = ii.get("extmetadata") or {}
        return {
            "url": ii.get("thumburl") or ii["url"],
            "w": ii.get("width"), "h": ii.get("height"),
            "license": (md.get("LicenseShortName") or {}).get("value", "?"),
            "artist": (md.get("Artist") or {}).get("value", "")[:120],
            "page": ii.get("descriptionurl", ""),
        }
    return None


manifest_path = os.path.join(OUT, "manifest.json")
manifest = json.load(open(manifest_path, encoding="utf-8")) if os.path.exists(manifest_path) else {}
ok = 0
for name, (title, fallback) in WANTED.items():
    dest = os.path.join(OUT, name + ".jpg")
    if os.path.exists(dest) and os.path.getsize(dest) > 30_000:
        print(name, "cached"); continue
    try:
        i = info(title)
    except Exception as e:
        print(name, "ERR", type(e).__name__); time.sleep(4); continue
    if not i:
        try:
            alt = search_title(fallback + " filetype:bitmap")
        except Exception:
            alt = None
        if alt:
            try:
                i = info(alt); title = alt
            except Exception:
                i = None
    if not i:
        print(name, "NOT FOUND:", title); time.sleep(4); continue
    subprocess.run(["curl", "-sL", "--max-time", "120", "-H", "User-Agent: research-bot/1.0",
                    "-o", dest, i["url"]], check=False)
    if not (os.path.exists(dest) and os.path.getsize(dest) > 20_000):
        print(name, "DL FAIL"); continue
    manifest[name] = {**i, "title": title}
    print(f"{name} OK {i['w']}x{i['h']} | {i['license']} | {title[:55]}")
    ok += 1
    time.sleep(2)   # Commons rate limits

json.dump(manifest, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"\ndownloaded {ok}; manifest {len(manifest)}")
