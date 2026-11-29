import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import "./fonts.css";
import vo from "./vo180.json";
import { F } from "./theme";

const ST = (vo as any).starts as Record<string, number>;
const TOTAL = (vo as any).total as number;
const S = (n: number) => ST[String(n)];

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type ShotCfg = {
  from: number;
  to: number;
  bg: string;
  pos?: string;
  text?: string;
  color?: string;
  size?: number;
  date?: boolean;
  bright?: number;
  zoomFrom?: number;
  zoomTo?: number;
};

const Shot: React.FC<{ s: ShotCfg; dur: number }> = ({ s, dur }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const z = interpolate(t, [0, dur], [s.zoomFrom ?? 1.02, s.zoomTo ?? 1.09]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#03040A", overflow: "hidden" }}>
      <Img
        src={staticFile(s.bg)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: s.pos ?? "50% 50%",
          transform: `scale(${z})`,
          filter: `brightness(${s.bright ?? 0.58}) saturate(.92)`,
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,10,.6), rgba(3,4,10,.05) 45%, rgba(3,4,10,.75))" }} />
      {s.date ? (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 46% 30% at 50% 50%, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 70%)" }} />
      ) : null}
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
            textShadow: "0 3px 0 rgba(0,0,0,.6), 0 8px 40px rgba(0,0,0,.9)",
            opacity: E(t, 0.15, 0.55),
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
  { from: 0.0, to: 3.0, bg: "power/notredame.jpg", pos: "50% 45%", bright: 0.5 },
  { from: 3.0, to: 12.1, bg: "power/napoleon_portrait.jpg", pos: "50% 30%", bright: 0.6, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 12.1, to: 19.45, bg: "power/napoleon.jpg", pos: "50% 45%" },
  { from: 19.45, to: 29.26, bg: "power/vaux.jpg", pos: "50% 55%" },
  { from: 29.26, to: 33.55, bg: "power/napoleon.jpg", pos: "50% 65%", bright: 0.4 },
  { from: 33.55, to: 38.62, bg: "power/vaux_gardens.jpg", pos: "50% 40%", text: "القانون الأول", color: GOLD, size: 96, date: true },
  { from: 38.62, to: 47.18, bg: "power/louis14.jpg", pos: "50% 22%", bright: 0.85 },
  { from: 47.18, to: 53.4, bg: "power/vaux_gardens.jpg", pos: "50% 55%", text: "1661", color: GOLD, size: 170, date: true },
  { from: 53.4, to: 66.13, bg: "power/fouquet.jpg", pos: "40% 30%", bright: 0.9, zoomFrom: 1.06, zoomTo: 1.16 },
  { from: 66.13, to: 76.58, bg: "power/vaux_aerial.jpg", pos: "50% 55%", bright: 0.7 },
  { from: 76.58, to: 89.47, bg: "power/prison.jpg", pos: "50% 50%", bright: 0.5, zoomFrom: 1.12, zoomTo: 1.2 },
  { from: 89.47, to: 93.32, bg: "power/carthage.jpg", pos: "50% 45%", text: "القانون الخامس عشر", color: GOLD, size: 84, date: true },
  { from: 93.32, to: 97.9, bg: "power/carthage_byrsa.jpg", pos: "50% 50%", bright: 0.65, zoomFrom: 1.04, zoomTo: 1.08 },
  { from: 97.9, to: 104.6, bg: "power/carthage_byrsa.jpg", pos: "50% 55%", bright: 0.55, text: "146 ق.م", color: GOLD, size: 170, date: true, zoomFrom: 1.06, zoomTo: 1.14 },
  { from: 104.6, to: 116.96, bg: "power/carthage_byrsa.jpg", pos: "50% 62%", bright: 0.6, zoomFrom: 1.04, zoomTo: 1.14 },
  { from: 116.96, to: 125.3, bg: "power/versailles_hall.jpg", pos: "50% 45%", bright: 0.55 },
  { from: 125.3, to: 129.92, bg: "power/napoleon.jpg", pos: "50% 30%", text: "القانون الرابع والثلاثون", color: GOLD, size: 76, date: true },
  { from: 129.92, to: 144.63, bg: "power/napoleon.jpg", pos: "50% 45%" },
  { from: 144.63, to: 151.5, bg: "power/notredame_ext.jpg", pos: "50% 55%", bright: 0.55, text: "1804", color: GOLD, size: 170, date: true },
  { from: 151.5, to: 155.26, bg: "power/notredame.jpg", pos: "50% 45%", bright: 0.7 },
  { from: 155.26, to: 165.2, bg: "power/napoleon_portrait.jpg", pos: "50% 35%", bright: 0.55, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 165.2, to: TOTAL, bg: "power/napoleon.jpg", pos: "50% 40%", bright: 0.45, zoomFrom: 1.06, zoomTo: 1.14 },
];

export const Film180: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#03040A" }}>
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={Math.round(s.from * 60)} durationInFrames={Math.round((s.to - s.from) * 60)} name={`s${i}`}>
        <Local>{(t) => <Shot s={s} dur={s.to - s.from} />}</Local>
      </Sequence>
    ))}
    <Audio src={staticFile("vo180.wav")} />
  </AbsoluteFill>
);

export const DURATION180 = Math.round(TOTAL * 60);
