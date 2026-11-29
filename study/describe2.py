import os, json, base64, urllib.request, urllib.error, sys, time

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KEY = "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"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36"
MODELS = ["particle-ai/particle-1:free", "google/gemma-4-31b-it:free", "nvidia/nemotron-3.5-super-vl:free"]

PROMPT = """ورقة تواصل فيها 20 فريمًا متسلسلًا من فيديو (5 أعمدة × 4 صفوف، الترتيب يمين-يسار ثم الصف التالي).
حلّل الفريمات بالترتيب وبإيجاز:
- ماذا يظهر في كل فريم (سطر قصير).
- النص المكتوب على الشاشة (حرفيًا).
- كيف تتغيّر الصورة: دفع كاميرا، انزلاق طبقة، ظهور كلمة، قطع.
- الألوان السائدة.
عربي، 300 كلمة كحد أقصى، بلا مقدمات."""

def call(model, b64):
    body = {"model": model, "messages": [{"role": "user", "content": [
        {"type": "text", "text": PROMPT},
        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
    ]}], "max_tokens": 1000}
    req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", data=json.dumps(body).encode(),
                                 headers={"User-Agent": UA, "Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(req, timeout=180))
    msg = d.get("choices", [{}])[0].get("message", {})
    return (msg.get("content") or "").strip()

def describe(img):
    b64 = base64.b64encode(open(img, "rb").read()).decode()
    for attempt in range(3):
        for m in MODELS:
            try:
                txt = call(m, b64)
                if txt and len(txt) > 40:
                    return txt
            except urllib.error.HTTPError as e:
                print("  http", m, e.code)
            except Exception as e:
                print("  err", m, type(e).__name__)
            time.sleep(2)
        time.sleep(8)
    return ""

sheets = []
for d in ["hook", "hook2", "seg3", "seg4"]:
    p = rf"C:\film\study\{d}"
    if os.path.isdir(p):
        for f in sorted(os.listdir(p)):
            if f.startswith("sheet_"):
                sheets.append((d, os.path.join(p, f)))

out = []
for d, s in sheets:
    print("...", d, os.path.basename(s))
    txt = describe(s)
    out.append(f"\n\n## {d}/{os.path.basename(s)}\n\n{txt}")
    with open(r"C:\film\study\vision-notes2.md", "a", encoding="utf-8") as fh:
        fh.write(out[-1])
    time.sleep(2)
print("done", len(sheets))
