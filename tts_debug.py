import asyncio, edge_tts, os, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

async def main():
    com = edge_tts.Communicate("نفس المسافة، نفس الطيارة.", "ar-IQ-BasselNeural")
    n_audio = 0
    n_words = 0
    types = {}
    async for chunk in com.stream():
        types[chunk["type"]] = types.get(chunk["type"], 0) + 1
        if chunk["type"] == "audio":
            n_audio += len(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            n_words += 1
            print(chunk)
    print("types", types, "audio bytes", n_audio, "words", n_words)

asyncio.run(main())
