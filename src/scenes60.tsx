import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "./theme";
import vo from "./vo60.json";

const S = (vo as any).sentences as { start: number; end: number }[];

export const TEXT = [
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
];

const ease = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type Cfg = {
  bg?: string;
  blur?: boolean;
  date?: string;
  stat?: string;
  year?: string;
  pip?: string;
  label?: string;
  chip?: string;
  chart?: number;
  green?: boolean;
  logo?: boolean;
  end?: boolean;
  narY?: number;
};

const CFG: Cfg[] = [
  { bg: "hq", date: "1993", narY: 780 },
  { bg: "jensen", label: "Jensen Huang", chip: "30", narY: 800 },
  { bg: "geforce", label: "1999 · IPO" },
  { pip: "geforce", label: "GeForce 256", blur: true, narY: 900 },
  { bg: "h100", label: "CUDA · 2006" },
  { bg: "dark" },
  { pip: "h100", label: "AlexNet · 2012", blur: true, narY: 900 },
  { bg: "h100", blur: true, chart: 0.12, narY: 900 },
  { bg: "h100", blur: true, chart: 0.45, stat: "$1T", year: "2023", narY: 900 },
  { bg: "h100", blur: true, chart: 0.72, stat: "$3T", year: "2024", narY: 900 },
  { bg: "h100", blur: true, chart: 1, stat: "$5T", year: "2025", green: true, narY: 900 },
  { bg: "geforce", logo: true, narY: 820 },
  { bg: "dark", logo: true, end: true, narY: 760 },
];

const BG: React.FC<{ name: string; blur: boolean; t: number }> = ({ name, blur, t }) => {
  const z = 1.03 + 0.07 * (t / 60);
  if (name === "dark") {
    return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #14203A 0%, #070A12 60%, #04060A 100%)" }} />;
  }
  const src = name === "hq" ? "nv/hq.jpg" : name === "jensen" ? "nv/jensen.jpg" : name === "h100" ? "nv/h100.png" : "nv/geforce.jpg";
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#05070C" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: name === "jensen" ? "50% 30%" : "50% 50%",
          transform: `scale(${z})`,
          filter: blur ? "blur(22px) brightness(.42) saturate(.8)" : "brightness(.72) saturate(.95)",
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(4,6,12,.55), rgba(4,6,12,.15) 40%, rgba(4,6,12,.75))" }} />
    </AbsoluteFill>
  );
};

const Narration: React.FC<{ text: string; y: number; opacity: number }> = ({ text, y, opacity }) => (
  <div
    style={{
      position: "absolute",
      left: 120,
      right: 120,
      top: y,
      textAlign: "center",
      direction: "rtl",
      fontFamily: F.ar,
      fontWeight: 700,
      fontSize: 46,
      lineHeight: 1.6,
      color: "#F6F2E9",
      textShadow: "0 2px 0 rgba(0,0,0,.65), 0 4px 26px rgba(0,0,0,.75)",
      opacity,
    }}
  >
    {text}
  </div>
);

const Chart: React.FC<{ p: number; green?: boolean }> = ({ p, green }) => {
  const pts = "0,420 220,380 420,400 640,300 860,250 1080,150 1300,60";
  return (
    <svg width={1300} height={470} viewBox="0 0 1300 470" style={{ overflow: "visible" }}>
      <polyline points={pts} fill="none" stroke={green ? "#76B900" : "#E9E4D8"} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <circle cx={1300} cy={60} r={8} fill={green ? "#76B900" : "#E9E4D8"} opacity={p > 0.95 ? 1 : 0} />
    </svg>
  );
};

const Pip: React.FC<{ src: string; label: string; t: number }> = ({ src, label, t }) => {
  const o = ease(t, 0.15, 0.55);
  const sc = interpolate(t, [0.15, 3], [1.02, 1.06]);
  return (
    <div style={{ position: "absolute", left: 330, top: 150, width: 1260, height: 640, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 14, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.55)", background: "#0B0E14" }}>
        <Img src={staticFile(`nv/${src}.${src === "h100" ? "png" : "jpg"}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${sc})` }} />
      </div>
      <div style={{ marginTop: 14, fontFamily: F.num, fontSize: 20, letterSpacing: ".2em", color: "rgba(246,242,233,.6)", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
};

const Label: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 64, bottom: 78, fontFamily: F.num, fontSize: 22, letterSpacing: ".22em", color: "rgba(246,242,233,.72)", textTransform: "uppercase" }}>{text}</div>
);

const Scene: React.FC<{ cfg: Cfg; i: number; t: number }> = ({ cfg, i, t }) => {
  const text = TEXT[i];
  const narO = ease(t, 0.05, 0.4);
  return (
    <AbsoluteFill>
      <BG name={cfg.bg ?? (cfg.pip ?? "dark")} blur={!!cfg.blur} t={t} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,.45) 100%)" }} />

      {cfg.date ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: F.num, fontWeight: 500, fontSize: 190, letterSpacing: ".1em", color: "#F6F2E9", textShadow: "0 6px 40px rgba(0,0,0,.6)" }}>
          {cfg.date}
        </div>
      ) : null}

      {cfg.pip ? <Pip src={cfg.pip} label={cfg.label ?? ""} t={t} /> : null}

      {cfg.chart !== undefined ? (
        <div style={{ position: "absolute", left: 310, top: 380, width: 1300, height: 470 }}>
          <Chart p={ease(t, 0.3, 2.2)} green={cfg.green} />
        </div>
      ) : null}

      {cfg.stat ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center" }}>
          <div style={{ fontFamily: F.num, fontSize: 34, letterSpacing: ".3em", color: "rgba(246,242,233,.65)" }}>{cfg.year}</div>
          <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 220, lineHeight: 1, color: cfg.green ? "#76B900" : "#F6F2E9", letterSpacing: "-.04em", textShadow: "0 10px 50px rgba(0,0,0,.5)" }}>
            {cfg.stat}
          </div>
        </div>
      ) : null}

      {cfg.chip ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}>
          <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 220, color: "#76B900", lineHeight: 1 }}>{cfg.chip}</div>
          <div style={{ fontFamily: F.ar, fontSize: 40, color: "rgba(246,242,233,.8)", marginTop: 10 }}>سنة</div>
        </div>
      ) : null}

      {cfg.logo ? (
        cfg.end ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
            <Img src={staticFile("nv/logo.svg")} style={{ width: 460, filter: "brightness(0) invert(1)" }} />
          </div>
        ) : (
          <div style={{ position: "absolute", right: 80, bottom: 70 }}>
            <Img src={staticFile("nv/logo.svg")} style={{ width: 300, filter: "brightness(0) invert(1)" }} />
          </div>
        )
      ) : null}

      <Narration text={text} y={cfg.narY ?? 560} opacity={narO} />
      {cfg.label && !cfg.pip ? <Label text={cfg.label} /> : null}
    </AbsoluteFill>
  );
};

export const Scene60: React.FC<{ cfg: Cfg; i: number; t: number }> = ({ cfg, i, t }) => <Scene cfg={cfg} i={i} t={t} />;
export { CFG };
