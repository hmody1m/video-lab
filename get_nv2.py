import urllib.request, os, sys, time

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
UA = {"User-Agent": "FilmResearchBot/1.0 (personal non-commercial project; contact hmody@local)"}
OUT = r"C:\film\public\nv"

files = [
    ("jensen.jpg", "https://upload.wikimedia.org/wikipedia/commons/c/c8/Jensen_Huang_Stanford_2026-04-30_010_%28cropped%29.jpg"),
    ("hq.jpg", "https://upload.wikimedia.org/wikipedia/commons/0/0f/NVIDIA_Headquarters.jpg"),
    ("h100.png", "https://upload.wikimedia.org/wikipedia/commons/d/d4/NVIDIA_H100_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_011.png"),
]

for name, url in files:
    for attempt in range(3):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read()
            if len(data) < 5000:
                raise RuntimeError("small")
            open(os.path.join(OUT, name), "wb").write(data)
            print("ok", name, round(len(data) / 1e6, 2), "MB")
            break
        except Exception as e:
            print("retry", name, type(e).__name__, str(e)[:100])
            time.sleep(8)
    time.sleep(5)
