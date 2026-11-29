import json, os, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
A = r"C:\film\assets"
PUB = r"C:\film\public"
os.makedirs(PUB, exist_ok=True)

def dur(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                         capture_output=True, text=True).stdout.strip()
    return float(out)

vo = json.load(open(os.path.join(A, "vo.json"), encoding="utf-8"))
GAP = 0.26
TAIL = 0.14

wavs, lens = [], []
for i in range(9):
    src = os.path.join(A, f"s{i+1}.mp3")
    dst = os.path.join(A, f"s{i+1}.wav")
    ends = [w["t"] + w["d"] for w in vo["words"] if w["s"] == i]
    want = max(ends) + TAIL
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-t", f"{want:.3f}", "-ar", "48000", "-ac", "2", dst], check=True)
    wavs.append(dst)
    lens.append(dur(dst))

sil = os.path.join(A, "gap.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
                "-t", str(GAP), sil], check=True)

lst = os.path.join(A, "list.txt")
with open(lst, "w", encoding="utf-8") as f:
    for i, w in enumerate(wavs):
        f.write(f"file '{w}'\n")
        if i < len(wavs) - 1:
            f.write(f"file '{sil}'\n")
vo_out = os.path.join(PUB, "vo.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", vo_out], check=True)

sentences, words = [], []
cursor = 0.0
for i, s in enumerate(vo["sentences"]):
    sentences.append({"i": i, "start": round(cursor, 3), "end": round(cursor + lens[i], 3), "text": s["text"]})
    for w in [x for x in vo["words"] if x["s"] == i]:
        words.append({"w": w["w"], "t": round(cursor + w["t"], 3), "d": w["d"], "s": i})
    cursor += lens[i] + (GAP if i < 8 else 0)

out = {"sentences": sentences, "words": words, "total": round(cursor, 3)}
json.dump(out, open(r"C:\film\src\vo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("total", round(cursor, 2), "vo bytes", os.path.getsize(vo_out))
print([round(s["end"] - s["start"], 2) for s in sentences])
