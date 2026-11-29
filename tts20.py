import asyncio, json, os, sys
import edge_tts

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

OUT = r"C:\film\assets20"
os.makedirs(OUT, exist_ok=True)

VOICE = "ar-IQ-BasselNeural"
RATE = "+8%"

SENTENCES = [
    "هذي أغلى ثلاثين ثانية بالإعلانات: السوبر بول.",
    "الثلاثين ثانية تكلف حوالي سبعة ملايين دولار.",
    "يعني الثانية الواحدة بأكثر من ميتين وثلاثين ألف.",
    "عشان هيك، كل كلمة محسوبة، وكل لقطة لها ثمن.",
    "والشركات تدفع هذا المبلغ مرة وحدة بالسنة.",
]

async def synth(i, text):
    com = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    audio = b""
    words = []
    async for chunk in com.stream():
        if chunk["type"] == "audio":
            audio += chunk["data"]
        elif chunk["type"] == "WordBoundary":
            words.append({"w": chunk["text"], "t": chunk["offset"] / 1e7, "d": chunk["duration"] / 1e7})
    open(os.path.join(OUT, f"s{i+1}.mp3"), "wb").write(audio)
    return words

async def main():
    all_words, sentences = [], []
    cursor = 0.0
    for i, s in enumerate(SENTENCES):
        words = await synth(i, s)
        dur = max((w["t"] + w["d"]) for w in words) if words else 2.0
        sentences.append({"i": i, "start": round(cursor, 3), "end": round(cursor + dur, 3), "text": s})
        for w in words:
            all_words.append({"w": w["w"], "t": round(cursor + w["t"], 3), "d": round(w["d"], 3), "s": i})
        cursor += dur + 0.3
        print(f"s{i+1}: {dur:.2f}s")
    json.dump({"sentences": sentences, "words": all_words, "total": round(cursor, 3)},
              open(os.path.join(OUT, "vo.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("total", round(cursor, 2))

asyncio.run(main())
