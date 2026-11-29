import os, json, base64, urllib.request, urllib.error, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KEY = os.environ["OC_KEY"]
URL = "https://opencode.ai/zen/v1/chat/completions"
img = r"C:\film\study\hook\sheet_000.jpg"
b64 = base64.b64encode(open(img, "rb").read()).decode()

for model in ["muse-spark-1.3", "nemotron-3.5-super-vl-free"]:
    body = {
        "model": model,
        "messages": [{
            "role": "user",
            "content": [
                {"type": "text", "text": "صف هذه الورقة: ما يظهر، النصوص، وكيف تتغير الفريمات. عربي، 150 كلمة."},
                {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
            ],
        }],
        "max_tokens": 700,
    }
    req = urllib.request.Request(URL, data=json.dumps(body).encode(),
                                 headers={"x-api-key": KEY, "Content-Type": "application/json", "User-Agent": "Mozilla/5.0"})
    try:
        r = urllib.request.urlopen(req, timeout=180)
        d = json.load(r)
        print("\n==", model, "OK")
        print((d["choices"][0]["message"]["content"] or "")[:700])
        break
    except urllib.error.HTTPError as e:
        print("\n==", model, "ERR", e.code, e.read()[:300])
    except Exception as e:
        print("\n==", model, "ERR", type(e).__name__, str(e)[:200])
