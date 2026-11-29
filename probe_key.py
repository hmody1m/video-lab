import json, urllib.request, urllib.error, sys, os

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KEY = os.environ.get("OC_KEY", "")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
H = {"User-Agent": UA, "Accept": "application/json", "Content-Type": "application/json", "Origin": "https://opencode.ai", "Referer": "https://opencode.ai/"}

def post(name, url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={**H, "Authorization": f"Bearer {KEY}"})
    try:
        r = urllib.request.urlopen(req, timeout=60)
        print(name, r.status, r.read()[:300])
    except urllib.error.HTTPError as e:
        print(name, "ERR", e.code, e.read()[:250])
    except Exception as e:
        print(name, "ERR", type(e).__name__, str(e)[:120])

def get(name, url):
    req = urllib.request.Request(url, headers={**H, "Authorization": f"Bearer {KEY}"})
    try:
        r = urllib.request.urlopen(req, timeout=40)
        print(name, r.status, r.read()[:250])
    except urllib.error.HTTPError as e:
        print(name, "ERR", e.code, e.read()[:200])
    except Exception as e:
        print(name, "ERR", type(e).__name__, str(e)[:120])

body = {"model": "muse-spark-1.3-contributor", "messages": [{"role": "user", "content": "قل: تم"}]}
post("muse-chat", "https://kilo-opencode-go.mrj9588.workers.dev/api/chat/completions", body)
post("opencode-chat", "https://opencode.ai/api/v1/chat/completions", body)
post("api.opencode-chat", "https://api.opencode.ai/v1/chat/completions", body)
post("opencode-chat2", "https://opencode.ai/api/chat/completions", body)
get("usage", "https://opencode.ai/api/usage")
