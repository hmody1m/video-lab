import os, json, base64, urllib.request, urllib.error, sys, time

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KEY = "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"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36"
MODEL = "particle-ai/particle-1:free"

PROMPT = """هذه ورقة تواصل (contact sheet) فيها 20 فريمًا من فيديو، مرتبة 5 أعمدة × 4 صفوف، زمنها متسلسل من اليسار-يمين ثم الصف الذي بعده.
حلّل فريمًا فريمًا بالترتيب:
- اذكر ما يظهر في كل فريم (باختصار).
- أي نص مكتوب على الشاشة (حرفيًا إن أمكن).
- كيف تتغيّر الصورة من فريم لآخر: دفع كاميرا، انزلاق طبقة، ظهور كلمة، قطع.
- الألوان السائدة.
اكتب بالعربية، 250 كلمة كحد أقصى، بلا مقدمات."""

def describe(img):
    b64 = base64.b64encode(open(img, "rb").read()).decode()
    body = {
        "model": MODEL,
        "messages": [{"role": "user", "content": [
            {"type": "text", "text": PROMPT},
            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
        ]}],
        "max_tokens": 900,
    }
    req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", data=json.dumps(body).encode(),
                                 headers={"User-Agent": UA, "Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    r = urllib.request.urlopen(req, timeout=180)
    d = json.load(r)
    return d["choices"][0]["message"]["content"]

sheets = sys.argv[1:]
out = []
for s in sheets:
    print("...", s)
    try:
        txt = describe(s)
        out.append(f"\n\n## {os.path.basename(s)}\n\n{txt}")
        print(txt[:200])
    except Exception as e:
        out.append(f"\n\n## {os.path.basename(s)}\n\nERR {e}")
        print("ERR", e)
    time.sleep(3)

with open(r"C:\film\study\vision-notes.md", "a", encoding="utf-8") as fh:
    fh.write("".join(out))
print("\nsaved")
