# video-lab — مختبر الفيديو العربي

فيديوهات وثائقية قصيرة بـ Remotion، بأسلوب مبني على **دراسة قياسية** لقناة Kasem (2.1M مشاهدة).

**الإصدار الحالي:** v5.1 — «48 قانون للقوة» · 175 ثانية · 1080p60 · 52 مشهداً

---

## ابدأ

```bash
npm install
npx remotion studio
```

### الطريقة الجديدة (v6) — تكتب خطة، لا كود

```bash
python scripts/check_plan.py plans/myfilm.json --timing workspace/work/03-timing.json
python scripts/build_audio.py plans/myfilm.json --out public/mix_myfilm.wav
npx remotion render FilmPlan out/myfilm.mp4 --props=plans/myfilm.json --crf=20 --concurrency=6
```

**اقرأ [`workspace/WORKSPACE.md`](workspace/WORKSPACE.md)** — العقد الكامل:
المراحل الخمس، الأنواع الاثنا عشر للمشاهد، والبهارات العشر المقيسة من المرجع.

مثال جاهز: [`plans/strong120.json`](plans/strong120.json) — 46 مشهداً، 121.5ث.

### الطريقة القديمة — كومبوزيشن React (v5 وما قبل)

```bash
npx remotion render Film180v5 out.mp4 --crf=20 --concurrency=6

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
| **[workspace/WORKSPACE.md](workspace/WORKSPACE.md)** | **اقرأ هذا أولاً** — عقد الإنتاج: 5 مراحل + 12 نوع مشهد + 10 بهارات |
| **[HANDOFF.md](HANDOFF.md)** | خريطة المشروع الكاملة والأوامر |
| **[docs/ASSET-PROTOCOL.md](docs/ASSET-PROTOCOL.md)** | **إلزامي** — كيف تبحث عن الصورة الصحيحة |
| [docs/STUDY-FULL.md](docs/STUDY-FULL.md) | الدراسة الكاملة (25 قسماً) |
| [docs/MATCH-RULES.md](docs/MATCH-RULES.md) | قواعد مطابقة الصورة للكلام |
| [docs/ref11-template.md](docs/ref11-template.md) | قالب إنتاج 180 ثانية |
| [docs/ASSETS.md](docs/ASSETS.md) | جرد الأصول مع الترخيص |

---

---

## اللغات (v5.2)

الريبو يدعم **كل اللغات**، مو العربية فقط.

الملف المركزي: `src/i18n.ts`

```tsx
import { norm, font, dir as textDir, pick } from "./i18n";

const L = norm(lang);            // "ar" | "en" | "fr" | ...
const D = textDir(L);            // "rtl" | "ltr" — يشتغل تلقائياً للعربية والفارسية والأردية
const F = font(L);               // خط مناسب للنص
```

### كيف تبدّل لغة فيلم

كل كومبوزيشن تاخذ `lang` كـprop:

```bash
# عرض بالإنجليزية
npx remotion still Film120 out.png --props='{"lang":"en"}'

# رندر بالفرنسية
npx remotion render Film120 out.mp4 --props='{"lang":"fr"}'
```

أو غيّر `defaultProps` في `src/Root.tsx`:
```tsx
<Composition id="Film120" component={Film120}
  defaultProps={{ lang: "en" }} ... />
```

### اللغات المدعومة

| فئة | اللغات |
|---|---|
| **RTL** | العربية · الفارسية · الأردية · العبرية · البشتوية · السندية · الأويغورية |
| **LTR** | الإنجليزية · الفرنسية · الإسبانية · الألمانية · الإيطالية · البرتغالية · الروسية · التركية · الهندية · الإندونيسية · الملايوية · الصينية · اليابانية · الكورية |

**آلية الاتجاه:** `dir()` يقرأ أول مقطع من كود اللغة (`ar-IQ` → `ar`) ويحدد RTL/LTR تلقائياً. لا حاجة لتعديل أي شي عند إضافة لغة جديدة.

**الخطوط:** `font()` يعطى سلسلة احتياطية:
- RTL → `Cairo` → `IBM Plex Sans Arabic` → `Noto Sans Arabic` → النظام
- LTR → `Space Grotesk` → `IBM Plex Sans Arabic` → `Noto Sans` → النظام

النظام يكمل أي نص لا يغطيه الخط الأول (CJK، ديفاناغاري، سيريلية).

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
python scripts/check_plan.py plans/x.json --timing work/03-timing.json
                                              # ★ يفرض 14 قاعدة على الخطة (يفشل الرندر)
python scripts/build_audio.py plans/x.json --out public/mix_x.wav
                                              # ★ موسيقى + whoosh + تطبيع −17 LUFS
python scripts/make_timing.py --vo-json src/vo120.json --assembler heygen_strong120.py \
    --voice vo120.wav                         # يبني work/03-timing.json من فيلم موجود
python scripts/check_match.py                 # بروتوكول المطابقة للأفلام القديمة
python scripts/check_assets.py src/Film180v5.tsx   # شيت أصول قبل الرندر
python scripts/qa_film.py out/final.mp4       # شيت إطارات بعد الرندر
python scripts/fetch_coverr.py                # لقطات سينمائية مجانية
python scripts/fetch_archive.py               # أرشيف ملك عام
python scripts/fetch_stills.py                # صور Commons
python scripts/profile_reference.py <video>   # بروفايل بصري لمرجع
python scripts/pair_reference.py <id>         # ربط نص↔صورة لمرجع
```

---

## الترخيص

Coverr Free License · Internet Archive (Public Domain) · Wikimedia Commons (PD/CC).
كل أصل موثّق في `public/*/manifest.json`.
