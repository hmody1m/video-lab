#!/usr/bin/env python
"""Build the audio bed for a plan: narration + music + whoosh SFX, at −17 LUFS.

The reference's audio, measured: −18.69 LUFS integrated, a quiet narrator, light
music underneath, and a whoosh on every text card. Ours was voice-only, which is
the single biggest remaining gap from the reference.

This script reads the plan, knows where every card starts, and lays:

  • a music bed under the whole thing (ducked hard under the voice)
  • a whoosh at each motion-graphic beat (card / word / countdown)
  • a low thud on the first beat of each new section
  • loudnorm to the measured target

Everything is synthesised with ffmpeg's own generators, so there are no
licensing questions and nothing to download.

    python scripts/build_audio.py plans/strong120.json --out public/mix_strong120.wav
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
CACHE = ROOT / "assets" / "_sfx"

# Measured from the reference.
TARGET_LUFS = -17.0
TRUE_PEAK = -1.5

# Motion-graphic beats get a whoosh; these are the ones the reference marks.
WHOOSH_KINDS = {"card", "word", "countdown"}
THUD_KINDS = {"person", "date_place", "date_event"}


def ff(args: list[str]) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def duration_of(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


# --------------------------------------------------------------------------
# SFX synthesis — deterministic, cheap, no downloads, no licences
# --------------------------------------------------------------------------
def make_whoosh() -> Path:
    """A filtered-noise swell: rises, peaks, cuts. ~0.55s."""
    p = CACHE / "whoosh.wav"
    if p.exists():
        return p
    # white noise -> bandpass sweep feel via two bandpasses + fast envelope
    fc = (
        "anoisesrc=color=pink:amplitude=0.6:duration=0.55:seed=7,"
        "highpass=f=380,lowpass=f=5200,"
        "afade=t=in:st=0:d=0.16:curve=qsin,"
        "afade=t=out:st=0.20:d=0.35:curve=qsin,"
        "volume=0.9"
    )
    ff(["-f", "lavfi", "-i", fc, "-ar", "48000", "-ac", "2", str(p)])
    return p


def make_thud() -> Path:
    """A low sine drop with a fast tail. ~0.5s."""
    p = CACHE / "thud.wav"
    if p.exists():
        return p
    fc = (
        "sine=frequency=68:duration=0.5,"
        "afade=t=out:st=0:d=0.5:curve=exp,"
        "volume=1.0"
    )
    ff(["-f", "lavfi", "-i", fc, "-ar", "48000", "-ac", "2", str(p)])
    return p


def make_tick() -> Path:
    """A short high click for the countdown bars."""
    p = CACHE / "tick.wav"
    if p.exists():
        return p
    fc = "sine=frequency=1400:duration=0.06,afade=t=out:st=0:d=0.06,volume=0.7"
    ff(["-f", "lavfi", "-i", fc, "-ar", "48000", "-ac", "2", str(p)])
    return p


def make_music(total: float) -> Path:
    """A slow minor drone pad, 60s, to be looped under the film.

    Built from three detuned sines a fifth apart, low-passed, with a very slow
    amplitude wobble so it never sounds like a held test tone. It is meant to be
    felt, not heard: the mix sits it ~22 dB under the voice.
    """
    p = CACHE / f"bed_{int(total)}.wav"
    if p.exists():
        return p

    # A minor: A2 110, E3 164.81, A3 220, C4 261.63
    inputs: list[str] = []
    for f in (110.0, 164.81, 220.0, 261.63):
        inputs += ["-f", "lavfi", "-i", f"sine=frequency={f}:duration={total + 2}:sample_rate=48000"]

    # tremolo's minimum rate is 0.1 Hz — 0.09 is rejected outright.
    fc = (
        "[0:a]volume=0.90[a0];"
        "[1:a]volume=0.55[a1];"
        "[2:a]volume=0.42[a2];"
        "[3:a]volume=0.20[a3];"
        "[a0][a1][a2][a3]amix=inputs=4:normalize=0,"
        "lowpass=f=900,"
        "tremolo=f=0.11:d=0.35,"
        f"afade=t=in:st=0:d=3,afade=t=out:st={max(0.1, total - 3):.2f}:d=3,"
        "volume=0.22[out]"
    )
    ff([*inputs, "-filter_complex", fc, "-map", "[out]", "-ac", "2",
        "-t", f"{total:.3f}", str(p)])
    return p


# --------------------------------------------------------------------------
def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("plan", type=Path)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--voice", type=str, default=None,
                    help="override the voice file (default: plan.voice)")
    args = ap.parse_args()

    CACHE.mkdir(parents=True, exist_ok=True)

    plan = json.loads(args.plan.read_text(encoding="utf-8"))
    beats = plan["beats"]
    total = plan.get("meta", {}).get("total") or max(b["to"] for b in beats)

    voice_name = args.voice or plan.get("voice")
    if not voice_name:
        print("[X] لا يوجد voice في الخطة — مطلوب ملف الراوي", file=sys.stderr)
        return 1
    voice = PUBLIC / voice_name
    if not voice.exists():
        print(f"[X] ملف الراوي غير موجود: {voice}", file=sys.stderr)
        return 1

    print(f"  الراوي: {voice.name}  ({duration_of(voice):.2f}s)")
    print(f"  الخطة: {len(beats)} مشهد  ({total:.2f}s)")

    whoosh = make_whoosh()
    thud = make_thud()
    tick = make_tick()
    bed = make_music(total)
    print(f"  الموسيقى: {bed.name}")

    # ---- collect events -------------------------------------------------
    whooshes = [b["from"] for b in beats if b["type"] in WHOOSH_KINDS]
    thuds = [b["from"] for b in beats if b["type"] in THUD_KINDS]
    ticks: list[float] = []
    for b in beats:
        if b["type"] == "countdown":
            step = max(0.42, (b["to"] - b["from"]) / 4)
            ticks += [b["from"], b["from"] + step, b["from"] + 2 * step]

    # The reference marks a text card with a whoosh and a cut to a new subject
    # with a thud. They are different events, so do NOT drop one for the other
    # just because they land on the same frame — that silently produced zero
    # thuds in the first build. Cap each at a sane number and keep the whoosh
    # on the card itself.
    whooshes = sorted(set(round(x, 3) for x in whooshes))[:32]
    thuds = sorted(set(round(x, 3) for x in thuds))[:24]
    ticks = sorted(set(round(x, 3) for x in ticks))[:16]

    print(f"  مؤثرات: {len(whooshes)} whoosh · {len(thuds)} thud · {len(ticks)} tick")

    # ---- build the filter graph -----------------------------------------
    inputs: list[str] = ["-i", str(voice), "-i", str(bed)]
    fc: list[str] = []

    # voice: the only thing allowed to be loud
    fc.append("[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
              "volume=1.0[vo]")

    # bed: duck it hard. sidechaincompress would be better but adds a dependency
    # on the voice being perfectly time-aligned; a flat −22 dB under the voice is
    # what the reference measures anyway.
    fc.append(f"[1:a]volume=0.085,atrim=0:{total:.3f}[bed]")

    mix = ["[vo]", "[bed]"]
    n = 2
    for t in whooshes:
        inputs += ["-i", str(whoosh)]
        ms = int(t * 1000)
        fc.append(f"[{n}:a]volume=0.30,adelay={ms}|{ms}[w{n}]")
        mix.append(f"[w{n}]")
        n += 1
    for t in thuds:
        inputs += ["-i", str(thud)]
        ms = int(t * 1000)
        fc.append(f"[{n}:a]volume=0.26,adelay={ms}|{ms}[h{n}]")
        mix.append(f"[h{n}]")
        n += 1
    for t in ticks:
        inputs += ["-i", str(tick)]
        ms = int(t * 1000)
        fc.append(f"[{n}:a]volume=0.20,adelay={ms}|{ms}[k{n}]")
        mix.append(f"[k{n}]")
        n += 1

    # ---- sum, then normalise to the measured target ----------------------
    fc.append(
        "".join(mix)
        + f"amix=inputs={len(mix)}:normalize=0:duration=first,"
        + "alimiter=limit=0.95,"
        + f"loudnorm=I={TARGET_LUFS}:TP={TRUE_PEAK}:LRA=7.5,"
        + "aresample=48000[out]"
    )

    args.out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *inputs,
         "-filter_complex", ";".join(fc), "-map", "[out]",
         "-t", f"{total:.3f}", "-ar", "48000", "-ac", "2", str(args.out)],
        check=True,
    )

    # ---- verify ---------------------------------------------------------
    got = duration_of(args.out)
    probe = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(args.out),
         "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    lufs = "?"
    for line in probe.splitlines():
        if '"input_i"' in line:
            lufs = line.split(":")[-1].strip().strip(",").strip('"')
            break

    print(f"\n  المخرج: {args.out}  ({got:.2f}s, {args.out.stat().st_size/1e6:.1f} MB)")
    print(f"  الصوت: {lufs} LUFS  (الهدف {TARGET_LUFS})")

    if abs(got - total) > 1.0:
        print(f"  [!] المدة {got:.2f}s تختلف عن الخطة {total:.2f}s بأكثر من ثانية")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
