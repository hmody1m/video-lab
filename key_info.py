import os, json, urllib.request, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
key = os.environ["OPENROUTER_API_KEY"]

def get(url):
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {key}"})
    return json.load(urllib.request.urlopen(req, timeout=60))

try:
    k = get("https://openrouter.ai/api/v1/key")
    print("key info:", json.dumps(k, ensure_ascii=False)[:400])
except Exception as e:
    print("key err", e)

data = get("https://openrouter.ai/api/v1/models")
out_audio = []
for m in data["data"]:
    arch = m.get("architecture") or {}
    outs = arch.get("output_modalities") or []
    if "audio" in [str(x).lower() for x in outs]:
        out_audio.append(m["id"])
print("audio-output models:", out_audio[:30], "count", len(out_audio))
