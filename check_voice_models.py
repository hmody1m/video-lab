import os, json, urllib.request, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
key = os.environ.get("OPENROUTER_API_KEY")
print("key len", len(key) if key else 0)

req = urllib.request.Request("https://openrouter.ai/api/v1/models", headers={"Authorization": f"Bearer {key}"})
data = json.load(urllib.request.urlopen(req, timeout=60))
ids = [m["id"] for m in data["data"]]
hits = [i for i in ids if "heygen" in i.lower() or "tts" in i.lower() or "voice" in i.lower()]
print(len(ids), "models")
for h in hits[:40]:
    print(h)
