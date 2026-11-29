import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import "./fonts.css";
import vo from "./vo60v3.json";
import { interpolate } from "remotion";
import { F } from "./theme";

const S = (vo as any).sentences as { start: number }[];
const TOTAL = (vo as any).total as number;

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type Beat = { at: number; text: string; size?: number; color?: string };

const Shot: React.FC<{ bg: string; dur: number; beats: Beat[]; pos?: string; stat?: boolean; stats?: { at: number; v: string; y: string }[] }> = ({ bg, dur, beats, pos = "50% 50%", stat, stats }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const z = 1.02 + 0.06 * (t / dur);
  const beat = [...beats].reverse().find((b) => t >= b.at);
  const activeIdx = beat ? beats.indexOf(beat) : -1;
  const st = stats ? [...stats].reverse().find((s) => t >= s.at) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060A", overflow: "hidden" }}>
      <Img src={staticFile(bg)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, filter: "brightness(.62) saturate(.95)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(4,6,12,.6), rgba(4,6,12,.05) 45%, rgba(4,6,12,.72))" }} />

      {st ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center" }}>
          <div style={{ fontFamily: F.num, fontSize: 30, letterSpacing: ".3em", color: "rgba(246,242,233,.6)" }}>{st.y}</div>
          <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 260, lineHeight: 1, letterSpacing: "-.04em", color: st.v === "$5T" ? "#76B900" : "#F6F2E9", textShadow: "0 12px 60px rgba(0,0,0,.55)" }}>{st.v}</div>
        </div>
      ) : null}

      {beat ? (
        <div
          key={activeIdx}
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            top: stat ? 760 : 480,
            textAlign: "center",
            direction: "rtl",
            fontFamily: F.ar,
            fontWeight: 700,
            fontSize: beat.size ?? 62,
            lineHeight: 1.4,
            color: beat.color ?? "#F6F2E9",
            textShadow: "0 3px 0 rgba(0,0,0,.55), 0 6px 34px rgba(0,0,0,.8)",
            opacity: E(t, beat.at, beat.at + 0.35),
          }}
        >
          {beat.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Local: React.FC<{ children: (t: number, f: number) => React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children(f / 60, f)}</AbsoluteFill>;
};

const SHOTS = [
  { from: S[0].start, to: S[1].start, bg: "nv2/startup-office-1994.jpg", beats: [{ at: 1.6, text: "1993", size: 190, color: "#F6F2E9" }, { at: 4.6, text: "ثلاثة مهندسين، وفكرة واحدة", size: 54 }] },
  { from: S[1].start, to: S[2].start, bg: "nv/jensen.jpg", pos: "50% 25%", beats: [{ at: 1.2, text: "جنسن هوانغ · 30 سنة", size: 90 }] },
  { from: S[2].start, to: S[3].start, bg: "nv2/nyse-floor.jpg", beats: [{ at: 1.0, text: "1999 — IPO يناير", size: 120 }, { at: 4.2, text: "بعد ٩ أشهر: GeForce 256", size: 84 }] },
  { from: S[3].start, to: S[4].start, bg: "nv/geforce.jpg", beats: [{ at: 0.8, text: "أول منتج تسمّيه NVIDIA: GPU", size: 62 }] },
  { from: S[4].start, to: S[5].start, bg: "nv2/gpu-macro.jpg", beats: [{ at: 1.2, text: "2006 — CUDA", size: 120 }, { at: 4.0, text: "الكرت يحسب غير الرسوميات", size: 54 }] },
  { from: S[5].start, to: S[6].start, bg: "nv2/office-90s.jpg", beats: [{ at: 0.8, text: "السوق شافها كرت ألعاب", size: 62 }] },
  { from: S[6].start, to: S[7].start, bg: "nv2/lab-researcher.jpg", beats: [{ at: 1.2, text: "2012 — AlexNet", size: 120 }] },
  { from: S[7].start, to: S[8].start, bg: "nv2/neural-net.jpg", beats: [{ at: 0.2, text: "هناك بدأ كل شي", size: 90 }] },
  {
    from: S[8].start,
    to: S[11].start,
    bg: "nv2/stock-chart.jpg",
    stat: true,
    stats: [
      { at: 0, v: "$1T", y: "2023" },
      { at: 3.6, v: "$3T", y: "2024" },
      { at: 7.5, v: "$5T", y: "2025 — القمة" },
    ],
    beats: [
      { at: 0.4, text: "ألفين وثلاثة وعشرين: تريليون دولار", size: 44 },
      { at: 3.8, text: "ألفين وأربعة وعشرين: ثلاث تريليونات", size: 44 },
      { at: 7.7, text: "ألفين وخمسة وعشرين: خمس تريليونات — القمة", size: 44 },
    ],
  },
  {
    from: S[11].start,
    to: TOTAL,
    bg: "nv2/datacenter-racks.jpg",
    beats: [
      { at: 0.4, text: "2026 — 3.63 تريليون · الثالثة عالميًا", size: 44 }, { at: 3.2, text: "من بطاقة ألعاب، لمحرّك الذكاء الاصطناعي", size: 60 },
      { at: 6.0, text: "الرهان بدأ قبل عشرين سنة... والقصة لسه ما خلصت", size: 46 },
    ],
  },
];

export const Film60v3: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060A" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * 60)} durationInFrames={Math.round((s.to - s.from) * 60)} name={`shot-${i + 1}`}>
          <Local>{(t) => <Shot bg={s.bg} dur={s.to - s.from} beats={s.beats as Beat[]} pos={(s as any).pos} stat={(s as any).stat} stats={(s as any).stats} />}</Local>
        </Sequence>
      ))}
      <Audio src={staticFile("vo60v3.wav")} />
    </AbsoluteFill>
  );
};

export const DURATION60v3 = Math.round(TOTAL * 60);
