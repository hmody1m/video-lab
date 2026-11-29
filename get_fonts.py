import re, os, urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
OUT = r"C:\film\public\fonts"
CSS = r"C:\film\src\fonts.css"
os.makedirs(OUT, exist_ok=True)

FAMS = ["Cairo:wght@400;700", "IBM+Plex+Sans+Arabic:wght@400;600", "Space+Grotesk:wght@500;700"]

def fetch(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=30).read().decode()

lines = []
for q in FAMS:
    css = fetch(f"https://fonts.googleapis.com/css2?family={q}&display=swap")
    family = re.search(r"font-family:\s*'([^']+)'", css).group(1)
    blocks = re.findall(r"/\*\s*([a-z\-]+)\s*\*/\s*(@font-face\s*\{.*?\})", css, re.S)
    seen = set()
    for subset in ["latin", "arabic"]:
        for sub, block in blocks:
            if sub != subset:
                continue
            w = re.search(r"font-weight:\s*(\d+)", block)
            u = re.search(r"url\((https://[^)]+\.woff2)\)", block)
            ur = re.search(r"unicode-range:\s*([^;]+);", block)
            if not u:
                continue
            weight = w.group(1)
            key = (family, weight, sub)
            if key in seen:
                continue
            seen.add(key)
            fname = f"{family.replace(' ','')}-{weight}-{sub}.woff2"
            path = os.path.join(OUT, fname)
            if not os.path.exists(path):
                data = urllib.request.urlopen(urllib.request.Request(u.group(1), headers={"User-Agent": UA}), timeout=30).read()
                open(path, "wb").write(data)
            rng = f"unicode-range:{ur.group(1)};" if ur else ""
            lines.append(
                "@font-face{font-family:'%s';font-style:normal;font-weight:%s;src:url('/fonts/%s') format('woff2');%s font-display:block;}"
                % (family, weight, fname, rng)
            )
    print("ok", family)

open(CSS, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("css", len(lines))
