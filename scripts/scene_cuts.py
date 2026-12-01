import subprocess, re, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
SRC = r"C:\agents\ref\D65JhH_YV3w.webm"

cmd = [
    "ffmpeg", "-v", "info", "-i", SRC,
    "-filter:v", "select='gt(scene,0.30)',showinfo",
    "-vsync", "0", "-f", "null", "-"
]
p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
times = [float(m) for m in re.findall(r"pts_time:([0-9.]+)", p.stderr)]
times = sorted(set(round(t, 2) for t in times))
print("cuts:", len(times))
print(times[:60])
open(r"C:\agents\ref\cuts_scene.txt", "w", encoding="utf-8").write("\n".join(str(t) for t in times))
if len(times) > 1:
    d = [round(times[i + 1] - times[i], 2) for i in range(len(times) - 1)]
    d.sort()
    print("median cut interval:", d[len(d) // 2], "min:", d[0], "max:", d[-1])
