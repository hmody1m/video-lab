p = r"C:\film\src\Film48v2.tsx"
s = open(p, encoding="utf-8").read()

s = s.replace(
    "type ShotCfg = { from: number; to: number; bg: string; pos?: string; text?: string; size?: number; color?: string };",
    "type ShotCfg = { from: number; to: number; bg: string; pos?: string; text?: string; size?: number; color?: string; bright?: number; zoom?: number };",
)
s = s.replace(
    "  const z = 1.02 + 0.07 * (t / dur);",
    "  const z = (s.zoom ?? 1.02) + 0.07 * (t / dur);",
)
s = s.replace(
    'filter: "brightness(.6) saturate(.92)",',
    'filter: `brightness(${s.bright ?? 0.6}) saturate(.92)`,',
)
s = s.replace(
    '{ from: S[3].start, to: S[4].start, bg: "power/fouquet.jpg", pos: "50% 25%", text: "1661", size: 170, color: GOLD },',
    '{ from: S[3].start, to: S[4].start, bg: "power/fouquet.jpg", pos: "40% 30%", text: "1661", size: 170, color: GOLD, bright: 0.95, zoom: 1.12 },',
)
s = s.replace(
    '{ from: S[6].start, to: S[7].start, bg: "power/carthage.jpg", text: "القانون الخامس عشر", size: 82 },',
    '{ from: S[6].start, to: S[7].start, bg: "power/carthage.jpg", text: "القانون الخامس عشر", size: 82, zoom: 1.18 },',
)
s = s.replace(
    '{ from: S[8].start, to: S[9].start, bg: "power/carthage.jpg", pos: "50% 60%", text: "146 ق.م", size: 170, color: GOLD },',
    '{ from: S[8].start, to: S[9].start, bg: "power/carthage.jpg", pos: "50% 60%", text: "146 ق.م", size: 170, color: GOLD, zoom: 1.18 },',
)
s = s.replace(
    '{ from: S[9].start, to: S[10].start, bg: "power/carthage.jpg", pos: "50% 30%" },',
    '{ from: S[9].start, to: S[10].start, bg: "power/carthage.jpg", pos: "50% 30%", zoom: 1.18 },',
)
s = s.replace(
    '{ from: S[11].start, to: S[12].start, bg: "power/napoleon.jpg", pos: "50% 60%", text: "1804", size: 170, color: GOLD },',
    '{ from: S[11].start, to: S[12].start, bg: "power/napoleon.jpg", pos: "50% 60%", text: "1804", size: 170, color: GOLD, bright: 0.8 },',
)
open(p, "w", encoding="utf-8", newline="\n").write(s)
print("patched")
