import os, json, urllib.request, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
key = os.environ["HEYGEN_OR_KEY"]
OUT = r"C:\film\assets60"
os.makedirs(OUT, exist_ok=True)

MODEL = "heygen/heygen-voice-1-turbo:free"
VOICE = "gareth"

SENTENCES = [
    "سنة ألف وتسعمية وثلاثة وتسعين. ثلاثة مهندسين يأسسون شركة صغيرة، هدفها شي واحد: الرسوميات.",
    "واحد منهم جنسن هوانغ، عمره ثلاثين سنة.",
    "بعد ست سنين، نيفيديا تدخل البورصة، وتطلق أول معالج رسوميات بالعالم.",
    "اسمه GeForce 256. وأول مرة يسمّونه GPU.",
    "وفي ألفين وستة، قرار غريب: CUDA. منصة تخلّي المعالج يشتغل بغير الرسوميات.",
    "السوق ما فهمها، والسهم ما تحرك.",
    "بس سنة ألفين واثنعش، باحثين استخدموا كروت نيفيديا لتشغيل شبكة عصبية اسمها AlexNet.",
    "هناك بدأ كل شي.",
    "ألفين وثلاثة وعشرين: تريليون دولار.",
    "ألفين وأربعة وعشرين: ثلاث تريليونات.",
    "وألفين وخمسة وعشرين: خمس تريليونات.",
    "من بطاقة ألعاب، لأكبر شركة في العالم.",
    "والرهان بدأ قبل عشرين سنة... والقصة لسه ما خلصت.",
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
