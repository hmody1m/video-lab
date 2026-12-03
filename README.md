# video-lab — مختبر الفيديو العربي

فيديوهات وثائقية قصيرة بـ Remotion، بأسلوب مبني على **دراسة قياسية** لقناة Kasem (2.1M مشاهدة).

**الإصدار الحالي:** v5.1 — «48 قانون للقوة» · 175 ثانية · 1080p60 · 52 مشهداً

---

## ابدأ

```bash
npm install

# معاينة
npx remotion studio

# رندر
npx remotion render Film180v5 out.mp4 --crf=20 --concurrency=6

# صوت
ffmpeg -i out.mp4 -i public/vo180.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac \
  -b:a 192k -af "loudnorm=I=-17:TP=-1.5" -shortest final.mp4
```

**إن لم يفتح الفيديو على Windows** (Remotion يخرج `yuvj420p` أحياناً):
```bash
ffmpeg -i final.mp4 -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -vf "scale=in_range=full:out_range=tv" -c:a aac -b:a 192k out.mp4
```

---

## الوثائق

| الملف | المحتوى |
|---|---|
| **[HANDOFF.md](HANDOFF.md)** | **اقرأ هذا أولاً** — كل ما تحتاجه لبناء فيديو |
| **[docs/ASSET-PROTOCOL.md](docs/ASSET-PROTOCOL.md)** | **إلزامي** — كيف تبحث عن الصورة الصحيحة |
| [docs/STUDY-FULL.md](docs/STUDY-FULL.md) | الدراسة الكاملة (25 قسماً) |
| [docs/MATCH-RULES.md](docs/MATCH-RULES.md) | قواعد مطابقة الصورة للكلام |
| [docs/ref11-template.md](docs/ref11-template.md) | قالب إنتاج 180 ثانية |
| [docs/ASSETS.md](docs/ASSETS.md) | جرد الأصول مع الترخيص |

---

## المبادئ السبعة

1. **الصورة تشرح الكلمة** — اسم الشخص → صورته حصراً.
2. **الصورة تتغير كل ~3.3 ثانية** — الجملة تحمل 2–3 صور.
3. **البورتريهات كاملة** — `contain` لا `cover`.
4. **النص وسط الشاشة** — أبيض + أحمر فقط.
5. **افحص كل أصل بالعين قبل الرندر** — `scripts/check_assets.py`.
6. **كل صورة تحتاج جملة دفاعية** — `docs/asset-map.csv` + `scripts/check_match.py`.
7. **الكرت النصي يقطع حاد** — لا fade in على النص.

---

## الأدوات

```bash
python scripts/check_match.py                      # يفرض بروتوكول المطابقة (يفشل الرندر)
python scripts/check_assets.py src/Film180v5.tsx   # شيت أصول قبل الرندر
python scripts/qa_film.py out/final.mp4            # شيت إطارات بعد الرندر
python scripts/fetch_coverr.py                     # لقطات سينمائية مجانية
python scripts/fetch_archive.py                    # أرشيف ملك عام
python scripts/fetch_stills.py                     # صور Commons
python scripts/profile_reference.py <video>        # بروفايل بصري لمرجع
python scripts/pair_reference.py <id>              # ربط نص↔صورة لمرجع
```

---

## الترخيص

Coverr Free License · Internet Archive (Public Domain) · Wikimedia Commons (PD/CC).
كل أصل موثّق في `public/*/manifest.json`.
