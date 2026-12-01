import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import "./fonts.css";
import vo from "./vo180.json";
import { F } from "./theme";

const TOTAL = (vo as any).total as number;

type ShotCfg = {
  from: number;
  to: number;
  bg?: string;
  pos?: string;
  bright?: number;
  zoomFrom?: number;
  zoomTo?: number;
  pan?: number;
  text?: string;
  size?: number;
  card?: boolean;
  label?: string;
};

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Shot: React.FC<{ s: ShotCfg; first: boolean; cut: boolean }> = ({ s, first, cut }) => {
  const f = useCurrentFrame();
  const dur = s.to - s.from;
  const t = f / 60;
  const z = s.bg ? interpolate(t, [0, dur], [s.zoomFrom ?? 1.04, s.zoomTo ?? 1.12]) : 1;
  const x = s.pan ? interpolate(t, [0, dur], [-s.pan, s.pan]) : 0;
  const op = first ? E(t, 0, 0.8) : cut ? 1 : E(t, 0, 0.45);

  return (
    <AbsoluteFill style={{ backgroundColor: s.card ? "#000000" : "#03040A", opacity: op }}>
      {s.bg ? (
        <>
          <Img
            src={staticFile(s.bg)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: s.pos ?? "50% 50%",
              transform: `scale(${z}) translateX(${x}px)`,
              filter: `brightness(${s.bright ?? 0.8}) saturate(.8) sepia(.08) contrast(1.05)`,
            }}
          />
          <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,10,.42), rgba(3,4,10,0) 45%, rgba(3,4,10,.35))" }} />
          <AbsoluteFill
            style={{
              backgroundImage: `url(${staticFile("grain.png")})`,
              backgroundRepeat: "repeat",
              backgroundPosition: `${(f * 31) % 256}px ${(f * 77) % 256}px`,
              opacity: 0.045,
              mixBlendMode: "overlay",
            }}
          />
        </>
      ) : null}
      {s.card ? (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(255,255,255,.035), rgba(0,0,0,0) 75%)" }} />
      ) : null}
      {s.label ? (
        <div
          style={{
            position: "absolute",
            top: 52,
            left: 0,
            right: 0,
            textAlign: "center",
            direction: "rtl",
            fontFamily: F.ar,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 2,
            color: "#E5533D",
            opacity: E(t, 0.3, 0.9) * (1 - E(t, dur - 0.5, dur)),
          }}
        >
          {s.label}
        </div>
      ) : null}
      {s.text ? (
        <div
          style={{
            position: "absolute",
            left: 90,
            right: 90,
            top: "50%",
            transform: `translateY(-50%) scale(${0.985 + 0.015 * E(t, 0.5, dur - 0.5)})`,
            textAlign: "center",
            direction: "rtl",
            fontFamily: F.ar,
            fontWeight: s.card ? 800 : 700,
            fontSize: s.size ?? 96,
            lineHeight: 1.3,
            color: s.card ? "#FFFFFF" : "#F2B84B",
            textShadow: s.card ? "0 8px 40px rgba(0,0,0,.9)" : "0 3px 0 rgba(0,0,0,.7), 0 10px 46px rgba(0,0,0,.95)",
            opacity: E(t, 0.35, 0.95) * (1 - E(t, dur - 0.45, dur)),
          }}
        >
          {s.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 30 scenes for 175s (~5.8s each): black law cards + one literal image per spoken beat.
// Slow push/pan inside every image; hard cut inside a story, fade to black between laws.
const SHOTS: ShotCfg[] = [
  { from: 0, to: 3.0, card: true, label: "تنبيه", text: "كتاب الـ48 قانون للقوة", size: 78 },

  { from: 3.0, to: 9.2, bg: "paint/scholar.jpg", zoomFrom: 1.03, zoomTo: 1.13, pan: 12 },
  { from: 9.2, to: 14.619, bg: "library/machiavelli.jpg", zoomFrom: 1.03, zoomTo: 1.12, pan: 10 },
  { from: 14.619, to: 19.452, bg: "paint/alps.jpg", zoomFrom: 1.03, zoomTo: 1.12, pan: -10 },
  { from: 19.452, to: 23.847, bg: "library/library_old.jpg", zoomFrom: 1.03, zoomTo: 1.13, bright: 0.62 },

  { from: 23.847, to: 29.264, bg: "library/throne.jpg", zoomFrom: 1.03, zoomTo: 1.12 },
  { from: 29.264, to: 35.464, bg: "power/versailles_hall.jpg", zoomFrom: 1.03, zoomTo: 1.13, bright: 0.55 },
  { from: 35.464, to: 38.625, bg: "paint/prison_piranesi.jpg", zoomFrom: 1.04, zoomTo: 1.13 },

  { from: 38.625, to: 42.382, card: true, label: "القانون الأول", text: "لا تتجاوز سيدك", size: 92 },

  { from: 42.382, to: 47.179, bg: "power/louis14.jpg", zoomFrom: 1.03, zoomTo: 1.12 },
  { from: 47.179, to: 53.879, bg: "power/vaux.jpg", zoomFrom: 1.03, zoomTo: 1.11, text: "1661", size: 150 },
  { from: 53.879, to: 59.721, bg: "library/feast.jpg", zoomFrom: 1.04, zoomTo: 1.13 },
  { from: 59.721, to: 64.021, bg: "paint/orchestra.jpg", zoomFrom: 1.04, zoomTo: 1.13, pan: -10 },
  { from: 64.021, to: 68.733, bg: "library/fireworks.jpg", zoomFrom: 1.04, zoomTo: 1.13 },
  { from: 68.733, to: 74.042, bg: "power/fouquet.jpg", zoomFrom: 1.04, zoomTo: 1.13, pos: "40% 30%" },
  { from: 74.042, to: 79.233, bg: "paint/arrest.jpg", zoomFrom: 1.04, zoomTo: 1.14 },
  { from: 79.233, to: 86.233, bg: "paint/prison_piranesi.jpg", zoomFrom: 1.06, zoomTo: 1.16, pos: "50% 55%" },
  { from: 86.233, to: 89.476, bg: "paint/voltaire.jpg", zoomFrom: 1.04, zoomTo: 1.13 },

  { from: 89.476, to: 93.326, card: true, label: "القانون الخامس عشر", text: "اسحق عدوك تمامًا", size: 92 },

  { from: 93.326, to: 97.942, bg: "library/trojan.jpg", zoomFrom: 1.04, zoomTo: 1.14 },
  { from: 97.942, to: 104.601, bg: "power/carthage.jpg", zoomFrom: 1.03, zoomTo: 1.12, text: "146 ق.م", size: 150 },
  { from: 104.601, to: 109.763, bg: "library/rostra2.jpg", zoomFrom: 1.04, zoomTo: 1.14 },
  { from: 109.763, to: 114.663, bg: "library/carthage_burn.jpg", zoomFrom: 1.04, zoomTo: 1.14 },
  { from: 114.663, to: 119.968, bg: "paint/desolation.jpg", zoomFrom: 1.04, zoomTo: 1.13 },
  { from: 119.968, to: 125.306, bg: "power/carthage.jpg", zoomFrom: 1.05, zoomTo: 1.14, bright: 0.58 },

  { from: 125.306, to: 129.922, card: true, label: "القانون الرابع والثلاثون", text: "كن ملكًا على طريقتك", size: 90 },

  { from: 129.922, to: 135.322, bg: "library/crown.jpg", zoomFrom: 1.04, zoomTo: 1.14 },
  { from: 135.322, to: 140.54, bg: "paint/notredame_in.jpg", zoomFrom: 1.03, zoomTo: 1.12, text: "1804", size: 150 },
  { from: 140.54, to: 144.639, bg: "paint/pope.jpg", zoomFrom: 1.04, zoomTo: 1.13 },
  { from: 144.639, to: 149.847, bg: "power/napoleon.jpg", zoomFrom: 1.06, zoomTo: 1.18 },
  { from: 149.847, to: 155.264, bg: "library/crown.jpg", zoomFrom: 1.1, zoomTo: 1.02, pan: 10 },

  { from: 155.264, to: TOTAL, bg: "paint/alps.jpg", zoomFrom: 1.03, zoomTo: 1.12, pan: -12 },
];

const CUTS = new Set([3.0, 23.847, 89.476, 125.306]);

export const Film180v3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000000" }}>
    {SHOTS.map((s, i) => (
      <Sequence
        key={i}
        from={Math.round(s.from * 60)}
        durationInFrames={Math.round((s.to - s.from) * 60)}
        name={`v3_${i}`}
      >
        <Shot s={s} first={i === 0} cut={CUTS.has(s.from)} />
      </Sequence>
    ))}
    <Audio src={staticFile("vo180.wav")} />
  </AbsoluteFill>
);

export const DURATION180V3 = Math.round(TOTAL * 60);
