p = r"C:\film\src\Film180.tsx"
s = open(p, encoding="utf-8").read()

# 1) split the long closing shot into two different images
old = '{ from: 155.26, to: TOTAL, bg: "power/napoleon.jpg", pos: "50% 40%", bright: 0.5, zoomFrom: 1.04, zoomTo: 1.12 },'
new = '''{ from: 155.26, to: 165.2, bg: "power/napoleon_portrait.jpg", pos: "50% 35%", bright: 0.55, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 165.2, to: TOTAL, bg: "power/napoleon.jpg", pos: "50% 40%", bright: 0.45, zoomFrom: 1.06, zoomTo: 1.14 },'''
if old in s:
    s = s.replace(old, new)
else:
    # try shifted variant
    import re
    m = re.search(r'\{ from: 1\d\d\.\d+, to: TOTAL, bg: "power/napoleon\.jpg"[^}]*\},', s)
    if m:
        s = s.replace(m.group(0), new)

# 2) darken + crop the prison map
s = s.replace('bg: "power/prison.jpg", pos: "50% 50%", bright: 0.8', 'bg: "power/prison.jpg", pos: "50% 50%", bright: 0.5, zoomFrom: 1.12, zoomTo: 1.2')

open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok", "napoleon_portrait" in s, s.count('"power/prison.jpg"'))
