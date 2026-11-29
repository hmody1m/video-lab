import subprocess, os, sys, json

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
P = r"C:\film\public"
A = r"C:\film\assets"

vo = json.load(open(r"C:\film\src\vo30.json", encoding="utf-8"))
S = [s["start"] for s in vo["sentences"]]

ticks = [0.3, S[1] + 0.05, S[2] + 0.05, S[3] + 0.05, S[5] + 0.05, S[6] + 0.05]
thuds = [S[4] + 0.05]

tick = os.path.join(A, "tick.wav")
thud = os.path.join(A, "thud.wav")

inputs = ["-i", os.path.join(P, "vo30.wav")]
filters = ["[0:a]anull[vo]"]
mix = ["[vo]"]
n = 1
for t in ticks:
    inputs += ["-i", tick]
    ms = int(t * 1000)
    filters.append(f"[{n}:a]volume=0.12,adelay={ms}|{ms}[t{n}]")
    mix.append(f"[t{n}]")
    n += 1
for t in thuds:
    inputs += ["-i", thud]
    ms = int(t * 1000)
    filters.append(f"[{n}:a]volume=0.16,adelay={ms}|{ms}[h{n}]")
    mix.append(f"[h{n}]")
    n += 1

out = os.path.join(P, "mix30.wav")
filters.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.95[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters), "-map", "[out]", "-ar", "48000", out], check=True)
print("ticks", [round(t, 2) for t in ticks])
