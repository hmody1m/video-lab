import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "./theme";

export const PAPER = "#EAE2D3";
export const INK = "#1A1813";
export const BROWN = "#6C5B3F";
export const NV = "#76B900";

export const ease = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const PaperBG: React.FC = () => {
  const f = useCurrentFrame();
  const z = 1.02 + 0.01 * Math.sin(f / 400);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Img src={staticFile("nv/paper_old.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55, mixBlendMode: "multiply", transform: `scale(${z})` }} />
      <Img src={staticFile("nv/grid.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.08, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,45,25,.22) 100%)" }} />
    </AbsoluteFill>
  );
};

export const Print: React.FC<{ src: string; x: number; y: number; w: number; h: number; rot?: number; at?: number; zoom?: number; fit?: string }> = ({ src, x, y, w, h, rot = 0, at = 0, zoom = 1.04, fit = "cover" }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const p = ease(t, at, at + 0.5);
  const sc = interpolate(t, [at, at + 8], [1, zoom]);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rot}deg) translateY(${(1 - p) * 16}px)`,
        opacity: p,
        background: "#FBF8F1",
        padding: 16,
        boxShadow: "0 18px 40px rgba(60,45,25,.28), 0 3px 8px rgba(60,45,25,.18)",
        overflow: "hidden",
      }}
    >
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit as any, transform: `scale(${sc})` }} />
    </div>
  );
};

export const Year: React.FC<{ text: string; x: number; y: number; size?: number; at?: number; color?: string }> = ({ text, x, y, size = 190, at = 0, color = INK }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: F.num,
        fontWeight: 500,
        fontSize: size,
        letterSpacing: "0.14em",
        color,
        opacity: ease(t, at, at + 0.35),
        transform: `translateY(${(1 - ease(t, at, at + 0.4)) * 10}px)`,
      }}
    >
      {text}
    </div>
  );
};

export const Ar: React.FC<{ text: string; x: number; y: number; size?: number; at?: number; color?: string; highlight?: boolean; align?: "left" | "right"; maxW?: number }> = ({ text, x, y, size = 46, at = 0, color = BROWN, highlight, align = "right", maxW }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        maxWidth: maxW,
        direction: "rtl",
        textAlign: align,
        fontFamily: F.ar,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.45,
        color: highlight ? INK : color,
        opacity: ease(t, at, at + 0.35),
      }}
    >
      <span style={{ background: highlight ? NV : "transparent", padding: highlight ? "2px 10px" : 0, boxDecorationBreak: "clone" }}>{text}</span>
    </div>
  );
};

export const Timeline: React.FC<{ progress: number; dots: { x: number; label: string; on: number }[]; y: number }> = ({ progress, dots, y }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: y }}>
      <div style={{ height: 2, background: "rgba(26,24,19,.22)", position: "relative" }}>
        <div style={{ height: 2, width: `${progress * 100}%`, background: INK }} />
        {dots.map((d, i) => {
          const on = ease(t, d.on, d.on + 0.3);
          return (
            <div key={i} style={{ position: "absolute", left: `${d.x * 100}%`, top: -7, opacity: on, transform: "translateX(-50%)" }}>
              <div style={{ width: 16, height: 16, borderRadius: 8, background: INK }} />
              <div style={{ position: "absolute", top: 26, left: "50%", transform: "translateX(-50%)", fontFamily: F.num, fontSize: 20, color: BROWN, letterSpacing: ".1em", whiteSpace: "nowrap" }}>{d.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
