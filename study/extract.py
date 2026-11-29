"""Frame-by-frame study harness.

Usage:
  python extract.py <video> <start> <end> <step_frames> <outdir>

Produces 5x4 contact sheets (20 frames each) with timestamps burned in the file name,
plus frames.csv with (sheet, cell, time).
"""
import sys, os, subprocess, csv

def main():
    video, start, end, step, outdir = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    os.makedirs(outdir, exist_ok=True)
    fps = 30
    # extract frames as jpg at native fps using select between frames
    tmp = os.path.join(outdir, "_frames")
    os.makedirs(tmp, exist_ok=True)
    subprocess.run([
        "ffmpeg", "-v", "error", "-y",
        "-ss", str(start), "-to", str(end), "-i", video,
        "-vf", f"fps={fps}/{step},scale=480:-1",
        os.path.join(tmp, "f_%05d.jpg"),
    ], check=True)

    frames = sorted(os.listdir(tmp))
    per = 20
    rows = []
    for i in range(0, len(frames), per):
        chunk = frames[i:i + per]
        if len(chunk) < per:
            break
        sheet = os.path.join(outdir, f"sheet_{i//per:03d}.jpg")
        args = ["ffmpeg", "-v", "error", "-y"]
        for f in chunk:
            args += ["-i", os.path.join(tmp, f)]
        layout = "|".join(f"{c*480}_{r*270}" for r in range(4) for c in range(5))
        filt = "".join(f"[{k}:v]" for k in range(per)) + f"xstack=inputs={per}:layout={layout}"
        args += ["-filter_complex", filt, "-frames:v", "1", sheet]
        subprocess.run(args, check=True)
        for k, f in enumerate(chunk):
            t = start + (i + k) * step / fps
            rows.append((os.path.basename(sheet), k, round(t, 3)))

    with open(os.path.join(outdir, "frames.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["sheet", "cell", "time"])
        w.writerows(rows)
    print("sheets", len(set(r[0] for r in rows)), "frames", len(rows))

if __name__ == "__main__":
    main()
