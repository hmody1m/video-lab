import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { F } from "./theme";

export const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const TEXTS = [
  "سنة ألف وتسعمية وثلاثة وتسعين. ثلاثة مهندسين يأسسون شركة صغيرة، هدفها شي واحد: الرسوميات.",
  "واحد منهم جنسن هوانغ، عمره ثلاثين سنة.",
  "بعد ست سنين، نيفيديا تدخل البورصة. وفي نفس السنة، نزل GeForce 256.",
  "أول منتج تسمّيه هي GPU.",
  "وفي ألفين وستة، قرار غريب: CUDA. منصة تخلّي المعالج يشتغل بغير الرسوميات.",
  "السوق ما فهمها. شافها كرت ألعاب.",
  "بس سنة ألفين واثنعش، باحثين استخدموا كروت نيفيديا لتشغيل شبكة عصبية اسمها AlexNet.",
  "هناك بدأ كل شي.",
  "ألفين وثلاثة وعشرين: تريليون دولار.",
  "ألفين وأربعة وعشرين: ثلاث تريليونات.",
  "وألفين وخمسة وعشرين: خمس تريليونات. القمة.",
  "من بطاقة ألعاب، لمحرّك الذكاء الاصطناعي.",
  "والرهان بدأ قبل عشرين سنة... والقصة لسه ما خلصت.",
];

export const Bg: React.FC<{ src: string; blur?: boolean; dim?: number; zoom?: number; pos?: string }> = ({ src, blur, dim = 0.72, zoom = 1.06, pos = "50% 50%" }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#05070C" }}>
    <Img
      src={staticFile(src)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: pos,
        transform: `scale(${zoom})`,
        filter: blur ? "blur(26px) brightness(.42) saturate(.85)" : `brightness(${dim}) saturate(.95)`,
      }}
    />
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(4,6,12,.55), rgba(4,6,12,.12) 42%, rgba(4,6,12,.8))" }} />
  </AbsoluteFill>
);

export const Nar: React.FC<{ text: string; y?: number; size?: number; o?: number }> = ({ text, y = 560, size = 46, o = 1 }) => (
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
      fontSize: size,
      lineHeight: 1.55,
      color: "#F6F2E9",
      textShadow: "0 2px 0 rgba(0,0,0,.7), 0 4px 28px rgba(0,0,0,.8)",
      opacity: o,
    }}
  >
    {text}
  </div>
);

export const Label: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 64, bottom: 78, fontFamily: F.num, fontSize: 21, letterSpacing: ".22em", color: "rgba(246,242,233,.72)", textTransform: "uppercase" }}>{text}</div>
);

export const Big: React.FC<{ text: string; y?: number; size?: number; color?: string; sub?: string }> = ({ text, y = 250, size = 200, color = "#F6F2E9", sub }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center" }}>
    {sub ? <div style={{ fontFamily: F.num, fontSize: 30, letterSpacing: ".28em", color: "rgba(246,242,233,.6)", marginBottom: 6 }}>{sub}</div> : null}
    <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: "-.04em", color, textShadow: "0 12px 50px rgba(0,0,0,.55)" }}>{text}</div>
  </div>
);

export const Pip: React.FC<{ src: string; t: number; x?: number; y?: number; w?: number; h?: number }> = ({ src, t, x = 460, y = 90, w = 1000, h = 560 }) => {
  const o = E(t, 0.1, 0.45);
  const sc = interpolate(t, [0.1, 8], [1.01, 1.05]);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", opacity: o, boxShadow: "0 40px 90px rgba(0,0,0,.55)", background: "#0B0E14" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${sc})` }} />
    </div>
  );
};

export const Logo: React.FC<{ size?: number; right?: number; bottom?: number }> = ({ size = 260, right = 80, bottom = 70 }) => (
  <div style={{ position: "absolute", right, bottom }}>
    <Img src={staticFile("nv/logo.svg")} style={{ width: size, filter: "brightness(0) invert(1)", opacity: 0.9 }} />
  </div>
);

export const ChartScene: React.FC<{ t: number; statAt: number[]; stats: string[] }> = ({ t, statAt, stats }) => {
  const p = E(t, 0.4, 4.2);
  const idx = t >= statAt[2] ? 2 : t >= statAt[1] ? 1 : 0;
  const green = idx === 2;
  return (
    <AbsoluteFill>
      <Bg src="nv2/datacenter-racks.jpg" blur zoom={1.04} />
      <Big text={stats[idx]} y={110} size={190} color={green ? "#76B900" : "#F6F2E9"} sub={["2023", "2024", "2025"][idx]} />
      <div style={{ position: "absolute", left: 410, top: 400, width: 1100, height: 400 }}>
        <svg width={1100} height={400} viewBox="0 0 1100 400" style={{ overflow: "visible" }}>
          <polyline points="0,360 200,320 380,340 560,250 740,200 900,110 1100,40" fill="none" stroke={green ? "#76B900" : "#EDE8DC"} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <circle cx={1100} cy={40} r={7} fill={green ? "#76B900" : "#EDE8DC"} opacity={p > 0.95 ? 1 : 0} />
        </svg>
        {[
          { x: 200, l: "2023" },
          { x: 740, l: "2024" },
          { x: 1100, l: "2025" },
        ].map((m) => (
          <div key={m.l} style={{ position: "absolute", left: m.x - 30, top: 372, width: 60, textAlign: "center", fontFamily: F.num, fontSize: 18, color: "rgba(246,242,233,.5)" }}>{m.l}</div>
        ))}
        <div style={{ position: "absolute", right: 0, top: -34, fontFamily: F.ar, fontSize: 20, color: "rgba(246,242,233,.6)" }}>القمة — أكتوبر 2025</div>
      </div>
    </AbsoluteFill>
  );
};
