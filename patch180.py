p = r"C:\film\src\Film180.tsx"
s = open(p, encoding="utf-8").read()

old = '''  { from: 52.18, to: 71.13, bg: "power/vaux_gardens.jpg", pos: "50% 55%" },'''
new = '''  { from: 52.18, to: 58.4, bg: "power/vaux_gardens.jpg", pos: "50% 55%", text: "1661", color: GOLD, size: 170, date: true },
  { from: 58.4, to: 71.13, bg: "power/vaux_gardens.jpg", pos: "50% 45%" },'''
s = s.replace(old, new)

old2 = '''  { from: 98.32, to: 109.6, bg: "power/carthage.jpg", pos: "50% 40%", zoomFrom: 1.06, zoomTo: 1.16 },'''
new2 = '''  { from: 98.32, to: 102.9, bg: "power/carthage.jpg", pos: "50% 40%", zoomFrom: 1.06, zoomTo: 1.1 },
  { from: 102.9, to: 109.6, bg: "power/carthage.jpg", pos: "50% 45%", text: "146 ق.م", color: GOLD, size: 170, date: true, zoomFrom: 1.08, zoomTo: 1.16 },'''
s = s.replace(old2, new2)

old3 = '''  { from: 149.63, to: 160.26, bg: "power/notredame.jpg", pos: "50% 55%", bright: 0.62 },'''
new3 = '''  { from: 149.63, to: 156.5, bg: "power/notredame.jpg", pos: "50% 55%", bright: 0.62, text: "1804", color: GOLD, size: 170, date: true },
  { from: 156.5, to: 160.26, bg: "power/notredame.jpg", pos: "50% 45%", bright: 0.7 },'''
s = s.replace(old3, new3)

open(p, "w", encoding="utf-8", newline="\n").write(s)
print("patched", s.count('"date": true'))
