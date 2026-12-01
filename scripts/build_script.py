"""Rebuild the script with proper de-rolling of YouTube auto-subs.

Auto-subs emit rolling blocks: each block repeats the tail of the previous one.
Algorithm: for each block, find the longest suffix of the previous text that is a
prefix of this text and drop it; the remainder is genuinely new speech.
"""
import csv, json, re, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
SRT = r"C:\agents\ref\D65JhH_YV3w.ar-orig.srt"
PROF = r"C:\agents\ref\profile_ref.json"

raw = open(SRT, encoding="utf-8", errors="replace").read()
blocks = [b for b in raw.split("\n\n") if "-->" in b]


def t2s(t):
    h, m, rest = t.split(":")
    return int(h) * 3600 + int(m) * 60 + float(rest.replace(",", "."))


blocks2 = []
for b in blocks:
    ln = b.splitlines()
    a, e = [x.strip() for x in ln[1].split(" --> ")]
    txt = " ".join(ln[2:]).strip()
    if txt:
        blocks2.append({"start": t2s(a), "end": t2s(e), "text": re.sub(r"\s+", " ", txt)})
blocks2.sort(key=lambda s: s["start"])

# de-roll
words_prev = []
out = []
for b in blocks2:
    w = b["text"].split()
    # longest overlap: last k words of prev == first k words of current
    k_best = 0
    for k in range(min(len(words_prev), len(w)), 0, -1):
        if words_prev[-k:] == w[:k]:
            k_best = k
            break
    new = w[k_best:]
    if new:
        out.append({"start": b["start"], "end": b["end"], "text": " ".join(new)})
    words_prev = w

print("blocks:", len(blocks2), "-> de-rolled:", len(out))

# group into sentences of 1-2 units (~5-10s)
script = []
cur = None
for s in out:
    if cur is None:
        cur = dict(s)
        continue
    gap = s["start"] - cur["end"]
    if gap < 0.4 and (s["end"] - cur["start"]) < 11:
        cur["text"] += " " + s["text"]
        cur["end"] = s["end"]
    else:
        script.append(cur)
        cur = dict(s)
if cur:
    script.append(cur)

print("script segments:", len(script))
with open(r"C:\agents\study\ref11-script.txt", "w", encoding="utf-8") as f:
    for m in script:
        f.write(f"[{int(m['start'])//60:02d}:{int(m['start'])%60:02d}-{int(m['end'])%60:02d}] {m['text']}\n")

# fused map per 10 s
prof = json.load(open(PROF, encoding="utf-8"))


def visual_at(t):
    best = min(prof, key=lambda p: abs(p["t"] - t))
    luma, dark = best["luma"], best["dark"]
    if luma < 6:
        kind = "أسود"
    elif dark > 72 and best["bright"] > 0.4:
        kind = "نص على أسود"
    elif luma < 38:
        kind = "مشهد معتم"
    elif best["mot"] < 1:
        kind = "ثابت"
    elif best["mot"] < 4:
        kind = "هادئ"
    elif best["mot"] < 14:
        kind = "حي"
    else:
        kind = "سريع"
    return kind, round(best["mot"], 1), round(luma)


rows = []
for t in range(0, 1366, 10):
    active = [m["text"] for m in script if m["start"] < t + 10 and m["end"] > t]
    kind, mot, luma = visual_at(t + 5)
    rows.append({"mmss": f"{t//60:02d}:{t%60:02d}", "kind": kind, "motion": mot, "luma": luma,
                 "speech": " ".join(active).strip()})

with open(r"C:\agents\study\ref11-fused.csv", "w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["mmss", "kind", "motion", "luma", "speech"])
    w.writeheader()
    w.writerows(rows)
print("fused rows:", len(rows))
