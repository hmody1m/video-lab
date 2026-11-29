import subprocess, os, sys, json

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
P = r"C:\film\public"
A = r"C:\film\assets"

vo = json.load(open(r"C:\film\src\vo60v2.json", encoding="utf-8"))
S = [s["start"] for s in vo["sentences"]]

scene_ticks = [S[1], S[2], S[4], S[5], S[6], S[7], S[8], S[11], S[12]]
ticks = [0.35] + [round(x + 0.04, 2) for x in scene_ticks]
thuds = [round(S[10] + 0.05, 2)]

tick = os.path.join(A, "tick.wav")
thud = os.path.join(A, "thud.wav")

inputs = ["-i", os.path.join(P, "vo60v2.wav")]
filters = ["[0:a]anull[vo]"]
mix = ["[vo]"]
n = 1
for t in ticks:
    inputs += ["-i", tick]
    ms = int(t * 1000)
    filters.append(f"[{n}:a]volume=0.10,adelay={ms}|{ms}[t{n}]")
    mix.append(f"[t{n}]")
    n += 1
for t in thuds:
    inputs += ["-i", thud]
    ms = int(t * 1000)
    filters.append(f"[{n}:a]volume=0.15,adelay={ms}|{ms}[h{n}]")
    mix.append(f"[h{n}]")
    n += 1

out = os.path.join(P, "mix60v2.wav")
filters.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.95[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters), "-map", "[out]", "-ar", "48000", out], check=True)
print("ok", len(ticks), len(thuds))
