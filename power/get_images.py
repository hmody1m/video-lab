import urllib.request, os, sys, time

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
OUT = r"C:\film\public\power"
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "FilmResearchBot/1.0 (personal non-commercial project)"}

files = [
    ("vaux.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/6c/Vaux_le_vicomte_1.jpg"),
    ("vaux_gardens.jpg", "https://upload.wikimedia.org/wikipedia/commons/4/41/Vaux_le_Vicomte_jardins.jpg"),
    ("carthage.jpg", "https://upload.wikimedia.org/wikipedia/commons/2/2a/Carthage_ruins_with_a_touch_of_nature.jpg"),
    ("napoleon.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/1e/Jacques-Louis_David_-_The_Coronation_of_Napoleon_%281805-1807%29.jpg"),
]

for name, url in files:
    p = os.path.join(OUT, name)
    if os.path.exists(p) and os.path.getsize(p) > 10000:
        print("skip", name, round(os.path.getsize(p) / 1e6, 1), "MB")
        continue
    for attempt in range(3):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read()
            open(p, "wb").write(data)
            print("ok", name, round(len(data) / 1e6, 1), "MB")
            break
        except Exception as e:
            print("retry", name, type(e).__name__, str(e)[:80])
            time.sleep(6)
    time.sleep(3)
