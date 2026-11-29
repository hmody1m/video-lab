import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F } from "./theme";
import { AR, Glass, Label, show, easeOut, easeInOut } from "./live";

const p = (t: number, a: number, b: number, ease = easeOut) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

/* A — 30 seconds ring + $7M counter */
export const A20: React.FC<{ t: number; s2: number }> = ({ t, s2 }) => {
  const ring = p(t, 0.3, 2.9, easeInOut);
  const r = 150;
  const circ = 2 * Math.PI * r;
  const cv = Math.round(interpolate(t, [s2, s2 + 1.3], [0, 7000000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut }));
  const numO = show(t, s2 - 0.15);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", opacity: show(t, 0.2) }}>
        <AR text="إعلان السوبر بول" size={48} color={C.dim} />
      </div>

      <div style={{ position: "absolute", left: 210, top: 330, width: 420, textAlign: "center" }}>
        <svg width={420} height={420} viewBox="0 0 420 420">
          <circle cx={210} cy={210} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={12} />
          <circle
            cx={210}
            cy={210}
            r={r}
            fill="none"
            stroke={C.peach}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - ring)}
            transform="rotate(-90 210 210)"
          />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 150 }}>
          <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 120, color: C.cream, lineHeight: 1 }}>30</div>
          <Label text="SECONDS" color={C.dim} size={22} style={{ marginTop: 8 }} />
        </div>
      </div>

      <div style={{ position: "absolute", left: 900, top: 400, opacity: show(t, 0.35) }}>
        <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 128, color: C.peach, letterSpacing: "-.03em", opacity: numO, lineHeight: 1 }}>
          {fmt(cv)}
        </div>
        <div style={{ marginTop: 18, opacity: numO }}>
          <AR text="لكل ثلاثين ثانية" size={40} color={C.dim} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* B — per second */
export const B20: React.FC<{ t: number }> = ({ t }) => {
  const cv = Math.round(interpolate(t, [0.2, 2.0], [0, 233333], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut }));
  const f = p(t, 0.2, 2.4, easeInOut);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: show(t, 0.1) }}>
        <Label text="7,000,000 ÷ 30" color={C.dim} size={30} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center" }}>
        <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 200, color: C.cream, letterSpacing: "-.04em", lineHeight: 1 }}>
          {fmt(cv)}
        </div>
        <div style={{ marginTop: 10 }}>
          <AR text="الثانية الواحدة" size={46} color={C.dim} />
        </div>
        <div style={{ width: 900, height: 10, margin: "46px auto 0", borderRadius: 5, background: "rgba(255,255,255,.08)", overflow: "hidden" }}>
          <div style={{ width: `${f * 100}%`, height: "100%", background: C.peach }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* C — receipt */
const RowC: React.FC<{ t: number; y: number; label: string; value: string; at: number; color?: string; size?: number }> = ({ t, y, label, value, at, color = C.cream, size = 34 }) => {
  const o = show(t, at);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", justifyContent: "space-between", alignItems: "baseline", opacity: o, direction: "rtl" }}>
      <div style={{ fontFamily: F.body, fontSize: size, color: C.dim }}>{label}</div>
      <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: size + 14, color }}>{value}</div>
    </div>
  );
};

export const C20: React.FC<{ t: number; s5: number }> = ({ t, s5 }) => {
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 340, top: 150, width: 1240 }}>
        <Glass style={{ padding: "54px 70px 62px", opacity: show(t, 0.15) }}>
          <div style={{ position: "relative", height: 330 }}>
            <RowC t={t} y={10} label="ثلاثون ثانية" value="$7,000,000" at={0.35} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 96, height: 1, background: "rgba(255,255,255,.12)" }} />
            <RowC t={t} y={122} label="ثانية واحدة" value="$233,333" at={0.9} color={C.peach} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 208, height: 1, background: "rgba(255,255,255,.12)" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 244, textAlign: "center", opacity: show(t, 1.6) }}>
              <AR text="كل كلمة محسوبة" size={54} />
            </div>
          </div>
        </Glass>
        <div style={{ marginTop: 40, textAlign: "center", opacity: show(t, s5 - 11.77) }}>
          <AR text="وكل لقطة لها ثمن" size={44} color={C.dim} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
