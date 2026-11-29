# Film Lab — 48 Laws / NVIDIA / Short Explainers

مختبر فيديو بـ Remotion (4.0.543) يبني مقاطع عربية بأسلوب «Voiceover with Relevant B-Roll».

## الهوية
- نص التعليق في منتصف الشاشة، والتواريخ ذهبية بالوسط.
- ممنوع أي عنصر في الزوايا (لا ليبل، لا لوقو).
- b-roll حقيقي يوضّح كل جملة، مع دفع/بان بطيء.
- صوت HeyGen (Lucian) عبر OpenRouter، بلا موسيقى، مؤثرات على المعنى.

## التركيبات
| Composition | المدة | الموضوع |
|---|---|---|
| `Film180` | 175ث | 48 قانوناً للقوة — 3 قوانين مع قصص |
| `Film60v3` | 60ث | صعود نيفيديا (نسخة v3) |
| `Film48v2` | 60ث | 48 قانون — نسخة مختصرة |
| `Film30` | 30ث | نيفيديا بأسلوب وثائقي ورقي |
| `Film20` | 20ث | أغلى 30 ثانية (سوبر بول) |
| `Film` | 56ث | ليش الرجعة أسرع (طيران) |

## التشغيل
```
npm install
npx remotion studio
npx remotion render Film180 out.mp4 --crf=20 --concurrency=8
```

الصوت (`public/vo*.wav`) غير مرفوع (مولّد بسكربتات `assemble*.py` من `assets*/`)، وكذلك الرندرات النهائية.

## البحث والدراسات
- `C:\film\ref3\study.md` — دراسة مرجع KASEM (48 قانوناً).
- `C:\film\research\*.md` — مراجعات أدبيات (احتفاظ، مونتاج، سرد، عربي).
- `C:\film\power\content-research.md` — قواعد المحتوى الذكي.
- `C:\film\power\monitor-*.md` — نقد وكيل المراقبة.

## الأصول
صور من Wikimedia Commons (رخصة حرة) — التفاصيل في `public/power/SOURCES` إن وجد، و`public/nv2/SOURCES.md`.
