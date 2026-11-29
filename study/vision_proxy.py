import os, sys, json, base64, urllib.request, urllib.error, time

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

URL = "https://proxy-beta-mocha.vercel.app/api/vision"
UP = "https://kilo-opencode-go.mrj9588.workers.dev/api/chat/completions"
KEY = "a5fe2c36dc2600a9f68278e4fbe8d0d46dc36892e1136b63"
MODEL = "muse-spark-1.3-contributor"

PROMPT = """هذه ورقة تواصل فيها 20 فريمًا متسلسلًا من فيديو (5 أعمدة × 4 صفوف، من اليسار لليمين ثم الصف التالي).
حلّل فريمًا فريمًا بالترتيب، وباختصار:
1) ما يظهر.
2) النص المكتوب حرفيًا.
3) التغيّر بين الفريمات: دفع كاميرا، انزلاق طبقة، ظهور كلمة، قطع.
4) الألوان.
عربي، 300 كلمة كحد أقصى. أجب مباشرة بالوصف فقط."""

def describe(img_path):
    b64 = base64.b64encode(open(img_path, "rb").read()).decode()
    body = {
        "model": MODEL,
        "max_tokens": 3000,
        "messages": [{
            "role": "user",
            "content": [
                {"type": "text", "text": PROMPT},
                {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
            ],
        }],
    }
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={
        "Content-Type": "application/json",
        "x-upstream": UP,
        "x-key": KEY,
        "User-Agent": "Mozilla/5.0",
    })
    r = urllib.request.urlopen(req, timeout=300)
    d = json.loads(r.read().decode("utf-8", errors="replace"))
    return (d["choices"][0]["message"].get("content") or "").strip()

if __name__ == "__main__":
    sheets = []
    for d in ["hook", "hook2", "seg3", "seg4"]:
        p = rf"C:\film\study\{d}"
        if os.path.isdir(p):
            for f in sorted(os.listdir(p)):
                if f.startswith("sheet_"):
                    sheets.append((d, os.path.join(p, f)))
    for d, s in sheets:
        print("...", d, os.path.basename(s), flush=True)
        txt = ""
        for attempt in range(3):
            try:
                txt = describe(s)
                if len(txt) > 60:
                    break
            except Exception as e:
                print("  err", type(e).__name__, str(e)[:120])
            time.sleep(5)
        with open(r"C:\film\study\muse-notes.md", "a", encoding="utf-8") as fh:
            fh.write(f"\n\n## {d}/{os.path.basename(s)}\n\n{txt}\n")
        print(txt[:200], flush=True)
        time.sleep(2)
    print("done")
