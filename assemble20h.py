import json, os, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
A = r"C:\film\assets20h"
PUB = r"C:\film\public"
GAP = 0.22
TARGET = 20.0

def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout.strip())

wavs = [os.path.join(A, f"s{i+1}.wav") for i in range(5)]
d = [dur(w) for w in wavs]

sil = os.path.join(A, "gap.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(GAP), sil], check=True)

lst = os.path.join(A, "list.txt")
with open(lst, "w", encoding="utf-8") as f:
    for i, w in enumerate(wavs):
        f.write(f"file '{w}'\n")
        if i < len(wavs) - 1:
            f.write(f"file '{sil}'\n")
raw = os.path.join(A, "raw.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", raw], check=True)

raw_dur = dur(raw)
tempo = raw_dur / TARGET
out = os.path.join(PUB, "vo20.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-filter:a", f"atempo={tempo:.6f}", "-ar", "48000", "-ac", "2", out], check=True)

sentences = []
cursor = 0.0
for i, dd in enumerate(d):
    s = cursor / tempo
    e = (cursor + dd) / tempo
    sentences.append({"i": i, "start": round(s, 3), "end": round(e, 3), "text": ""})
    cursor += dd + GAP

json.dump({"sentences": sentences, "words": [], "total": round(dur(out), 3)},
          open(r"C:\film\src\vo20.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

print("raw", round(raw_dur, 3), "tempo", round(tempo, 4), "final", round(dur(out), 3))
print([round(x["start"], 2) for x in sentences])
