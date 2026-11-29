import io

p = r"C:\film\src\Film60v3.tsx"
s = open(p, encoding="utf-8").read()

s = s.replace(
    'beats: [{ at: 1.0, text: "1999", size: 190 }, { at: 4.2, text: "GeForce 256", size: 100 }]',
    'beats: [{ at: 1.0, text: "1999 — IPO يناير", size: 120 }, { at: 4.2, text: "بعد ٩ أشهر: GeForce 256", size: 84 }]',
)
s = s.replace(
    'bg: "nv2/stock-chart.jpg", beats: [{ at: 0.8, text: "السوق شافها كرت ألعاب", size: 62 }]',
    'bg: "nv2/office-90s.jpg", beats: [{ at: 0.8, text: "السوق شافها كرت ألعاب", size: 62 }]',
)
s = s.replace(
    '{ at: 0.8, text: "من بطاقة ألعاب، لمحرّك الذكاء الاصطناعي", size: 60 },',
    '{ at: 0.4, text: "2026 — 3.63 تريليون · الثالثة عالميًا", size: 44 }, { at: 3.2, text: "من بطاقة ألعاب، لمحرّك الذكاء الاصطناعي", size: 60 },',
)
s = s.replace(
    '{ at: 3.8, text: "الرهان بدأ قبل عشرين سنة... والقصة لسه ما خلصت", size: 46 }',
    '{ at: 6.0, text: "الرهان بدأ قبل عشرين سنة... والقصة لسه ما خلصت", size: 46 }',
)

open(p, "w", encoding="utf-8", newline="\n").write(s)
print("patched")
