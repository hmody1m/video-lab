"""Vision proxy client — ready for any OpenAI-compatible vision endpoint.

Env:
  VISION_ENDPOINT  e.g. https://<project>.vercel.app/api/vision
  VISION_KEY       bearer token (optional)
  VISION_MODEL     e.g. muse-spark-1.3-contributor

Usage:
  python vision.py <image> "<question>" [outfile]

Sends {model, messages:[{role:user, content:[{type:text},{type:image_url,...}]}]}
and prints the answer. Works with Vercel/OpenAI-compatible proxies.
"""
import sys, os, json, base64, urllib.request, urllib.error

def main():
    img, question = sys.argv[1], sys.argv[2]
    out = sys.argv[3] if len(sys.argv) > 3 else None
    endpoint = os.environ.get("VISION_ENDPOINT", "").strip()
    key = os.environ.get("VISION_KEY", "").strip()
    model = os.environ.get("VISION_MODEL", "muse-spark-1.3-contributor")
    if not endpoint:
        print("MISSING VISION_ENDPOINT")
        sys.exit(2)

    with open(img, "rb") as fh:
        b64 = base64.b64encode(fh.read()).decode()
    body = {
        "model": model,
        "messages": [{
            "role": "user",
            "content": [
                {"type": "text", "text": question},
                {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
            ],
        }],
        "max_tokens": 1200,
    }
    headers = {"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"}
    if key:
        headers["Authorization"] = f"Bearer {key}"
    req = urllib.request.Request(endpoint, data=json.dumps(body).encode(), headers=headers)
    try:
        r = urllib.request.urlopen(req, timeout=180)
        data = json.load(r)
        text = data["choices"][0]["message"]["content"]
    except urllib.error.HTTPError as e:
        print("HTTP", e.code, e.read()[:400])
        sys.exit(1)
    except Exception as e:
        print("ERR", type(e).__name__, str(e)[:300])
        sys.exit(1)

    print(text)
    if out:
        open(out, "w", encoding="utf-8").write(text)

if __name__ == "__main__":
    main()
