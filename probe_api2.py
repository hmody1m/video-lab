import json, urllib.request, urllib.error, sys, os

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KEY = os.environ.get("OC_KEY", "")
MUSE_KEY = "a5fe2c36dc2600a9f68278e4fbe8d0d46dc36892e1136b63"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"

H = {
    "User-Agent": UA,
    "Accept": "application/json",
    "Content-Type": "application/json",
    "Origin": "https://opencode.ai",
    "Referer": "https://opencode.ai/",
}

def probe(name, url, key):
    req = urllib.request.Request(url, headers={**H, "Authorization": f"Bearer {key}"})
    try:
        r = urllib.request.urlopen(req, timeout=40)
        print(name, r.status, r.read()[:250])
    except urllib.error.HTTPError as e:
        print(name, "ERR", e.code, e.read()[:250])
    except Exception as e:
        print(name, "ERR", type(e).__name__, str(e)[:150])

probe("opencode models", "https://opencode.ai/api/v1/models", KEY)
probe("opencode models2", "https://api.opencode.ai/v1/models", KEY)
probe("muse models", "https://kilo-opencode-go.mrj9588.workers.dev/api/models", MUSE_KEY)

# try a chat completion on the muse worker
body = json.dumps({"model": "muse-spark-1.3-contributor", "messages": [{"role": "user", "content": "قل: تم"}]}).encode()
for path in ["/api/chat/completions", "/api/v1/chat/completions", "/chat/completions", "/v1/chat/completions"]:
    req = urllib.request.Request("https://kilo-opencode-go.mrj9588.workers.dev" + path, data=body, headers={**H, "Authorization": f"Bearer {MUSE_KEY}"})
    try:
        r = urllib.request.urlopen(req, timeout=60)
        print(path, r.status, r.read()[:300])
        break
    except urllib.error.HTTPError as e:
        print(path, "ERR", e.code, e.read()[:200])
    except Exception as e:
        print(path, "ERR", type(e).__name__, str(e)[:120])
