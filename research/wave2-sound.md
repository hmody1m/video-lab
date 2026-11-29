# الصوت — المصادر

- [S1] https://www.loudmeter.net/youtube-loudness
- [S2] https://www.explainroo.com/guides/lufs-for-youtube/
- [S3] https://orec.live/audio-specs/youtube
- [S4] https://thesoundgroup.com/tools/loudness-penalty/youtube
- [S5] https://blog.frame.io/2021/08/16/premiere-pro-audio-mixing-basics/
- [S6] https://blog.frame.io/2017/08/09/audio-spec-sheet/
- [S7] https://www.premiumbeat.com/blog/how-to-set-audio-levels-for-video/
- [S8] https://www.premiumbeat.com/blog/video-tutorial-mixing-voice-over-with-music-bed-using-dynamic-controls/
- [S9] https://www.premiumbeat.com/blog/sound-design-101-making-your-film-sound-great/
- [S10] https://www.premiumbeat.com/blog/track-based-tricks-for-music-in-premiere-pro/
- [S11] https://www.soundonsound.com/techniques/ducking-mixdown
- [S12] https://www.soundonsound.com/people/producing-music-effects-major-tv-documentary-part-2
- [S13] https://www.soundonsound.com/people/producing-music-effects-major-tv-documentary-part-1
- [S14] https://www.asoundeffect.com/inside-the-creative-mind-of-documentary-sound-designer-peter-albrechtsen/
- [S15] https://www.asoundeffect.com/dialogue-editing-and-mixing/
- [S16] https://blog.frame.io/2022/03/10/recording-voiceovers-from-home-part-3-recording/
- [S17] https://blog.frame.io/2022/03/17/recording-voiceovers-from-home-part-4-finalizing/
- [S18] https://blog.frame.io/2022/03/03/remotely-recording-voiceovers-part-2-environment/
- [S19] https://www.premiumbeat.com/blog/recording-foley-and-sound-effects-the-fundamentals/
- [S20] https://www.asoundeffect.com/delivering-detailed-sound-for-documentary-never-look-away-with-bruno-barrett-garnie/

---

# القواعد

## 1) Loudness والنشر

1. يوتيوب يطبّع التشغيل عند ≈‑14 LUFS ويخفض الأعلى فقط؛ لا يرفع الأهدأ. الرقم قياس مستقل لا مواصفة رسمية (تحوّل إلى LUFS في 2019) [S1][S3].
2. سقف true peak عند ‑1 dBTP، لأن إعادة الترميز إلى AAC/Opus تُبرز inter‑sample peaks كتشويه [S1][S4].
3. الحوار/التعليق الصوتي على يوتيوب: ‑14 إلى ‑16 LUFS [S1].
4. المخلوط على ‑20 LUFS يُشغَّل 6 LU أخفض من الفيديو المجاور؛ وماستر ‑8 LUFS يُخفَّض ≈6 dB فيُدفع ثمن الديناميكية بلا مكسب [S1][S4].
5. تحقّق داخل يوتيوب: كليك يمين → Stats for nerds → content loudness [S1].
6. TikTok وInstagram أهدافهما أقل ثباتاً؛ اضبط ثبات الحوار بدل مطاردة رقم واحد [S2].
7. ملف الرفع: AAC‑LC أو Opus، 48 kHz، 384 kbps ستيريو [S3].
8. Stable volume مفعّلة افتراضياً للمشاهد وتغيّر الديناميكية عند التشغيل [S3].

## 2) هرمية الميكس

9. افصل التراكات: حوار أعلى، مؤثرات وسط، موسيقى bed أسفل [S5]. والقاعدة: «الحوار هو الملك» [S15].
10. لا تدع الميكس الكلي يتجاوز ‑6 dB (بعض المحترفين ‑10 dB) [S5].
11. متوسط الميكس الكلي ‑10 إلى ‑20 dB [S7].
12. ذروة البث: ‑10 dB في NTSC (spikes إلى ‑8)، و‑9 dB في PAL [S7].
13. الموسيقى كـunderscore تُبدأ من ‑22 إلى ‑18 dB قبل ضبط أي شيء آخر [S5].
14. اترك headroom في الماستر: ذروة ‑15 إلى ‑12 dB في أعلى لحظاتها [S9].
15. طريقة الـscoop: ارفع طرفي الطيف الموسيقي واخفض الوسط الذي يزاحم الصوت؛ حضور الصوت حول 1–2 kHz [S5][S10].
16. preset الحوار: roll‑off تحت 100 Hz، خفض لطيف عند 300 Hz، ورفع من 4 kHz [S5].
17. عند التسليم لجهة بث: dipped stems تنخفض مع الحوار، وundipped تبقى ثابتة [S6].

## 3) Ducking

18. Sidechain ducking: threshold ≈‑60 dB وratio ≈1.04:1، وgain reduction لا يتجاوز 2 dB [S11].
19. attack ≈10 ms، وsend pre‑fader حتى لا يتأثر الضبط بفيدر الصوت لاحقاً [S11].
20. الإفراط في الخفض يخلق انتقالات غير موسيقية بين الجُمل [S11].
21. عملياً: keyframe الـducking على submix الموسيقى، فتبدّل الأغنية دون إعادة الرسم [S10].
22. مرجع جاهز: VO بذروة ‑6 dB والموسيقى على ‑18 dB [S8].
23. لاختراق أوضح: +4 dB حول 5 kHz، compressor threshold ‑12 dB بنسبة 2:1 و+3 dB makeup، وlimiter عند ‑6 dB [S8].

## 4) المؤثرات في الوثائقي

24. المؤثرات للقطات المتحركة فقط؛ الصور الثابتة تحمل موسيقى وتعليقاً بلا مؤثرات [S12].
25. أحياناً الحذف أقوى: مشهد القطارات كان أوقع بلا أصوات قطار ولا حشد [S12].
26. الـambience هو ما يميّز العمل، لا المؤثرات الحدثية [S12][S13].
27. التقدير الإنتاجي: 65% من اللقطات تحتاج مؤثرات/موسيقى جديدة، والواقع 90% (الحلقة الأولى ~100%) [S13].
28. Foley في الوثائقي يُسجَّل «بشكل سيئ» عمداً ليطابق خشونة صوت الموقع [S14].
29. طابق المايك مع الموقع: shotgun للخارج ليقارب تسجيل الموقع [S19].
30. الأرشيف الرديء: نظّفه لصالح وضوح الحوار، ثم أضف design غير حرفي [S20].

## 5) الصوت البشري

31. مستوى التسجيل ‑18 إلى ‑4 dBFS، ولا يلمس 0 dBFS؛ و48 kHz كافٍ للتعليق الصوتي [S16].
32. مدى الصوت: ذكوري 100 Hz–8 kHz، وأنثوي 350 Hz–17 kHz [S16].
33. Normalize إلى 0 أو ‑0.1 dB، أو أخفض السقف إذا ستضيف موسيقى لاحقاً [S17].
34. عزل الغرفة: علب البيض عديمة الجدوى (NRC 0.4)؛ البطانيات الثقيلة هي الحل الرخيص الفعّال [S18].
35. الموسيقى تُسانِد عاطفة قائمة في المشهد ولا تصنعها، ولا تتكلم أثناء تسجيل الـambience [S14].

---

**ملاحظة تحقّق:** كل رقم مأخوذ حرفياً من صفحة مصدره؛ لم تُضف قواعد من خارج المصادر.
