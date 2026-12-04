/* ---------------------------------------------------------------------------
   All on-screen text for every composition, per language.

   Add a language by adding its key to each entry. Anything missing falls
   back to Arabic, then English — see pick() in i18n.ts.
--------------------------------------------------------------------------- */
import type { Lang } from "./i18n";

export type TextSet = Partial<Record<Lang, string>>;

/* ---- Film120 — "how to become a stronger person" ------------------------ */
export const T120 = {
  title: {
    ar: "كيف تصبح شخصًا أقوى",
    en: "How to Become a Stronger Person",
    fr: "Comment devenir une personne plus forte",
    es: "Cómo convertirte en una persona más fuerte",
    de: "Wie man ein stärkerer Mensch wird",
    tr: "Nasıl daha güçlü bir insan olunur",
    fa: "چگونه انسان قوی‌تری شویم",
    ru: "Как стать сильнее",
    hi: "अधिक मजबूत इंसान कैसे बनें",
    id: "Cara menjadi pribadi yang lebih kuat",
    zh: "如何成为更强大的人",
    ja: "どうすればもっと強い人になれるのか",
    ko: "더 강한 사람이 되는 법",
  } as TextSet,

  law1_title: { ar: "القاعدة الأولى", en: "Rule One", fr: "Première règle", es: "Regla uno", de: "Erste Regel", tr: "Birinci Kural", fa: "قاعده اول", ru: "Правило первое", hi: "पहला नियम", id: "Aturan Pertama", zh: "第一条", ja: "第一のルール", ko: "첫 번째 규칙" } as TextSet,
  law1_body: { ar: "اوقف تشرح نفسك", en: "Stop explaining yourself", fr: "Cessez de vous justifier", es: "Deja de explicarte", de: "Hör auf, dich zu rechtfertigen", tr: "Kendini açıklamayı bırak", fa: "از توضیح دادن خود دست بردار", ru: "Перестань оправдываться", hi: "खुद को समझाना बंद करें", id: "Berhenti menjelaskan dirimu", zh: "别再解释自己", ja: "自分を説明するのをやめよ", ko: "자신을 설명하지 마라" } as TextSet,

  law2_title: { ar: "القاعدة الثانية", en: "Rule Two", fr: "Deuxième règle", es: "Regla dos", de: "Zweite Regel", tr: "İkinci Kural", fa: "قاعده دوم", ru: "Правило второе", hi: "दूसरा नियम", id: "Aturan Kedua", zh: "第二条", ja: "第二のルール", ko: "두 번째 규칙" } as TextSet,
  law2_body: { ar: "اتقن شيئًا واحدًا خارقًا", en: "Master one thing completely", fr: "Maîtrisez une seule chose", es: "Domina una sola cosa", de: "Meistere eine einzige Sache", tr: "Tek bir şeyde ustalaş", fa: "در یک چیز استاد شو", ru: "Освой одну вещь до конца", hi: "एक चीज़ में महारत हासिल करें", id: "Kuasai satu hal sepenuhnya", zh: "把一件事做到极致", ja: "一つのことを極めよ", ko: "한 가지를 완전히 익혀라" } as TextSet,

  law3_title: { ar: "القاعدة الثالثة", en: "Rule Three", fr: "Troisième règle", es: "Regla tres", de: "Dritte Regel", tr: "Üçüncü Kural", fa: "قاعده سوم", ru: "Правило третье", hi: "तीसरा नियम", id: "Aturan Ketiga", zh: "第三条", ja: "第三のルール", ko: "세 번째 규칙" } as TextSet,
  law3_body: { ar: "تحمّل المسؤولية أولًا", en: "Take responsibility first", fr: "Assumez d'abord la responsabilité", es: "Asume la responsabilidad primero", de: "Übernimm zuerst Verantwortung", tr: "Önce sorumluluk al", fa: "اول مسئولیت را بپذیر", ru: "Сначала возьми ответственность", hi: "पहले ज़िम्मेदारी लें", id: "Ambil tanggung jawab lebih dulu", zh: "先承担责任", ja: "まず責任を取れ", ko: "먼저 책임을 져라" } as TextSet,

  law4_title: { ar: "القاعدة الرابعة", en: "Rule Four", fr: "Quatrième règle", es: "Regla cuatro", de: "Vierte Regel", tr: "Dördüncü Kural", fa: "قاعده چهارم", ru: "Правило четвёртое", hi: "चौथा नियम", id: "Aturan Keempat", zh: "第四条", ja: "第四のルール", ko: "네 번째 규칙" } as TextSet,
  law4_body: { ar: "اصمت حين ينتظرون ردّ فعل", en: "Stay silent when they want a reaction", fr: "Restez silencieux quand ils veulent une réaction", es: "Calla cuando esperan una reacción", de: "Schweig, wenn sie eine Reaktion wollen", tr: "Tepki beklediklerinde sus", fa: "وقتی واکنش می‌خواهند سکوت کن", ru: "Молчи, когда ждут реакции", hi: "जब वे प्रतिक्रिया चाहें, चुप रहें", id: "Diam saat mereka menunggu reaksi", zh: "他们想要反应时保持沉默", ja: "反応を求められたら黙れ", ko: "반응을 기다릴 때 침묵하라" } as TextSet,

  law5_title: { ar: "القاعدة الخامسة", en: "Rule Five", fr: "Cinquième règle", es: "Regla cinco", de: "Fünfte Regel", tr: "Beşinci Kural", fa: "قاعده پنجم", ru: "Правило пятое", hi: "पाँचवाँ नियम", id: "Aturan Kelima", zh: "第五条", ja: "第五のルール", ko: "다섯 번째 규칙" } as TextSet,
  law5_body: { ar: "لا تحكِ وجعك للجميع", en: "Don't tell everyone your pain", fr: "Ne racontez pas votre douleur à tous", es: "No cuentes tu dolor a todos", de: "Erzähl nicht allen deinen Schmerz", tr: "Acını herkese anlatma", fa: "دردت را به همه نگو", ru: "Не рассказывай всем о своей боли", hi: "अपना दर्द सबको मत बताएँ", id: "Jangan ceritakan sakitmu ke semua orang", zh: "别把你的痛苦告诉所有人", ja: "痛みを皆に話すな", ko: "아픔을 모두에게 말하지 마라" } as TextSet,

  closing: { ar: "اصمت. اتقن. تحمّل.", en: "Be silent. Master. Endure.", fr: "Tais-toi. Maîtrise. Endure.", es: "Calla. Domina. Resiste.", de: "Schweig. Meistere. Ertrage.", tr: "Sus. Ustalaş. Dayan.", fa: "سکوت. تسلط. تحمل.", ru: "Молчи. Освой. Выдержи.", hi: "चुप रहो. महारत. सहो.", id: "Diam. Kuasai. Bertahan.", zh: "沉默。精通。坚持。", ja: "黙れ。極めよ。耐えよ。", ko: "침묵하라. 익혀라. 견뎌라." } as TextSet,
};

/* ---- Film180v5 — the 48 Laws film -------------------------------------- */
export const T180 = {
  book: { ar: "كتاب 48 قانونًا للقوة", en: "The 48 Laws of Power", fr: "Les 48 lois du pouvoir", es: "Las 48 leyes del poder", de: "Die 48 Gesetze der Macht", tr: "İktidarın 48 Yasası", fa: "۴۸ قانون قدرت", ru: "48 законов власти", hi: "शक्ति के 48 नियम", id: "48 Hukum Kekuasaan", zh: "权力的48条法则", ja: "権力の48法則", ko: "권력의 48법칙" } as TextSet,
  laws48: { ar: "ثمانية وأربعون قانونًا", en: "Forty-Eight Laws", fr: "Quarante-huit lois", es: "Cuarenta y ocho leyes", de: "Achtundvierzig Gesetze", tr: "Kırk Sekiz Yasa", fa: "چهل و هشت قانون", ru: "Сорок восемь законов", hi: "अड़तालीस नियम", id: "Empat Puluh Delapan Hukum", zh: "四十八条法则", ja: "四十八の法則", ko: "마흔여덟 법칙" } as TextSet,
  three_stories: { ar: "ثلاثة قوانين. ثلاث قصص.", en: "Three laws. Three stories.", fr: "Trois lois. Trois histoires.", es: "Tres leyes. Tres historias.", de: "Drei Gesetze. Drei Geschichten.", tr: "Üç yasa. Üç hikâye.", fa: "سه قانون. سه داستان.", ru: "Три закона. Три истории.", hi: "तीन नियम। तीन कहानियाँ।", id: "Tiga hukum. Tiga kisah.", zh: "三条法则。三个故事。", ja: "三つの法則。三つの物語。", ko: "세 가지 법칙. 세 가지 이야기." } as TextSet,
  paid_price: { ar: "دفع أصحابها الثمن", en: "their owners paid the price", fr: "leurs auteurs en ont payé le prix", es: "sus dueños pagaron el precio", de: "ihre Besitzer zahlten den Preis", tr: "sahipleri bedelini ödedi", fa: "صاحبانشان بها پرداختند", ru: "их владельцы заплатили цену", hi: "उनके मालिकों ने कीमत चुकाई", id: "pemiliknya membayar harganya", zh: "拥有者付出了代价", ja: "持ち主は代償を払った", ko: "소유자들은 대가를 치렀다" } as TextSet,
  law1: { ar: "القانون الأول", en: "Law One", fr: "Loi un", es: "Ley uno", de: "Erstes Gesetz", tr: "Birinci Yasa", fa: "قانون اول", ru: "Закон первый", hi: "पहला नियम", id: "Hukum Pertama", zh: "第一条", ja: "第一の法則", ko: "첫 번째 법칙" } as TextSet,
  law1_body: { ar: "لا تتجاوز سيدك", en: "Never Outshine the Master", fr: "Ne faites pas d'ombre au maître", es: "Nunca eclipses al maestro", de: "Überstrahle niemals den Herrn", tr: "Efendini asla gölgede bırakma", fa: "هرگز بر ارباب خود سایه نینداز", ru: "Никогда не затмевай господина", hi: "अपने स्वामी को कभी पीछे मत छोड़ो", id: "Jangan pernah menyaingi tuanmu", zh: "绝不要盖过你的主人", ja: "主人を凌ぐな", ko: "주인을 능가하지 마라" } as TextSet,
  law15: { ar: "القانون الخامس عشر", en: "Law Fifteen", fr: "Loi quinze", es: "Ley quince", de: "Fünfzehntes Gesetz", tr: "On Beşinci Yasa", fa: "قانون پانزدهم", ru: "Закон пятнадцатый", hi: "पंद्रहवाँ नियम", id: "Hukum Kelima Belas", zh: "第十五条", ja: "第十五の法則", ko: "열다섯 번째 법칙" } as TextSet,
  law15_body: { ar: "اسحق عدوك تمامًا", en: "Crush Your Enemy Totally", fr: "Écrasez votre ennemi totalement", es: "Aplasta a tu enemigo por completo", de: "Zermalme deinen Feind völlig", tr: "Düşmanını tamamen ez", fa: "دشمنت را کاملاً درهم بکوب", ru: "Уничтожь врага полностью", hi: "अपने शत्रु को पूरी तरह कुचलो", id: "Hancurkan musuhmu sepenuhnya", zh: "彻底击溃你的敌人", ja: "敵を完全に粉砕せよ", ko: "적을 완전히 짓밟아라" } as TextSet,
  law34: { ar: "القانون الرابع والثلاثون", en: "Law Thirty-Four", fr: "Loi trente-quatre", es: "Ley treinta y cuatro", de: "Vierunddreißigstes Gesetz", tr: "Otuz Dördüncü Yasa", fa: "قانون سی و چهارم", ru: "Закон тридцать четвёртый", hi: "चौंतीसवाँ नियम", id: "Hukum Ketiga Puluh Empat", zh: "第三十四条", ja: "第三十四の法則", ko: "서른네 번째 법칙" } as TextSet,
  law34_body: { ar: "كن ملكًا على طريقتك", en: "Be Royal in Your Own Fashion", fr: "Soyez royal à votre manière", es: "Sé real a tu manera", de: "Sei königlich auf deine Weise", tr: "Kendi tarzında kral ol", fa: "به روش خودت پادشاه باش", ru: "Будь королём по-своему", hi: "अपने तरीके से राजसी बनें", id: "Jadilah raja dengan caramu sendiri", zh: "以自己的方式做王者", ja: "自分流に王であれ", ko: "자신만의 방식으로 왕이 되라" } as TextSet,
  peak_fall: { ar: "بدأ على قمة العالم، وانتهى في القاع.", en: "He began at the summit of the world, and ended at the bottom.", fr: "Il a commencé au sommet du monde et a fini tout en bas.", es: "Empezó en la cima del mundo y terminó en el fondo.", de: "Er begann auf dem Gipfel der Welt und endete ganz unten.", tr: "Dünyanın zirvesinde başladı, en dipte bitirdi.", fa: "از قله جهان آغاز کرد و در قعر پایان یافت.", ru: "Он начал на вершине мира и закончил на дне.", hi: "दुनिया की चोटी से शुरू किया और तलहटी में खत्म।", id: "Ia mulai di puncak dunia dan berakhir di dasar.", zh: "他从世界之巅开始，最终跌入谷底。", ja: "世界の頂点から始まり、どん底で終わった。", ko: "세계의 정상에서 시작해 밑바닥에서 끝났다." } as TextSet,
  three_prices: { ar: "ثلاث قصص. ثلاثة أثمان.", en: "Three stories. Three prices.", fr: "Trois histoires. Trois prix.", es: "Tres historias. Tres precios.", de: "Drei Geschichten. Drei Preise.", tr: "Üç hikâye. Üç bedel.", fa: "سه داستان. سه بها.", ru: "Три истории. Три цены.", hi: "तीन कहानियाँ। तीन कीमतें।", id: "Tiga kisah. Tiga harga.", zh: "三个故事。三个代价。", ja: "三つの物語。三つの代償。", ko: "세 가지 이야기. 세 가지 대가." } as TextSet,
  laws_unchanged: { ar: "اللي يعرفها بيعيش… واللي يتجاهلها بيدفع.", en: "Those who know them live. Those who ignore them pay.", fr: "Ceux qui les connaissent vivent. Ceux qui les ignorent paient.", es: "Quienes las conocen viven. Quienes las ignoran pagan.", de: "Wer sie kennt, lebt. Wer sie ignoriert, zahlt.", tr: "Bilenler yaşar. Görmezden gelenler öder.", fa: "آن‌که می‌داند زندگی می‌کند، آن‌که نادیده می‌گیرد می‌پردازد.", ru: "Кто их знает — живёт. Кто игнорирует — платит.", hi: "जो जानते हैं वे जीते हैं। जो अनदेखा करते हैं वे भुगतते हैं।", id: "Yang tahu akan hidup. Yang mengabaikan akan membayar.", zh: "知者生，忽视者付出代价。", ja: "知る者は生き、無視する者は払う。", ko: "아는 자는 살고, 외면하는 자는 대가를 치른다." } as TextSet,
};

/* ---- Scenes 12–16 of Film180v5 that were inline cards ------------------- */
export const T180_MISC = {
  gamified_not: { ar: "الملك ضيف الشرف… وفوكيه النجم.", en: "The king was the guest of honour. Fouquet was the star.", fr: "Le roi était l'invité d'honneur. Fouquet était la star.", es: "El rey era el invitado de honor. Fouquet era la estrella.", de: "Der König war der Ehrengast. Fouquet war der Star.", tr: "Kral onur konuğuydu. Fouquet yıldızdı.", fa: "پادشاه مهمان افتخاری بود. فوکه ستاره بود.", ru: "Король был гостем чести. Фуке был звездой.", hi: "राजा सम्मानित अतिथि था। फूके सितारा था।", id: "Raja adalah tamu kehormatan. Fouquet adalah bintangnya.", zh: "国王是贵宾。富凯才是明星。", ja: "王は主賓だった。フーケが主役だった。", ko: "왕은 주빈이었다. 푸케가 주인공이었다." } as TextSet,
  respect_king: { ar: "الناس تحترم اللي يعامل نفسه كملك.", en: "People respect those who treat themselves like a king.", fr: "On respecte ceux qui se traitent comme un roi.", es: "La gente respeta a quien se trata como un rey.", de: "Man respektiert, wer sich wie ein König behandelt.", tr: "İnsanlar kendine kral gibi davrananlara saygı duyar.", fa: "مردم کسی را که خود را پادشاه می‌داند احترام می‌گذارند.", ru: "Люди уважают тех, кто ведёт себя как король.", hi: "लोग उनका सम्मान करते हैं जो खुद को राजा मानते हैं।", id: "Orang menghormati mereka yang memperlakukan diri seperti raja.", zh: "人们尊重那些像国王一样对待自己的人。", ja: "人は自分を王のように扱う者を尊重する。", ko: "사람들은 스스로를 왕처럼 대하는 이를 존중한다." } as TextSet,
};
