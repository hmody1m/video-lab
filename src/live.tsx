import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing, Img, staticFile } from "remotion";
import { C, F } from "./theme";

export const easeOut = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);

export const t2f = (t: number) => Math.round(t * 60);

export const useT = () => useCurrentFrame() / 60;

export const show = (t: number, at: number, dur = 0.45) =>
  interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });

// live background: gradient + two slow glows + grain (simple style)
export const LiveBG: React.FC = () => {
  const f = useCurrentFrame();
  const g1x = 30 + 8 * Math.sin(f / 220);
  const g1y = 30 + 6 * Math.cos(f / 260);
  const g2x = 70 + 7 * Math.cos(f / 300);
  const g2y = 74 + 5 * Math.sin(f / 240);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.bg1} 0%, ${C.bg0} 55%, #030509 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(38% 30% at ${g1x}% ${g1y}%, rgba(91,140,255,.16) 0%, rgba(91,140,255,0) 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(34% 26% at ${g2x}% ${g2y}%, rgba(245,162,93,.10) 0%, rgba(245,162,93,0) 70%)` }} />
      <Img src={staticFile("grain.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.05, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

export const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; opacity?: number }> = ({ children, style, opacity = 1 }) => (
  <div
    style={{
      background: "linear-gradient(150deg, rgba(255,255,255,.075), rgba(255,255,255,.03))",
      border: "1px solid rgba(255,255,255,.12)",
      borderRadius: 28,
      backdropFilter: "blur(14px)",
      opacity,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Label: React.FC<{ text: string; color?: string; size?: number; style?: React.CSSProperties }> = ({ text, color = C.dim, size = 26, style }) => (
  <div style={{ fontFamily: F.num, fontSize: size, letterSpacing: ".16em", textTransform: "uppercase", color, ...style }}>{text}</div>
);

export const AR: React.FC<{ text: string; size?: number; color?: string; weight?: number; style?: React.CSSProperties }> = ({ text, size = 64, color = C.cream, weight = 700, style }) => (
  <div style={{ fontFamily: F.ar, fontWeight: weight, fontSize: size, lineHeight: 1.35, color, direction: "rtl", ...style }}>{text}</div>
);
