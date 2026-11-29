p = r"C:\film\src\Film180.tsx"
s = open(p, encoding="utf-8").read()

old = '''  { from: 109.6, to: 114.75, bg: "power/carthage.jpg", pos: "50% 40%" },
  { from: 114.75, to: 121.96, bg: "power/roman_bust.jpg", pos: "50% 25%", bright: 0.8 },'''
new = '''  { from: 109.6, to: 121.96, bg: "power/carthage_byrsa.jpg", pos: "50% 62%", bright: 0.6, zoomFrom: 1.04, zoomTo: 1.14 },'''

s = s.replace(old, new)
open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok" if new in s else "MISS")
