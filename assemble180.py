import json, os, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
A = r"C:\film\assets180"
PUB = r"C:\film\public"
GAP = 0.3
INTRO = 3.0
OUTRO = 12.0
LAW_GAP = 5.0
LAW_STARTS = {6, 14, 20}

def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout.strip())

wavs = [os.path.join(A, f"s{i+1}.wav") for i in range(26)]
d = [dur(w) for w in wavs]

def silence(sec):
    p = os.path.join(A, f"sil_{sec}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(sec), p], check=True)
    return p

parts = [silence(INTRO)]
cursor = INTRO
starts = {}
for i in range(26):
    n = i + 1
    if n in LAW_STARTS:
        parts.append(silence(LAW_GAP))
        cursor += LAW_GAP
    starts[n] = round(cursor, 3)
    parts.append(wavs[i])
    cursor += d[i]
    if i < 25:
        parts.append(silence(GAP))
        cursor += GAP
parts.append(silence(OUTRO))
cursor += OUTRO

lst = os.path.join(A, "list180.txt")
with open(lst, "w", encoding="utf-8") as f:
    for w in parts:
        f.write(f"file '{w}'\n")

out = os.path.join(PUB, "vo180.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out], check=True)

total = dur(out)
json.dump({"starts": starts, "total": round(total, 3)},
          open(r"C:\film\src\vo180.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("total", round(total, 2))
print(starts)
