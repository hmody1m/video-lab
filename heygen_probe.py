import os, json, urllib.request, urllib.error, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
key = os.environ.get("HEYGEN_OR_KEY", "")
model = "heygen/heygen-voice-1-turbo:free"

def call(fmt, voice="gareth", text="هذا اختبار قصير للصوت."):
    body = json.dumps({"model": model, "input": text, "voice": voice, "response_format": fmt}).encode()
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/audio/speech",
        data=body,
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    )
    try:
        r = urllib.request.urlopen(req, timeout=120)
        data = r.read()
        print(fmt, "OK", r.status, len(data), r.headers.get("Content-Type"))
        open(rf"C:\film\probe_{fmt}.bin", "wb").write(data)
        return True
    except urllib.error.HTTPError as e:
        print(fmt, "ERR", e.code, e.read()[:300])
    except Exception as e:
        print(fmt, "ERR", type(e).__name__, str(e)[:200])
    return False

print("key len", len(key))
for fmt in ["mp3", "pcm"]:
    if call(fmt):
        break
