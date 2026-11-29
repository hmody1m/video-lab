import subprocess, os, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
P = r"C:\film\public"
A = r"C:\film\assets"

tick = os.path.join(A, "tick.wav")
thud = os.path.join(A, "thud.wav")

ticks = [0.35, 3.6, 7.8, 9.9, 11.9, 16.6]
thuds = [10.1]

inputs = ["-i", os.path.join(P, "vo20.wav")]
filters = ["[0:a]anull[vo]"]
mix = ["[vo]"]
n = 1
for t in ticks:
    inputs += ["-i", tick]
    ms = int(t * 1000)
    filters.append(f"[{n}:a]volume=0.13,adelay={ms}|{ms}[t{n}]")
    mix.append(f"[t{n}]")
    n += 1
for t in thuds:
    inputs += ["-i", thud]
    ms = int(t * 1000)
    filters.append(f"[{n}:a]volume=0.18,adelay={ms}|{ms}[h{n}]")
    mix.append(f"[h{n}]")
    n += 1

out = os.path.join(P, "mix20.wav")
filters.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.95[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters), "-map", "[out]", "-ar", "48000", out], check=True)
print("ok")
