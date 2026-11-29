import os, json, urllib.request, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
key = os.environ["HEYGEN_OR_KEY"]
OUT = r"C:\film\assets48"
os.makedirs(OUT, exist_ok=True)

MODEL = "heygen/heygen-voice-1-turbo:free"
VOICE = "lucian"

SENTENCES = [
    "كتاب واحد، ثمانية وأربعين قانون، وكلها مبنية على شي واحد: الناس ما تغيّرت.",
    "القانون الأول: لا تتجاوز سيدك.",
    "لا تكون أقوى ولا أذكى ولا أشهر منه قدام الناس.",
    "سنة ألف وستمية وواحد وستين: فوكيه، وزير مالية لويس الرابع عشر، سوى حفلة ما شافها أحد.",
    "قصر وحدائق وألعاب نارية... أفخم من قصر الملك نفسه.",
    "بعد أسابيع، الملك سجنه. وبقى بالسجن لين مات.",
    "القانون الخامس عشر: اسحق عدوك تمامًا.",
    "لا تتركه ينهض، ولا تعطيه وقت يفكر بالانتقام.",
    "سنة مية وستة وأربعين قبل الميلاد: روما حاصرت قرطاج.",
    "وبعد ما دخلتها، سوّتها بالأرض.",
    "القانون الرابع والثلاثين: كن ملكًا على طريقتك.",
    "سنة ألف وثمانمية وأربعة: نابليون تاج نفسه بيده، قدام البابا.",
    "ما انتظر إذن أحد.",
    "القوانين ما تغيّرت... اللي يعرفها بيعيش، واللي يتجاهلها بيدفع.",
]

def synth(i, text):
    body = json.dumps({"model": MODEL, "input": text, "voice": VOICE, "response_format": "pcm"}).encode()
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/audio/speech",
        data=body,
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    )
    data = urllib.request.urlopen(req, timeout=240).read()
    open(os.path.join(OUT, f"s{i+1}.pcm"), "wb").write(data)
    wav = os.path.join(OUT, f"s{i+1}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", os.path.join(OUT, f"s{i+1}.pcm"), wav], check=True)
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav],
                             capture_output=True, text=True).stdout.strip())
    print(f"s{i+1}: {d:.2f}s")
    return d

total = 0
for i, s in enumerate(SENTENCES):
    total += synth(i, s)
print("sum", round(total, 2))
