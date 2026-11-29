import os, json, urllib.request, urllib.error, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
key = os.environ["OPENROUTER_API_KEY"]

candidates = [
    "heygen/heygen-voice-1-turbo:free",
    "heygen/voice-1-turbo:free",
    "heygen/heygen-voice-1-turbo",
    "heygen/voice-1-turbo",
    "heygen/heygen-voice-1",
]

for model in candidates:
    body = json.dumps({"model": model, "input": "تجربة صوت", "voice": "gareth", "response_format": "pcm"}).encode()
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/audio/speech",
        data=body,
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    )
    try:
        r = urllib.request.urlopen(req, timeout=60)
        data = r.read()
        print(model, "OK", r.status, len(data), r.headers.get("Content-Type"))
        open(r"C:\film\probe.pcm", "wb").write(data)
        break
    except urllib.error.HTTPError as e:
        print(model, "ERR", e.code, e.read()[:300])
    except Exception as e:
        print(model, "ERR", type(e).__name__, str(e)[:200])
