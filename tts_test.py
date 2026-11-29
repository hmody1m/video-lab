import asyncio, edge_tts, os, sys, subprocess

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

async def gen(text, voice, name, rate="+0%"):
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    audio = b""
    words = []
    async for chunk in com.stream():
        if chunk["type"] == "audio":
            audio += chunk["data"]
        elif chunk["type"] == "WordBoundary":
            words.append((chunk["text"], round(chunk["offset"] / 1e7, 2), round(chunk["duration"] / 1e7, 2)))
    p = os.path.join(r"C:\film\assets", name)
    open(p, "wb").write(audio)
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip()
    print(name, "dur", dur, "words", len(words), words[:8])

async def main():
    await gen("نفس المسافة، نفس الطيارة.", "ar-IQ-BasselNeural", "t_ar.mp3")
    await gen("This is a test sentence.", "en-US-AndrewNeural", "t_en.mp3")
    await gen("أكبر طرح في التاريخ.", "ar-EG-ShakirNeural", "t_eg.mp3")

asyncio.run(main())
