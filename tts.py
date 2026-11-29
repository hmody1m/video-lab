import asyncio, json, os, sys
import edge_tts

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

OUT = r"C:\film\assets"
os.makedirs(OUT, exist_ok=True)

VOICE = "ar-IQ-BasselNeural"
RATE = "+6%"

SENTENCES = [
    "نفس المسافة، نفس الطيارة، ونفس الوقود. بس رحلة الرجعة توصل أسرع بساعة.",
    "ليش؟ الفرق مو بالطيارة، الفرق بالهوا اللي فوقنا.",
    "على ارتفاع عشر كيلومتر، هناك رياح قوية اسمها التيار النفاث.",
    "تمشي من الغرب إلى الشرق، وسرعتها توصل ميتين وخمسين كيلومتر بالساعة.",
    "لما الطيارة تطير وياها، سرعتها على الأرض تزيد بنفس المقدار.",
    "ولما ترجع بالاتجاه المعاكس، تخسر نفس السرعة.",
    "عشان هيك الرحلة من نيويورك إلى لندن تاخذ سبع ساعات، والرجعة حوالي خمس ونص.",
    "والتيار مو ثابت. يقوى بالشتاء ويضعف بالصيف، فالفرق يتغير من رحلة لرحلة.",
    "نفس المسافة. نفس الطيارة. والفرق كله بالهوا.",
]

async def synth(i, text):
    com = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    audio = b""
    words = []
    async for chunk in com.stream():
        if chunk["type"] == "audio":
            audio += chunk["data"]
        elif chunk["type"] == "WordBoundary":
            words.append({
                "w": chunk["text"],
                "t": chunk["offset"] / 10_000_000,
                "d": chunk["duration"] / 10_000_000,
            })
    with open(os.path.join(OUT, f"s{i+1}.mp3"), "wb") as f:
        f.write(audio)
    return words

async def main():
    all_words = []
    sentences = []
    cursor = 0.0
    for i, s in enumerate(SENTENCES):
        words = await synth(i, s)
        dur = max((w["t"] + w["d"]) for w in words) if words else 2.0
        sentences.append({"i": i, "start": round(cursor, 3), "end": round(cursor + dur, 3), "text": s})
        for w in words:
            all_words.append({"w": w["w"], "t": round(cursor + w["t"], 3), "d": round(w["d"], 3), "s": i})
        cursor += dur + 0.38
        print(f"s{i+1}: {dur:.2f}s  words={len(words)}")
    data = {"sentences": sentences, "words": all_words, "total": round(cursor, 3)}
    with open(os.path.join(OUT, "vo.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print("total", round(cursor, 2))

asyncio.run(main())
