#!/usr/bin/env python
"""Enforce the visual grammar on a plans/*.json.

Every rule in workspace/WORKSPACE.md that CAN be checked mechanically, is
checked here. The script exits 1 on any violation, so it can gate a render.

    python scripts/check_plan.py plans/myfilm.json
    python scripts/check_plan.py plans/myfilm.json --timing workspace/work/03-timing.json

Checks
  1. JSON shape: meta/lang/total, beats array, non-empty
  2. every asset exists on disk under public/
  3. every beat type has its mandatory fields
  4. no gap, no overlap, monotonic time, inside [0, total]
  5. no asset used more than twice
  6. source_url + a real (non-banned) reason on every asset beat
  7. coverage ratio >= 1.5 beats per sentence (when --timing is given)
  8. every spoken sentence is covered by at least one beat
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

# Windows consoles default to cp1252 and explode on Arabic.
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

# A reason that says nothing. These are the exact dodges the protocol bans.
BANNED_REASONS = [
    r"^\s*$",
    r"مناسب(ة|اً)?\s*$",
    r"^صورة\s*مناسب",
    r"الجو\s*(العام)?",
    r"تشبه",
    r"قريب(ة)?\s*من",
    r"عام(ة)?\s*$",
    r"symbolic",
    r"generic",
    r"similar\s*$",
    r"^\s*موسيق",
]

REQUIRED: dict[str, list[str]] = {
    "person": ["asset", "name"],
    "object": ["asset", "name"],
    "person_corner": ["asset", "corner"],
    "date_place": ["asset", "value"],
    "date_event": ["asset", "value"],
    "action": ["asset", "text"],
    "source": ["asset"],
    "still": ["asset"],
    "card": ["text"],
    "word": [],
    "countdown": [],
    "waveform": [],
    "video": ["asset"],
    "black": [],
}

KINDS_WITH_ASSET = {"person", "object", "person_corner", "date_place",
                    "date_event", "action", "source", "still", "video"}


class Check:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def err(self, msg: str) -> None:
        self.errors.append(msg)

    def warn(self, msg: str) -> None:
        self.warnings.append(msg)


def resolve_asset(rel: str) -> Path | None:
    """Assets in plan.json are relative to public/."""
    p = PUBLIC / rel
    if p.exists():
        return p
    # Accept a leading public/ too, since paths get copied around.
    p2 = ROOT / rel
    if p2.exists():
        return p2
    return None


def is_banned_reason(reason: str) -> bool:
    return any(re.search(pat, reason, re.IGNORECASE) for pat in BANNED_REASONS)


def load_sentences(path: Path) -> list[dict]:
    data = json.loads(path.read_text(encoding="utf-8"))
    return data.get("sentences", [])


def check_plan(plan_path: Path, timing_path: Path | None) -> Check:
    c = Check()

    # ---- 1. shape -------------------------------------------------------
    try:
        plan = json.loads(plan_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        c.err(f"JSON غير صالح: {e}")
        return c

    meta = plan.get("meta") or {}
    beats = plan.get("beats")
    if not isinstance(beats, list) or not beats:
        c.err("الخطة بلا مشاهد (beats فارغة)")
        return c

    total_meta = meta.get("total")
    if not isinstance(total_meta, (int, float)):
        c.err("meta.total مفقود — المحرّك يحتاجه لطول الفيديو")
        total_meta = None

    if not meta.get("lang"):
        c.warn("meta.lang مفقود — سيُستخدم 'ar'")

    # ---- 2..6. per beat -------------------------------------------------
    seen_assets: dict[str, list[int]] = {}

    prev_to: float | None = None
    for i, b in enumerate(beats):
        tag = f"مشهد {i} ({b.get('type')})"

        t = b.get("type")
        if t not in REQUIRED:
            c.err(f"{tag}: نوع غير معروف '{t}'")
            continue

        frm, to = b.get("from"), b.get("to")
        if not isinstance(frm, (int, float)) or not isinstance(to, (int, float)):
            c.err(f"{tag}: from/to مفقودان أو ليسا رقمين")
            continue
        if to <= frm:
            c.err(f"{tag}: to ({to}) ≤ from ({frm})")

        # ---- time continuity
        if prev_to is None:
            if abs(frm) > 0.05:
                c.warn(f"{tag}: يبدأ عند {frm}s لا 0 — سيكون هناك أسود في البداية")
        else:
            gap = frm - prev_to
            if gap > 0.02:
                c.err(f"{tag}: فجوة {gap:.3f}s قبل هذا المشهد")
            elif gap < -0.02:
                c.err(f"{tag}: تراكب {-gap:.3f}s مع المشهد السابق")
        prev_to = to

        if total_meta is not None and to > total_meta + 0.05:
            c.err(f"{tag}: ينتهي عند {to}s بعد نهاية الفيديو ({total_meta}s)")

        # ---- mandatory fields
        missing = [k for k in REQUIRED[t] if not b.get(k)]
        if missing:
            c.err(f"{tag}: حقول إلزامية مفقودة: {', '.join(missing)}")

        # ---- word cards: the reference holds a single word 2–4s, no sentence
        if t == "word":
            if not b.get("word"):
                c.err(f"{tag}: word مفقود")
            else:
                dur_s = to - frm
                if dur_s < 1.6 or dur_s > 4.4:
                    c.err(f"{tag}: كرت الكلمة الواحدة {dur_s:.1f}s — "
                          f"المرجع يستخدم 2–4s فقط")
                if len(str(b.get("word")).split()) > 3:
                    c.err(f"{tag}: word فيه أكثر من 3 كلمات — هذا كرت جملة لا كلمة")

        # ---- countdown needs a payoff
        if t == "countdown" and not (b.get("reveal") or b.get("text")):
            c.err(f"{tag}: countdown بلا reveal — العدّ التنازلي بلا كشف بلا معنى")

        # ---- the reference's card length
        if t == "card":
            dur_s = to - frm
            if dur_s > 9.5:
                c.err(f"{tag}: كرت نص {dur_s:.1f}s — أطول من 9.5s يفقد الانتباه. "
                      f"قسّمه أو حوّله إلى voiceover مع صورة")

        # ---- asset on disk
        if t in KINDS_WITH_ASSET:
            asset = b.get("asset")
            if asset:
                if resolve_asset(asset) is None:
                    c.err(f"{tag}: الأصل غير موجود على القرص: public/{asset}")
                seen_assets.setdefault(asset, []).append(i)

                if not b.get("source_url"):
                    c.err(f"{tag}: source_url مفقود — بلا مصدر لا رخصة")

                reason = (b.get("reason") or "").strip()
                if not reason:
                    c.err(f"{tag}: reason مفقود — كل أصل يحتاج جملة دفاعية")
                elif is_banned_reason(reason):
                    c.err(f"{tag}: reason مرفوض ({reason!r}) — قل لماذا هذه الصورة لهذه الكلمة")

        # ---- corner asset
        if t == "person_corner":
            corner = b.get("corner") or {}
            ca = corner.get("asset")
            if not ca:
                c.err(f"{tag}: corner.asset مفقود")
            else:
                if resolve_asset(ca) is None:
                    c.err(f"{tag}: أصل البطاقة غير موجود: public/{ca}")
                seen_assets.setdefault(ca, []).append(i)
            if not corner.get("name"):
                c.err(f"{tag}: corner.name مفقود — البطاقة بلا اسم لا معنى لها")

        # ---- name plate needs a role for persons
        if t in {"person", "person_corner"}:
            if t == "person" and not b.get("role"):
                c.warn(f"{tag}: role مفقود — الاسم بلا صفة أقل وضوحاً")

        # ---- highlight must be inside the picture
        if t == "source":
            h = b.get("highlight")
            if h:
                for k in ("x", "y", "w", "h"):
                    if k not in h:
                        c.err(f"{tag}: highlight.{k} مفقود")
                        break
                else:
                    if h["x"] + h["w"] > 1.001 or h["y"] + h["h"] > 1.001:
                        c.err(f"{tag}: highlight يخرج عن حدود الصورة "
                              f"(x+w={h['x']+h['w']:.2f}, y+h={h['y']+h['h']:.2f})")
                    if h["x"] < 0 or h["y"] < 0:
                        c.err(f"{tag}: highlight إحداثياته سالبة")

    # ---- 5. reuse -------------------------------------------------------
    for asset, idxs in seen_assets.items():
        if len(idxs) > 2:
            c.err(f"الأصل {asset} مستخدم {len(idxs)} مرات (الحد 2) — مشاهد {idxs}")

    # ---- 9. layer balance -----------------------------------------------
    # Measured from the reference: 35% motion graphics, 27% live, 26% archive,
    # 6% paintings, 7% black. A film that is all stills is the failure mode our
    # v3 had (86% paintings), so check the balance mechanically.
    span = sum(b.get("to", 0) - b.get("from", 0) for b in beats) or 1.0
    motion = sum(b["to"] - b["from"] for b in beats
                 if b.get("type") in {"card", "word", "countdown", "waveform"})
    live = sum(b["to"] - b["from"] for b in beats if b.get("type") == "video")
    still = sum(b["to"] - b["from"] for b in beats
                if b.get("type") in {"still", "person", "object", "person_corner",
                                     "date_place", "date_event", "action", "source"})
    black = sum(b["to"] - b["from"] for b in beats if b.get("type") == "black")

    pct = {k: round(v / span * 100) for k, v in
           [("موشن", motion), ("لقطات", live), ("صور", still), ("أسود", black)]}
    print(f"  الطبقات: موشن {pct['موشن']}% · لقطات {pct['لقطات']}% · "
          f"صور {pct['صور']}% · أسود {pct['أسود']}%")

    if pct["موشن"] < 18:
        c.err(f"الموشن جرافيك {pct['موشن']}% فقط (المرجع 35%) — "
              f"الفيديو سيبدو كعرض صور. أضف كروت نصية.")
    if pct["لقطات"] < 15:
        c.err(f"اللقطات الحية {pct['لقطات']}% فقط (المرجع 27%)")
    if pct["أسود"] > 12:
        c.warn(f"الأسود {pct['أسود']}% (المرجع 7%) — كثير")

    # ---- 10. rhythm variation --------------------------------------------
    # A flat rhythm is the tell of an automated render. The reference's cut
    # intervals are wave-shaped: long calm stretches, then bursts.
    durs = [b["to"] - b["from"] for b in beats if b.get("type") != "black"]
    if len(durs) >= 8:
        mean = sum(durs) / len(durs)
        var = sum((d - mean) ** 2 for d in durs) / len(durs)
        sd = var ** 0.5
        if sd < 0.55:
            c.warn(f"الإيقاع مسطح (انحراف معياري {sd:.2f}s) — "
                   f"اخلط مشاهد طويلة (6–10s) بقصيرة (1.5–3s)")

    # ---- 7,8. coverage vs the spoken sentences ---------------------------
    if timing_path:
        if not timing_path.exists():
            c.err(f"ملف الأوقات غير موجود: {timing_path}")
        else:
            sentences = load_sentences(timing_path)
            if sentences:
                n_s, n_b = len(sentences), len(beats)
                ratio = n_b / n_s
                if ratio < 1.5:
                    c.err(f"التغطية {ratio:.2f} مشهد/جملة (الحد 1.5) — "
                          f"{n_b} مشهد لـ{n_s} جملة. قسّم الجمل على صورها.")
                else:
                    print(f"  تغطية: {n_b} مشهد / {n_s} جملة = {ratio:.2f}")

                # every sentence must be touched by some beat
                for s in sentences:
                    s0, s1 = s.get("start"), s.get("end")
                    if s0 is None or s1 is None:
                        continue
                    if not any(b.get("from", 0) < s1 and b.get("to", 0) > s0 for b in beats):
                        c.err(f"الجملة {s.get('i')} ({s0:.1f}–{s1:.1f}) بلا أي مشهد")

                # and a beat must not straddle more than 2 sentence boundaries
                for i, b in enumerate(beats):
                    frm, to = b.get("from", 0), b.get("to", 0)
                    inside = [s for s in sentences
                              if s.get("start", 0) >= frm - 0.05 and s.get("end", 0) <= to + 0.05]
                    if len(inside) > 2:
                        c.err(f"مشهد {i} يغطي {len(inside)} جمل كاملة "
                              f"({frm:.1f}–{to:.1f}) — قسّمه")

    return c


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("plan", type=Path)
    ap.add_argument("--timing", type=Path, default=None,
                    help="workspace/work/03-timing.json لتشغيل فحص التغطية")
    args = ap.parse_args()

    if not args.plan.exists():
        print(f"[X] الخطة غير موجودة: {args.plan}", file=sys.stderr)
        return 1

    c = check_plan(args.plan, args.timing)

    for w in c.warnings:
        print(f"[!] {w}")
    for e in c.errors:
        print(f"[X] {e}")

    if c.errors:
        print(f"\nفشل: {len(c.errors)} خطأ، {len(c.warnings)} تحذير. لا ترندر.")
        return 1

    print(f"\nنجح: {len(c.warnings)} تحذير. الخطة جاهزة للرندر.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
