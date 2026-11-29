import re

p = r"C:\film\src\Film180.tsx"
s = open(p, encoding="utf-8").read()

def shift(m):
    f = float(m.group(1))
    t = float(m.group(2))
    nf = max(0.0, round(f - 5.0, 3))
    nt = max(0.0, round(t - 5.0, 3))
    return f"from: {nf}, to: {nt}"

s2, n = re.subn(r"from: ([\d.]+), to: ([\d.]+)", shift, s)
open(p, "w", encoding="utf-8", newline="\n").write(s2)
print("shifted", n)
