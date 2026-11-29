import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import "./fonts.css";
import vo from "./vo48.json";
import { F } from "./theme";

const S = (vo as any).sentences as { start: number }[];
const TOTAL = (vo as any).total as number;

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type ShotCfg = { from: number; to: number; bg: string; pos?: string; text?: string; size?: number; color?: string; bright?: number; zoom?: number };

const Shot: React.FC<{ s: ShotCfg; dur: number }> = ({ s, dur }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const z = (s.zoom ?? 1.02) + 0.07 * (t / dur);
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060A", overflow: "hidden" }}>
      <Img
        src={staticFile(s.bg)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: s.pos ?? "50% 50%",
          transform: `scale(${z})`,
          filter: `brightness(${s.bright ?? 0.6}) saturate(.92)`,
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(4,6,12,.55), rgba(4,6,12,.08) 45%, rgba(4,6,12,.7))" }} />
      {s.text ? (
        <div
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: "50%",
            transform: "translateY(-50%)",
            textAlign: "center",
            direction: "rtl",
            fontFamily: F.ar,
            fontWeight: 700,
            fontSize: s.size ?? 90,
            lineHeight: 1.25,
            color: s.color ?? "#F6F2E9",
            textShadow: "0 3px 0 rgba(0,0,0,.55), 0 8px 40px rgba(0,0,0,.85)",
            opacity: E(t, 0.1, 0.45),
          }}
        >
          {s.text}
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

const SHOTS: ShotCfg[] = [
  { from: S[0].start, to: S[1].start, bg: "power/napoleon.jpg", text: "48 قانونًا للقوة", size: 92 },
  { from: S[1].start, to: S[2].start, bg: "power/vaux.jpg", text: "القانون الأول", size: 92 },
  { from: S[2].start, to: S[3].start, bg: "power/vaux_gardens.jpg", pos: "50% 60%" },
  { from: S[3].start, to: S[4].start, bg: "power/fouquet.jpg", pos: "40% 30%", text: "1661", size: 170, color: GOLD, bright: 0.95, zoom: 1.12 },
  { from: S[4].start, to: S[5].start, bg: "power/vaux_gardens.jpg", pos: "50% 40%" },
  { from: S[5].start, to: S[6].start, bg: "power/prison.jpg", pos: "50% 50%" },
  { from: S[6].start, to: S[7].start, bg: "power/carthage.jpg", text: "القانون الخامس عشر", size: 82, zoom: 1.18 },
  { from: S[7].start, to: S[8].start, bg: "power/scipio.jpg", pos: "50% 35%" },
  { from: S[8].start, to: S[9].start, bg: "power/carthage.jpg", pos: "50% 60%", text: "146 ق.م", size: 170, color: GOLD, zoom: 1.18 },
  { from: S[9].start, to: S[10].start, bg: "power/carthage.jpg", pos: "50% 30%", zoom: 1.18 },
  { from: S[10].start, to: S[11].start, bg: "power/napoleon.jpg", pos: "50% 35%", text: "القانون الرابع والثلاثون", size: 76 },
  { from: S[11].start, to: S[12].start, bg: "power/napoleon.jpg", pos: "50% 60%", text: "1804", size: 170, color: GOLD, bright: 0.8 },
  { from: S[12].start, to: S[13].start, bg: "power/napoleon.jpg", pos: "50% 25%" },
  { from: S[13].start, to: TOTAL, bg: "power/napoleon.jpg", pos: "50% 40%" },
];

export const Film48v2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#04060A" }}>
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={Math.round(s.from * 60)} durationInFrames={Math.round((s.to - s.from) * 60)} name={`s${i}`}>
        <Local>{(t) => <Shot s={s} dur={s.to - s.from} />}</Local>
      </Sequence>
    ))}
    <Audio src={staticFile("vo48.wav")} />
  </AbsoluteFill>
);

export const DURATION48v2 = Math.round(TOTAL * 60);
