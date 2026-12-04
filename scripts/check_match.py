"""Enforce the word-to-image matching protocol (docs/ASSET-PROTOCOL.md).

Usage:
    python scripts/check_match.py                      # whole project
    python scripts/check_match.py --strict             # warnings become errors

Exit code 1 = the film is not ready to render.
"""
import os, re, sys, csv, json
from collections import Counter

STRICT = "--strict" in sys.argv
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP_CSV = os.path.join(ROOT, "docs", "asset-map.csv")
# optional: --film Film120 uses docs/asset-map-120.csv and src/Film120.tsx
FILM = None
for i, a in enumerate(sys.argv):
    if a == "--film" and i + 1 < len(sys.argv):
        FILM = sys.argv[i + 1]
if FILM:
    MAP_CSV = os.path.join(ROOT, "docs", f"asset-map-{FILM.replace('Film','')}.csv")
if FILM:
    SRC = os.path.join(ROOT, "src", FILM + ".tsx")
    if not os.path.exists(SRC):
        print(f"no such composition: {SRC}"); sys.exit(2)
else:
    SRC_CANDIDATES = [f for f in os.listdir(os.path.join(ROOT, "src"))
                      if f.startswith("Film180v") and f.endswith(".tsx")]
    SRC = os.path.join(ROOT, "src", sorted(SRC_CANDIDATES)[-1]) if SRC_CANDIDATES else None

BANNED_REASONS = ("generic", "similar", "mood", "atmosphere", "feeling", "vibe",
                  "عشوائي", "مشابه", "عامة", "جو")
MAX_REUSE = 2          # same asset may appear at most this many times
MAX_TIER_FOR_PERSON = 3

failures, warnings = [], []


def fail(msg):
    failures.append(msg)


def warn(msg):
    if STRICT:
        failures.append(msg)
    else:
        warnings.append(msg)


# ------------------------------------------------------------------ 1) the map exists
if not os.path.exists(MAP_CSV):
    fail(f"missing {os.path.relpath(MAP_CSV, ROOT)} — the matching protocol requires it "
         f"before any render (see docs/ASSET-PROTOCOL.md §2)")
    rows = []
else:
    with open(MAP_CSV, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    required = {"time", "sentence", "entity", "asset", "tier", "source_url", "reason"}
    missing = required - set(rows[0].keys() if rows else [])
    if missing:
        fail(f"asset-map.csv is missing columns: {', '.join(sorted(missing))}")

# ------------------------------------------------------------------ 2) composition
if not SRC:
    fail("no Film180v*.tsx found in src/")
    code, used = "", []
else:
    code = open(SRC, encoding="utf-8").read()
    used = re.findall(r'src:\s*"([^"]+)"', code)

    m = re.search(r"PORTRAITS\s*=\s*new Set(?:<[^>]*>)?\(\s*\[(.*?)\]\s*\)", code, re.S)
    declared_portraits = set(re.findall(r'"([^"]+)"', m.group(1))) if m else set()

    # every still must exist on disk
    from PIL import Image
    for a in sorted(set(used)):
        p = os.path.join(ROOT, "public", a)
        if not os.path.exists(p):
            fail(f"asset referenced but missing on disk: {a}")
            continue
        if a.startswith(("archive/", "paint/", "power/", "library/")):
            im = Image.open(p)
            w, h = im.size
            if w / h < 0.85 and a not in declared_portraits:
                fail(f"portrait not in PORTRAITS (will be cropped by cover): {a}")

    # reuse budget
    for asset, n in Counter(used).items():
        if n > MAX_REUSE:
            fail(f"'{asset}' used {n} times (max {MAX_REUSE}) — repeated asset reads as padding")
        elif n == MAX_REUSE:
            warn(f"'{asset}' used twice — confirm the second use is intentional")

    # text cards must cut in, never fade in
    if "Math.max(0.3, E(t, 0.3, 0.85))" in code:
        fail("text card still fades in — cards must CUT in (no opacity ramp)")
    for bad in re.findall(r"opacity:\s*Math\.max\(0\.\d+,\s*E\(t,\s*0\.\d+", code):
        fail(f"text opacity ramp found: {bad}")

# ------------------------------------------------------------------ 3) map rows
seen_assets = Counter()
for i, r in enumerate(rows, start=2):
    asset = (r.get("asset") or "").strip()
    reason = (r.get("reason") or "").strip()
    if asset in ("[card]", "[black]"):
        if not reason:
            fail(f"row {i}: {asset} needs a reason too")
        continue
    tier = (r.get("tier") or "").strip()
    entity = (r.get("entity") or "").strip().lower()

    if not asset:
        fail(f"row {i}: no asset for entity '{r.get('entity')}'")
        continue
    if not reason:
        fail(f"row {i}: '{asset}' has no reason — every asset needs a one-line defence")
    elif any(b in reason.lower() for b in BANNED_REASONS):
        fail(f"row {i}: reason for '{asset}' is not a justification: '{reason}'")
    if not r.get("source_url"):
        warn(f"row {i}: '{asset}' has no source_url")

    try:
        t = int(tier)
    except (TypeError, ValueError):
        fail(f"row {i}: bad tier '{tier}'")
        t = 0

    if entity.startswith(("person", "شخص")) and t > MAX_TIER_FOR_PERSON:
        fail(f"row {i}: a named person must be found in tier <= {MAX_TIER_FOR_PERSON}, "
             f"got tier {t} — replace the picture or use a text card")

    if t == 5:
        warn(f"row {i}: '{asset}' is a tier-5 stand-in — confirm it has no identifying landmarks")

    seen_assets[asset] += 1
    if asset not in used:
        fail(f"row {i}: '{asset}' is in the map but never appears in {os.path.basename(SRC)}")

# ------------------------------------------------------------------ 4) sentences covered
if used and rows:
    in_composition = set(used)
    in_map = {r.get("asset", "").strip() for r in rows}
    unmapped = in_composition - in_map
    for a in sorted(unmapped):
        if a.startswith(("clips/", "archive/", "paint/", "power/", "library/")):
            fail(f"'{a}' is in the film but not in the asset map — no recorded justification")

# ------------------------------------------------------------------ report
print(f"source: {os.path.relpath(SRC, ROOT) if SRC else '—'}")
print(f"assets used: {len(set(used))} · map rows: {len(rows)}")

if warnings:
    print(f"\n{len(warnings)} warning(s):")
    for w in warnings:
        print("  !", w)

if failures:
    print(f"\n{len(failures)} FAILURE(S) — do not render:")
    for f_ in failures:
        print("  x", f_)
    sys.exit(1)

print("\nOK — matching protocol satisfied.")
