#!/usr/bin/env python
"""Build workspace/work/03-timing.json from a vo<N>.json + the sentence list.

The existing films carry sentence start times (src/vo*.json) and the sentence
text lives in the assemble script. This stitches them into the timing file the
workspace contract expects, so check_plan.py can verify coverage against the
same clock the renderer uses.
"""
from __future__ import annotations

import argparse
import ast
import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent


def sentences_from_python(path: Path) -> list[str]:
    """Pull the SENTENCES = [...] literal out of a .py file without running it.

    Uses ast, so escapes, concatenation and quoting are handled exactly as
    Python would — a regex here mangles Arabic strings that contain quotes.
    """
    src = path.read_text(encoding="utf-8")
    tree = ast.parse(src)
    for node in ast.walk(tree):
        if not isinstance(node, ast.Assign):
            continue
        names = [t.id for t in node.targets if isinstance(t, ast.Name)]
        if "SENTENCES" in names:
            value = ast.literal_eval(node.value)
            if isinstance(value, list) and all(isinstance(x, str) for x in value):
                return value
    raise SystemExit(f"no literal SENTENCES = [...] list in {path}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--vo-json", type=Path, required=True, help="src/vo120.json")
    ap.add_argument("--assembler", type=Path, required=True, help="assemble120.py")
    ap.add_argument("--voice", required=True, help="public/vo120.wav")
    ap.add_argument("--out", type=Path,
                    default=ROOT / "workspace/work/03-timing.json")
    args = ap.parse_args()

    vo = json.loads(args.vo_json.read_text(encoding="utf-8"))
    starts: dict[str, float] = vo["starts"]
    total: float = vo["total"]
    texts = sentences_from_python(args.assembler)

    n = len(starts)
    if n != len(texts):
        raise SystemExit(f"mismatch: {n} starts vs {len(texts)} sentences")

    keys = sorted(starts, key=int)
    sentences = []
    for i, k in enumerate(keys):
        s = starts[k]
        e = starts[keys[i + 1]] if i + 1 < len(keys) else total
        sentences.append({
            "i": int(k),
            "start": round(s, 3),
            "end": round(e, 3),
            "text": texts[i],
        })

    data = {
        "voice": args.voice,
        "total": round(total, 3),
        "sentences": sentences,
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"wrote {args.out}  ({len(sentences)} sentences, {total:.2f}s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
