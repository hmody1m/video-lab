import urllib.request, time, os, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
OUT = r"C:\film\public\nv"
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "FilmResearchBot/1.0 (personal non-commercial project; contact: hmody@local)"}

files = [
    ("logo.svg", "https://upload.wikimedia.org/wikipedia/commons/a/a4/NVIDIA_logo.svg"),
    ("hq.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/NVIDIA_Headquarters.jpg/1600px-NVIDIA_Headquarters.jpg"),
    ("h100.png", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/NVIDIA_H100_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_002.png/1600px-NVIDIA_H100_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_002.png"),
]

for name, url in files:
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=UA)
            data = urllib.request.urlopen(req, timeout=90).read()
            if len(data) < 200:
                raise RuntimeError("too small")
            open(os.path.join(OUT, name), "wb").write(data)
            print("ok", name, len(data))
            break
        except Exception as e:
            print("retry", name, type(e).__name__, str(e)[:80])
            time.sleep(6)
    time.sleep(4)
