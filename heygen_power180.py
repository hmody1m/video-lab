import os, json, urllib.request, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
key = os.environ["HEYGEN_OR_KEY"]
OUT = r"C:\film\assets180"
os.makedirs(OUT, exist_ok=True)

MODEL = "heygen/heygen-voice-1-turbo:free"
VOICE = "lucian"

SENTENCES = [
    "سنة ألف وتسعمية وثمانية وتسعين. روبرت غرين كان يشتغل بكتابة السيناريو في هوليوود، وجلس يقرأ تاريخ البشرية.",
    "ولقى نفس الشي يتكرر: نفس الأساليب، نفس النهايات، من روما، لنابليون، لليوم.",
    "جمعهم بكتاب: ثمانية وأربعين قانونًا للقوة.",
    "اليوم، ثلاثة قوانين فقط. وثلاث قصص، دفع أصحابها الثمن.",
    "مو لأنهم أغبياء… لأنهم ما شافوا القانون قبل ما يصير.",
    "القانون الأول: لا تتجاوز سيدك.",
    "الناس ما تكره المتفوق… تخاف منه. وخاصة اللي فوقك.",
    "سنة ألف وستمية وواحد وستين. نيكولا فوكيه، وزير مالية لويس الرابع عشر، بنى قصرًا في فوكس لو فيكومت، أفخم من قصر الملك.",
    "وسوى حفلة ما شافها أحد: سبع أطباق، موسيقى أُلفت للملك خصيصًا، وحدائق مرتّبة، وألعاب نارية.",
    "الملك كان ضيف الشرف… بس في كل مشهد، فوكيه كان هو النجم.",
    "بعد ثلاثة أسابيع، الملك أمر بالقبض عليه، وحاكموه بالسرقة.",
    "وعشرين سنة انفرادي، لين مات.",
    "فولتير قال: بدأ على قمة العالم، وانتهى في القاع.",
    "القانون الخامس عشر: اسحق عدوك تمامًا.",
    "العدو اللي ينجو، يرجع. وما يرجع إلا وهو يحسب.",
    "سنة مية وستة وأربعين قبل الميلاد. قرطاج، المدينة اللي هددت روما مية سنة.",
    "كاتو الكبير كان يختم كل خطاب بجملة: قرطاج لازم تنتهي.",
    "وبعد حصار، دخلها سكيبيو… وسوّاها بالأرض. ما خلّى معبد، ولا سوق، ولا اسم.",
    "روما ما انتظرت قرطاج تفكر بالانتقام.",
    "القانون الرابع والثلاثون: كن ملكًا على طريقتك.",
    "الناس تحترم اللي يعامل نفسه كملك. وقفتك، صوتك، طريقتك — كلها تقول: أنا أستحق.",
    "سنة ألف وثمانمية وأربعة. نابليون في كاتدرائية نوتردام، والبابا بيوس السابع حاضر.",
    "بس نابليون ما انتظر إذن أحد. رفع التاج بيده، وحطه على راسه.",
    "اللوحة اللي رسمها ديفيد صارت أيقونة… لأنها قالت: أنا صنعت نفسي.",
    "ثلاث قصص. ثلاثة أثمان.",
    "القوانين ما تغيّرت من ألفين سنة. اللي يعرفها بيعيش… واللي يتجاهلها بيدفع.",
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
