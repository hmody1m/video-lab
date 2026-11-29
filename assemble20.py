import json, os, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
A = r"C:\film\assets20"
PUB = r"C:\film\public"
TEMPO = 1.12

def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout.strip())

vo = json.load(open(os.path.join(A, "vo.json"), encoding="utf-8"))
GAP, TAIL = 0.3, 0.12

wavs, lens = [], []
for i in range(len(vo["sentences"])):
    src = os.path.join(A, f"s{i+1}.mp3")
    dst = os.path.join(A, f"s{i+1}.wav")
    ends = [w["t"] + w["d"] for w in vo["words"] if w["s"] == i]
    want = max(ends) + TAIL
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-t", f"{want:.3f}", "-ar", "48000", "-ac", "2", dst], check=True)
    wavs.append(dst)
    lens.append(dur(dst))

sil = os.path.join(A, "gap.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(GAP), sil], check=True)

lst = os.path.join(A, "list.txt")
with open(lst, "w", encoding="utf-8") as f:
    for i, w in enumerate(wavs):
        f.write(f"file '{w}'\n")
        if i < len(wavs) - 1:
            f.write(f"file '{sil}'\n")
raw = os.path.join(A, "vo_raw.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", raw], check=True)

out = os.path.join(PUB, "vo20.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-filter:a", f"atempo={TEMPO}", "-ar", "48000", out], check=True)

sentences, words = [], []
cursor = 0.0
for i, s in enumerate(vo["sentences"]):
    d = lens[i] / TEMPO
    sentences.append({"i": i, "start": round(cursor, 3), "end": round(cursor + d, 3), "text": s["text"]})
    for w in [x for x in vo["words"] if x["s"] == i]:
        words.append({"w": w["w"], "t": round(cursor + w["t"] / TEMPO, 3), "d": w["d"] / TEMPO, "s": i})
    cursor += d + (GAP / TEMPO if i < len(wavs) - 1 else 0)

json.dump({"sentences": sentences, "words": words, "total": round(cursor, 3)},
          open(r"C:\film\src\vo20.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("total", round(cursor, 2), "audio", round(dur(out), 2), [round(s["end"] - s["start"], 2) for s in sentences])
