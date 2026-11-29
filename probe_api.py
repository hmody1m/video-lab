import json, urllib.request, urllib.error, sys, os

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KEY = os.environ.get("OC_KEY", "")
MUSE_KEY = "a5fe2c36dc2600a9f68278e4fbe8d0d46dc36892e1136b63"

def probe(name, url, key):
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        r = urllib.request.urlopen(req, timeout=30)
        body = r.read()[:300]
        print(name, r.status, body[:200])
    except urllib.error.HTTPError as e:
        print(name, "ERR", e.code, e.read()[:200])
    except Exception as e:
        print(name, "ERR", type(e).__name__, str(e)[:120])

probe("opencode.ai/v1/models", "https://api.opencode.ai/v1/models", KEY)
probe("opencode.ai/api/models", "https://opencode.ai/api/models", KEY)
probe("muse/models", "https://kilo-opencode-go.mrj9588.workers.dev/api/models", MUSE_KEY)
probe("muse/v1/models", "https://kilo-opencode-go.mrj9588.workers.dev/api/v1/models", MUSE_KEY)
