import subprocess, os, sys, json

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
P = r"C:\film\public"
A = r"C:\film\assets"

# synth clicks
tick = os.path.join(A, "tick.wav")
thud = os.path.join(A, "thud.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=frequency=1250:duration=0.04",
                "-af", "afade=t=out:st=0:d=0.04,volume=0.9", "-ar", "48000", "-ac", "2", tick], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=frequency=95:duration=0.09",
                "-af", "afade=t=out:st=0:d=0.09,volume=0.9", "-ar", "48000", "-ac", "2", thud], check=True)

ticks = [1.0, 2.3, 6.2, 8.9, 13.4, 19.65, 26.4, 30.75, 36.0, 42.7, 45.4, 49.95]
thuds = [21.15]

inputs = ["-i", os.path.join(P, "vo.wav")]
filters = ["[0:a]anull[vo]"]
mix = ["[vo]"]
n = 1
for t in ticks:
    inputs += ["-i", tick]
    ms = int(t * 1000)
    filters.append(f"[{n}:a]volume=0.14,adelay={ms}|{ms}[t{n}]")
    mix.append(f"[t{n}]")
    n += 1
for t in thuds:
    inputs += ["-i", thud]
    ms = int(t * 1000)
    filters.append(f"[{n}:a]volume=0.20,adelay={ms}|{ms}[h{n}]")
    mix.append(f"[h{n}]")
    n += 1

out = os.path.join(P, "mix.wav")
filters.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.95[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters), "-map", "[out]", "-ar", "48000", out], check=True)
print("mix ok", os.path.getsize(out))
