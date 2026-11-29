import os, json, base64, urllib.request, urllib.error, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KEY = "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"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36"

def get_models():
    req = urllib.request.Request("https://openrouter.ai/api/v1/models", headers={"User-Agent": UA, "Authorization": f"Bearer {KEY}"})
    d = json.load(urllib.request.urlopen(req, timeout=60))
    out = []
    for m in d["data"]:
        arch = m.get("architecture") or {}
        ins = [str(x).lower() for x in (arch.get("input_modalities") or [])]
        if "image" in ins and ":free" in m["id"]:
            out.append(m["id"])
    return out

free_vision = get_models()
print("free vision models:", free_vision[:15])

img = r"C:\film\study\hook\sheet_000.jpg"
b64 = base64.b64encode(open(img, "rb").read()).decode()

for model in free_vision[:4]:
    body = {
        "model": model,
        "messages": [{
            "role": "user",
            "content": [
                {"type": "text", "text": "Describe this contact sheet of video frames: what is on screen, any text, colors, and how the frames change across the grid. Answer in Arabic, 120 words max."},
                {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
            ],
        }],
        "max_tokens": 600,
    }
    req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", data=json.dumps(body).encode(),
                                 headers={"User-Agent": UA, "Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    try:
        r = urllib.request.urlopen(req, timeout=120)
        d = json.load(r)
        print("\n==", model, "OK")
        print(d["choices"][0]["message"]["content"][:600])
        break
    except urllib.error.HTTPError as e:
        print("\n==", model, "ERR", e.code, e.read()[:200])
    except Exception as e:
        print("\n==", model, "ERR", type(e).__name__, str(e)[:150])
