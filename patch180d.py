p = r"C:\film\src\Film180.tsx"
s = open(p, encoding="utf-8").read()

old = '{ from: 98.32, to: 109.6, bg: "power/carthage_byrsa.jpg", pos: "50% 50%", bright: 0.65, zoomFrom: 1.05, zoomTo: 1.14 },'
new = '''{ from: 98.32, to: 102.9, bg: "power/carthage_byrsa.jpg", pos: "50% 50%", bright: 0.65, zoomFrom: 1.04, zoomTo: 1.08 },
  { from: 102.9, to: 109.6, bg: "power/carthage_byrsa.jpg", pos: "50% 55%", bright: 0.55, text: "146 ق.م", color: GOLD, size: 170, date: true, zoomFrom: 1.06, zoomTo: 1.14 },'''

s = s.replace(old, new)
open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok" if "146" in s else "MISS")
