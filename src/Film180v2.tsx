import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import "./fonts.css";
import vo from "./vo180.json";
import { F } from "./theme";

const TOTAL = (vo as any).total as number;
const FADE = 0.55;

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type ShotCfg = {
  from: number;
  to: number;
  bg: string;
  pos: string;
  bright: number;
  zoomFrom: number;
  zoomTo: number;
  text?: string;
  size?: number;
  date?: boolean;
  fade?: number;
};

const Shot: React.FC<{ s: ShotCfg; first: boolean }> = ({ s, first }) => {
  const f = useCurrentFrame();
  const dur = s.to - s.from;
  const t = f / 60;
  const fade = s.fade ?? FADE;
  const z = interpolate(t, [0, dur], [s.zoomFrom, s.zoomTo]);
  const op = first ? E(t, 0, 1.1) : E(t, 0, fade);
  return (
    <AbsoluteFill style={{ backgroundColor: "#03040A", overflow: "hidden", opacity: op }}>
      <Img
        src={staticFile(s.bg)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: s.pos,
          transform: `scale(${z})`,
          filter: `brightness(${s.bright}) saturate(.82) sepia(.10) contrast(1.04)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 72% at 50% 48%, rgba(0,0,0,0) 46%, rgba(0,0,0,.45) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,10,.58), rgba(3,4,10,.02) 42%, rgba(3,4,10,.64))" }} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("grain.png")})`,
          backgroundRepeat: "repeat",
          backgroundPosition: `${(f * 37) % 256}px ${(f * 91) % 256}px`,
          opacity: 0.05,
          mixBlendMode: "overlay",
        }}
      />
      {s.date ? (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 62% 46% at 50% 50%, rgba(0,0,0,.40) 0%, rgba(0,0,0,.18) 60%, rgba(0,0,0,0) 85%)" }} />
      ) : null}
      {s.text ? (
        <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,10,0) 30%, rgba(3,4,10,.62) 44%, rgba(3,4,10,.62) 56%, rgba(3,4,10,0) 70%)" }} />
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
            fontSize: s.size ?? 96,
            lineHeight: 1.25,
            color: "#F2B84B",
            textShadow: "0 3px 0 rgba(0,0,0,.65), 0 10px 46px rgba(0,0,0,.95)",
            opacity: E(t, 0.2, 0.65),
          }}
        >
          {s.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const SHOTS: ShotCfg[] = [
  { from: 3.0, to: 6.2, bg: "paint/scholar.jpg", pos: "50% 45%", bright: 0.837, zoomFrom: 1.05, zoomTo: 1.13 },
  { from: 6.2, to: 9.2, bg: "paint/bookworm.jpg", pos: "50% 40%", bright: 0.743, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 9.2, to: 12.119, bg: "library/machiavelli.jpg", pos: "50% 30%", bright: 0.75, zoomFrom: 1.04, zoomTo: 1.11 },
  { from: 12.119, to: 14.619, bg: "paint/forum_ruins_crop.jpg", pos: "50% 40%", bright: 0.96, zoomFrom: 1.05, zoomTo: 1.13 },
  { from: 14.619, to: 17.019, bg: "paint/alps.jpg", pos: "50% 30%", bright: 0.837, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 17.019, to: 19.452, bg: "library/city_night.jpg", pos: "50% 45%", bright: 0.5, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 19.452, to: 23.847, bg: "library/library_old.jpg", pos: "50% 45%", bright: 0.48, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 23.847, to: 26.547, bg: "library/throne.jpg", pos: "50% 50%", bright: 0.546, zoomFrom: 1.04, zoomTo: 1.11 },
  { from: 26.547, to: 29.264, bg: "power/fouquet.jpg", pos: "42% 30%", bright: 0.805, zoomFrom: 1.05, zoomTo: 1.14 },
  { from: 29.264, to: 32.364, bg: "power/versailles_hall.jpg", pos: "50% 45%", bright: 0.35, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 32.364, to: 35.464, bg: "paint/prison_piranesi.jpg", pos: "50% 50%", bright: 0.8, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 35.464, to: 38.625, bg: "power/fouquet.jpg", pos: "45% 35%", bright: 0.368, zoomFrom: 1.07, zoomTo: 1.15 },
  { from: 38.625, to: 42.382, bg: "power/louis14.jpg", pos: "50% 25%", bright: 0.69, zoomFrom: 1.02, zoomTo: 1.08, text: "القانون الأول", size: 96, date: true },
  { from: 42.382, to: 44.782, bg: "paint/nightwatch.jpg", pos: "55% 45%", bright: 0.715, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 44.782, to: 47.179, bg: "power/louis14.jpg", pos: "50% 28%", bright: 0.805, zoomFrom: 1.06, zoomTo: 1.14 },
  { from: 47.179, to: 50.579, bg: "power/vaux.jpg", pos: "50% 55%", bright: 0.55, zoomFrom: 1.03, zoomTo: 1.1, text: "1661", size: 170, date: true },
  { from: 50.579, to: 53.879, bg: "power/louis14.jpg", pos: "50% 25%", bright: 0.862, zoomFrom: 1.05, zoomTo: 1.13 },
  { from: 53.879, to: 57.321, bg: "power/fouquet.jpg", pos: "40% 30%", bright: 0.943, zoomFrom: 1.05, zoomTo: 1.14 },
  { from: 57.321, to: 59.721, bg: "library/feast.jpg", pos: "50% 50%", bright: 0.754, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 59.721, to: 61.921, bg: "paint/orchestra.jpg", pos: "50% 45%", bright: 0.806, zoomFrom: 1.05, zoomTo: 1.13 },
  { from: 61.921, to: 64.021, bg: "power/vaux_gardens.jpg", pos: "30% 60%", bright: 0.42, zoomFrom: 1.1, zoomTo: 1.2 },
  { from: 64.021, to: 66.133, bg: "library/fireworks.jpg", pos: "50% 40%", bright: 0.845, zoomFrom: 1.05, zoomTo: 1.15 },
  { from: 66.133, to: 68.733, bg: "power/louis14.jpg", pos: "50% 28%", bright: 0.897, zoomFrom: 1.04, zoomTo: 1.11 },
  { from: 68.733, to: 71.342, bg: "power/fouquet.jpg", pos: "45% 32%", bright: 0.92, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 71.342, to: 74.042, bg: "paint/arrest.jpg", pos: "50% 45%", bright: 0.806, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 74.042, to: 76.584, bg: "paint/prison_piranesi.jpg", pos: "50% 40%", bright: 0.72, zoomFrom: 1.08, zoomTo: 1.16 },
  { from: 76.584, to: 79.233, bg: "paint/prison_piranesi.jpg", pos: "50% 55%", bright: 0.672, zoomFrom: 1.12, zoomTo: 1.2 },
  { from: 79.233, to: 82.833, bg: "power/vaux.jpg", pos: "50% 45%", bright: 0.55, zoomFrom: 1.1, zoomTo: 1.02 },
  { from: 82.833, to: 86.233, bg: "paint/prison_piranesi.jpg", pos: "45% 50%", bright: 0.56, zoomFrom: 1.1, zoomTo: 1.18 },
  { from: 86.233, to: 89.476, bg: "paint/voltaire.jpg", pos: "50% 30%", bright: 0.972, zoomFrom: 1.05, zoomTo: 1.14 },
  { from: 89.476, to: 93.326, bg: "library/army.jpg", pos: "50% 45%", bright: 0.65, zoomFrom: 1.02, zoomTo: 1.09, text: "القانون الخامس عشر", size: 96, date: true },
  { from: 93.326, to: 95.626, bg: "library/trojan.jpg", pos: "45% 40%", bright: 0.65, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 95.626, to: 97.942, bg: "library/senate.jpg", pos: "55% 50%", bright: 0.715, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 97.942, to: 101.242, bg: "power/carthage.jpg", pos: "50% 50%", bright: 0.5, zoomFrom: 1.04, zoomTo: 1.12, text: "146 ق.م", size: 170, date: true },
  { from: 101.242, to: 104.601, bg: "paint/forum_ruins_crop.jpg", pos: "50% 50%", bright: 0.88, zoomFrom: 1.05, zoomTo: 1.13 },
  { from: 104.601, to: 107.201, bg: "library/senate.jpg", pos: "50% 50%", bright: 0.715, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 107.201, to: 109.763, bg: "library/senate.jpg", pos: "36% 45%", bright: 0.715, zoomFrom: 1.12, zoomTo: 1.22 },
  { from: 109.763, to: 112.363, bg: "library/carthage_burn.jpg", pos: "50% 55%", bright: 0.754, zoomFrom: 1.05, zoomTo: 1.14 },
  { from: 112.363, to: 114.663, bg: "paint/desolation.jpg", pos: "45% 50%", bright: 0.837, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 114.663, to: 116.968, bg: "library/carthage_map.jpg", pos: "50% 50%", bright: 0.6, zoomFrom: 1.05, zoomTo: 1.13 },
  { from: 116.968, to: 119.968, bg: "paint/forum_ruins_crop.jpg", pos: "45% 50%", bright: 0.88, zoomFrom: 1.08, zoomTo: 1.16 },
  { from: 119.968, to: 122.668, bg: "library/carthage_burn.jpg", pos: "45% 45%", bright: 0.715, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 122.668, to: 125.306, bg: "power/carthage.jpg", pos: "50% 50%", bright: 0.45, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 125.306, to: 129.922, bg: "paint/study.jpg", pos: "50% 8%", bright: 0.675, zoomFrom: 1.02, zoomTo: 1.09, text: "القانون الرابع والثلاثون", size: 96, date: true },
  { from: 129.922, to: 132.622, bg: "library/crown.jpg", pos: "50% 50%", bright: 0.884, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 132.622, to: 135.322, bg: "power/napoleon_portrait.jpg", pos: "50% 30%", bright: 0.782, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 135.322, to: 137.94, bg: "library/throne.jpg", pos: "50% 50%", bright: 0.546, zoomFrom: 1.06, zoomTo: 1.14 },
  { from: 137.94, to: 140.54, bg: "paint/notredame_in.jpg", pos: "50% 55%", bright: 0.743, zoomFrom: 1.04, zoomTo: 1.12, text: "1804", size: 170, date: true },
  { from: 140.54, to: 142.64, bg: "power/napoleon.jpg", pos: "38% 40%", bright: 0.713, zoomFrom: 1.05, zoomTo: 1.14 },
  { from: 142.64, to: 144.639, bg: "paint/pope.jpg", pos: "50% 25%", bright: 0.91, zoomFrom: 1.05, zoomTo: 1.13 },
  { from: 144.639, to: 147.039, bg: "power/napoleon.jpg", pos: "52% 28%", bright: 0.805, zoomFrom: 1.3, zoomTo: 1.42 },
  { from: 147.039, to: 149.847, bg: "library/crown.jpg", pos: "50% 55%", bright: 0.884, zoomFrom: 1.08, zoomTo: 1.18 },
  { from: 149.847, to: 152.547, bg: "power/napoleon.jpg", pos: "50% 45%", bright: 0.69, zoomFrom: 1.1, zoomTo: 1.0 },
  { from: 152.547, to: 155.264, bg: "paint/alps.jpg", pos: "50% 32%", bright: 0.81, zoomFrom: 1.04, zoomTo: 1.13 },
  { from: 155.264, to: 156.214, bg: "power/fouquet.jpg", pos: "45% 32%", bright: 0.632, zoomFrom: 1.05, zoomTo: 1.1, fade: 0.2 },
  { from: 156.214, to: 157.164, bg: "library/cato.jpg", pos: "50% 32%", bright: 0.715, zoomFrom: 1.05, zoomTo: 1.1, fade: 0.2 },
  { from: 157.164, to: 158.095, bg: "power/napoleon_portrait.jpg", pos: "50% 32%", bright: 0.632, zoomFrom: 1.05, zoomTo: 1.1, fade: 0.2 },
  { from: 158.095, to: 161.695, bg: "paint/bookworm.jpg", pos: "45% 40%", bright: 0.675, zoomFrom: 1.06, zoomTo: 1.14 },
  { from: 161.695, to: 165.095, bg: "paint/forum_ruins_crop.jpg", pos: "50% 50%", bright: 0.72, zoomFrom: 1.06, zoomTo: 1.15 },
  { from: 165.095, to: 169.095, bg: "library/city_night.jpg", pos: "50% 50%", bright: 0.5, zoomFrom: 1.04, zoomTo: 1.12 },
  { from: 169.095, to: 175.177, bg: "power/napoleon.jpg", pos: "50% 42%", bright: 0.517, zoomFrom: 1.12, zoomTo: 1.02 },
];

export const Film180v2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#03040A" }}>
    {SHOTS.map((s, i) => (
      <Sequence
        key={i}
        from={Math.round(s.from * 60)}
        durationInFrames={Math.round((s.to - s.from) * 60) + (i === SHOTS.length - 1 ? 0 : Math.round((s.fade ?? FADE) * 60))}
        name={`v2_${i}`}
      >
        <Shot s={s} first={i === 0} />
      </Sequence>
    ))}
    <Audio src={staticFile("vo180.wav")} />
  </AbsoluteFill>
);

export const DURATION180V2 = Math.round(TOTAL * 60);
