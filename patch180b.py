import re

p = r"C:\film\src\Film180.tsx"
s = open(p, encoding="utf-8").read()

start = s.index("const SHOTS: ShotCfg[] = [")
end = s.index("];", start) + 2

new = '''const SHOTS: ShotCfg[] = [
  { from: 0, to: 8.0, bg: "power/notredame.jpg", pos: "50% 45%", bright: 0.5 },
  { from: 8.0, to: 17.1, bg: "power/napoleon_portrait.jpg", pos: "50% 30%", bright: 0.6, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 17.1, to: 24.45, bg: "power/napoleon.jpg", pos: "50% 45%" },
  { from: 24.45, to: 34.26, bg: "power/vaux.jpg", pos: "50% 55%" },
  { from: 34.26, to: 38.55, bg: "power/napoleon.jpg", pos: "50% 65%", bright: 0.4 },
  { from: 38.55, to: 43.62, bg: "power/vaux_gardens.jpg", pos: "50% 40%", text: "القانون الأول", color: GOLD, size: 96, date: true },
  { from: 43.62, to: 52.18, bg: "power/louis14.jpg", pos: "50% 22%", bright: 0.85 },
  { from: 52.18, to: 58.4, bg: "power/vaux_gardens.jpg", pos: "50% 55%", text: "1661", color: GOLD, size: 170, date: true },
  { from: 58.4, to: 71.13, bg: "power/fouquet.jpg", pos: "40% 30%", bright: 0.9, zoomFrom: 1.06, zoomTo: 1.16 },
  { from: 71.13, to: 81.58, bg: "power/vaux_aerial.jpg", pos: "50% 55%", bright: 0.7 },
  { from: 81.58, to: 94.47, bg: "power/prison.jpg", pos: "50% 50%", bright: 0.8 },
  { from: 94.47, to: 98.32, bg: "power/carthage.jpg", pos: "50% 45%", text: "القانون الخامس عشر", color: GOLD, size: 84, date: true },
  { from: 98.32, to: 109.6, bg: "power/carthage_byrsa.jpg", pos: "50% 50%", bright: 0.65, zoomFrom: 1.05, zoomTo: 1.14 },
  { from: 109.6, to: 114.75, bg: "power/carthage.jpg", pos: "50% 40%" },
  { from: 114.75, to: 121.96, bg: "power/roman_bust.jpg", pos: "50% 25%", bright: 0.8 },
  { from: 121.96, to: 130.3, bg: "power/versailles_hall.jpg", pos: "50% 45%", bright: 0.55 },
  { from: 130.3, to: 134.92, bg: "power/napoleon.jpg", pos: "50% 30%", text: "القانون الرابع والثلاثون", color: GOLD, size: 76, date: true },
  { from: 134.92, to: 149.63, bg: "power/napoleon.jpg", pos: "50% 45%" },
  { from: 149.63, to: 156.5, bg: "power/notredame_ext.jpg", pos: "50% 55%", bright: 0.55, text: "1804", color: GOLD, size: 170, date: true },
  { from: 156.5, to: 160.26, bg: "power/notredame.jpg", pos: "50% 45%", bright: 0.7 },
  { from: 160.26, to: TOTAL, bg: "power/napoleon.jpg", pos: "50% 40%", bright: 0.5, zoomFrom: 1.04, zoomTo: 1.12 },
];'''

s = s[:start] + new + s[end:]
open(p, "w", encoding="utf-8", newline="\n").write(s)
print("shots replaced", len(re.findall(r"from:", new)))
