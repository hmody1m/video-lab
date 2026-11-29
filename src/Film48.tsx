import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import "./fonts.css";
import vo from "./vo48.json";
import { F } from "./theme";

const S = (vo as any).sentences as { start: number }[];
const TOTAL = (vo as any).total as number;

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type Beat = { at: number; text: string; size?: number; color?: string; y?: number };

const Shot: React.FC<{ bg: string; dur: number; beats: Beat[]; pos?: string; dark?: number }> = ({ bg, dur, beats, pos = "50% 50%", dark = 0.62 }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const z = 1.02 + 0.06 * (t / dur);
  const beat = [...beats].reverse().find((b) => t >= b.at);
  const idx = beat ? beats.indexOf(beat) : -1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060A", overflow: "hidden" }}>
      <Img src={staticFile(bg)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, filter: `brightness(${dark}) saturate(.9)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(4,6,12,.62), rgba(4,6,12,.05) 45%, rgba(4,6,12,.75))" }} />
      {beat ? (
        <div
          key={idx}
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            top: beat.y ?? 470,
            textAlign: "center",
            direction: "rtl",
            fontFamily: F.ar,
            fontWeight: 700,
            fontSize: beat.size ?? 64,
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

const Local: React.FC<{ children: (t: number) => React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children(f / 60)}</AbsoluteFill>;
};

const GOLD = "#F2B84B";

const SHOTS = [
  { from: S[0].start, to: S[1].start, bg: "power/napoleon.jpg", pos: "50% 40%", beats: [
    { at: 0.5, text: "48 قانونًا للقوة", size: 96 },
    { at: 3.2, text: "الناس ما تغيّرت", size: 56 },
  ] },
  { from: S[1].start, to: S[3].start, bg: "power/vaux.jpg", beats: [
    { at: 0.3, text: "القانون الأول", size: 48, color: GOLD },
    { at: 1.2, text: "لا تتجاوز سيدك", size: 92 },
    { at: 3.6, text: "لا تكن أقوى ولا أشهر منه", size: 52 },
  ] },
  { from: S[3].start, to: S[5].start, bg: "power/vaux_gardens.jpg", beats: [
    { at: 0.3, text: "1661", size: 170, color: GOLD, y: 300 },
    { at: 2.0, text: "فوكيه — وزير مالية الملك", size: 56, y: 560 },
    { at: 6.0, text: "حفلة أفخم من قصر الملك", size: 56, y: 560 },
  ] },
  { from: S[5].start, to: S[6].start, bg: "power/vaux.jpg", dark: 0.38, beats: [
    { at: 0.4, text: "بعد أسابيع... السجن", size: 80 },
  ] },
  { from: S[6].start, to: S[8].start, bg: "power/carthage.jpg", beats: [
    { at: 0.3, text: "القانون الخامس عشر", size: 48, color: GOLD },
    { at: 1.1, text: "اسحق عدوك تمامًا", size: 92 },
    { at: 3.4, text: "لا وقت للانتقام", size: 52 },
  ] },
  { from: S[8].start, to: S[10].start, bg: "power/carthage.jpg", pos: "50% 60%", beats: [
    { at: 0.3, text: "146 ق.م", size: 170, color: GOLD, y: 300 },
    { at: 1.6, text: "روما حاصرت قرطاج", size: 64, y: 560 },
    { at: 4.2, text: "سوّتها بالأرض", size: 80, y: 560 },
  ] },
  { from: S[10].start, to: S[12].start, bg: "power/napoleon.jpg", pos: "50% 35%", beats: [
    { at: 0.3, text: "القانون الرابع والثلاثون", size: 48, color: GOLD },
    { at: 1.1, text: "كن ملكًا على طريقتك", size: 92 },
    { at: 4.4, text: "1804", size: 170, color: GOLD, y: 300 },
    { at: 5.6, text: "نابليون تاج نفسه بيده", size: 56, y: 560 },
  ] },
  { from: S[12].start, to: TOTAL, bg: "power/napoleon.jpg", pos: "50% 30%", dark: 0.45, beats: [
    { at: 0.2, text: "ما انتظر إذن أحد", size: 80 },
    { at: 1.8, text: "القوانين ما تغيّرت", size: 56 },
  ] },
];

export const Film48: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060A" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * 60)} durationInFrames={Math.round((s.to - s.from) * 60)} name={`shot-${i + 1}`}>
          <Local>{(t) => <Shot bg={s.bg} dur={s.to - s.from} beats={s.beats as Beat[]} pos={(s as any).pos} dark={(s as any).dark} />}</Local>
        </Sequence>
      ))}
      <Audio src={staticFile("vo48.wav")} />
    </AbsoluteFill>
  );
};

export const DURATION48 = Math.round(TOTAL * 60);
