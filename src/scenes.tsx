import React from "react";
import { AbsoluteFill, interpolate, Easing, useCurrentFrame } from "remotion";
import { C, F } from "./theme";
import { AR, Glass, Label, show, easeOut, easeInOut } from "./live";
import vo from "./vo.json";

const S = (vo as any).sentences as { start: number; end: number }[];
const T = S.map((s) => s.start);
const END = S.map((s) => s.end);

const p = (t: number, a: number, b: number, ease = easeOut) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/* ---------------- A: two flights, two timers ---------------- */

const Row: React.FC<{ t: number; top: number; from: number; route: string; time: string; fill: number; color: string; labelAt: number }> = ({
  t, top, from, route, time, fill, color, labelAt,
}) => {
  const o = show(t, labelAt);
  const f = p(t, from, from + fill);
  return (
    <Glass style={{ position: "absolute", left: 72, top, width: 936, padding: "34px 40px 30px", opacity: o }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontFamily: F.num, fontSize: 26, letterSpacing: ".14em", color: C.dim }}>{route}</div>
        <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 96, color, letterSpacing: "-.02em" }}>{time}</div>
      </div>
      <div style={{ marginTop: 16, height: 8, borderRadius: 4, background: "rgba(255,255,255,.10)", overflow: "hidden" }}>
        <div style={{ width: `${f * 100}%`, height: "100%", background: color }} />
      </div>
    </Glass>
  );
};

export const SceneA: React.FC<{ t: number }> = ({ t }) => {
  const chip = show(t, 6.15, 0.5);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", opacity: show(t, 0.25) }}>
        <AR text="نفس المسافة" size={58} color={C.dim} />
      </div>
      <Row t={t} top={560} from={0.9} route="JFK → LHR" time="07:10" fill={4.1} color={C.peach} labelAt={0.55} />
      <Row t={t} top={860} from={2.3} route="LHR → JFK" time="05:40" fill={3.3} color={C.green} labelAt={1.95} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1180,
          textAlign: "center",
          opacity: chip,
          transform: `translateY(${(1 - chip) * 14}px)`,
        }}
      >
        <span style={{ fontFamily: F.num, fontWeight: 700, fontSize: 46, color: C.peach }}>+1:30</span>
        <span style={{ fontFamily: F.body, fontSize: 34, color: C.dim, marginRight: 14 }}> أسرع</span>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- B: flip card ---------------- */

export const SceneB: React.FC<{ t: number }> = ({ t }) => {
  const inAt = 0.2;
  const flipAt = 1.75;
  const k = p(t, flipAt, flipAt + 0.55, easeInOut);
  const front = k < 0.5;
  const scaleX = Math.cos(k * Math.PI);
  const sub = show(t, 3.1);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center" }}>
        <Glass style={{ width: 820, height: 460, display: "flex", alignItems: "center", justifyContent: "center", transform: `scaleX(${Math.abs(scaleX)})`, opacity: show(t, inAt) }}>
          {front ? (
            <AR text="الطيارة؟" size={96} />
          ) : (
            <div style={{ textAlign: "center" }}>
              <AR text="الهوا" size={120} />
              <svg width={220} height={70} viewBox="0 0 220 70" style={{ marginTop: 18 }}>
                <path d="M10 18 H150 M40 38 H190 M10 58 H120" stroke={C.peach} strokeWidth={6} strokeLinecap="round" fill="none" />
              </svg>
            </div>
          )}
        </Glass>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", opacity: sub }}>
        <AR text="الفرق مو بالطيارة" size={46} color={C.dim} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- C: jet stream + counter ---------------- */

export const SceneC: React.FC<{ t: number }> = ({ t }) => {
  const draw = p(t, 0.35, 2.6);
  const wind = show(t, 1.4);
  const alt = show(t, 1.9);
  const countStart = 6.6;
  const cv = Math.round(interpolate(t, [countStart, countStart + 1.5], [0, 250], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut }));
  const numO = show(t, countStart - 0.2);
  const landed = t > countStart + 1.5;
  const pulse = landed ? interpolate(t, [countStart + 1.5, countStart + 2.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", opacity: show(t, 0.1) }}>
        <AR text="التيار النفاث" size={62} />
        <div style={{ marginTop: 14, opacity: alt }}>
          <Label text="10 KM ALTITUDE" color={C.peach} />
        </div>
      </div>

      <svg width={1080} height={860} style={{ position: "absolute", top: 400, left: 0 }}>
        <path d="M150 800 C 380 650, 690 430, 930 110" fill="none" stroke="rgba(243,238,227,.16)" strokeWidth={3} strokeDasharray="8 16" />
        <path
          d="M150 800 C 380 650, 690 430, 930 110"
          fill="none"
          stroke={C.peach}
          strokeWidth={4}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
        <circle cx={150} cy={800} r={9} fill={C.cream} opacity={draw} />
        <circle cx={930} cy={110} r={9} fill={C.cream} opacity={p(t, 2.3, 2.9)} />
        <text x={150} y={846} textAnchor="middle" style={{ fontFamily: F.num, fontSize: 24, fill: C.dim, letterSpacing: ".14em" }}>NYC</text>
        <text x={930} y={86} textAnchor="middle" style={{ fontFamily: F.num, fontSize: 24, fill: C.dim, letterSpacing: ".14em" }}>LON</text>
        {[
          [300, 716, 0],
          [470, 596, 0.15],
          [640, 458, 0.3],
          [800, 306, 0.45],
        ].map(([x, y, d], i) => (
          <g key={i} opacity={wind * (1 - i * 0.12)} transform={`translate(${x + d * 40 * Math.sin(t * 2 + i)} ${y}) rotate(-42)`}>
            <path d="M0 0 L34 0" stroke={C.blue} strokeWidth={5} strokeLinecap="round" />
            <path d="M34 0 L20 -9 M34 0 L20 9" stroke={C.blue} strokeWidth={5} strokeLinecap="round" fill="none" />
          </g>
        ))}
      </svg>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", opacity: numO }}>
        <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 210, lineHeight: 1, color: C.peach, letterSpacing: "-.03em" }}>{cv}</div>
        <div style={{ fontFamily: F.num, fontSize: 30, letterSpacing: ".2em", color: C.dim, marginTop: 6 }}>KM/H</div>
        <div style={{ marginTop: 10 }}>
          <AR text="سرعة الريح" size={40} color={C.dim} />
        </div>
      </div>
      {pulse > 0 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 1380,
            width: 40 + pulse * 520,
            height: 40 + pulse * 520,
            marginLeft: -(20 + pulse * 260),
            marginTop: -(20 + pulse * 260),
            borderRadius: "50%",
            border: `1px solid rgba(245,162,93,${0.35 * (1 - pulse)})`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* ---------------- D: vectors ---------------- */

const VecRow: React.FC<{ t: number; y: number; label: string; value: number; max: number; color: string; at: number; sign?: string }> = ({
  t, y, label, value, max, color, at, sign,
}) => {
  const o = show(t, at);
  const f = p(t, at, at + 0.8);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, opacity: o }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
        <AR text={label} size={38} color={C.dim} />
        <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 56, color }}>
          {sign}
          {Math.round(value * f)}
        </div>
      </div>
      <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,.08)", overflow: "hidden" }}>
        <div style={{ width: `${(value / max) * 100 * f}%`, height: "100%", background: color }} />
      </div>
    </div>
  );
};

export const SceneD: React.FC<{ t: number }> = ({ t }) => {
  const reverse = t > 5.7;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", opacity: show(t, 0.1) }}>
        <AR text={reverse ? "عكس التيار" : "مع التيار"} size={58} color={reverse ? C.red : C.green} />
      </div>
      <VecRow t={t} y={470} label="سرعة الطيارة" value={900} max={1200} color={C.cream} at={0.25} />
      <VecRow t={t} y={680} label="الريح" value={250} max={1200} color={reverse ? C.red : C.green} at={reverse ? 5.75 : 1.4} sign={reverse ? "−" : "+"} />
      <VecRow t={t} y={890} label="على الأرض" value={reverse ? 650 : 1150} max={1200} color={reverse ? C.red : C.peach} at={reverse ? 5.95 : 2.4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", opacity: show(t, reverse ? 6.1 : 2.7) }}>
        <AR text={reverse ? "تخسر نفس السرعة" : "تزيد نفس المقدار"} size={40} color={C.dim} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- E: bars ---------------- */

const VBar: React.FC<{ t: number; x: number; h: number; value: string; label: string; color: string; at: number }> = ({ t, x, h, value, label, color, at }) => {
  const g = p(t, at, at + 1.3, easeInOut);
  return (
    <div style={{ position: "absolute", left: x, bottom: 620, width: 380, textAlign: "center" }}>
      <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 74, color, marginBottom: 14, opacity: g }}>{value}</div>
      <div style={{ height: 560, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <div style={{ width: 190, height: h * g, borderRadius: "14px 14px 0 0", background: `linear-gradient(180deg, ${color}, ${color}33)` }} />
      </div>
      <div style={{ marginTop: 18 }}>
        <AR text={label} size={30} color={C.dim} />
      </div>
    </div>
  );
};

export const SceneE: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: show(t, 0.1) }}>
      <AR text="نفس المسافة" size={54} color={C.dim} />
    </div>
    <VBar t={t} x={90} h={560} value="07:00" label="نيويورك → لندن" color={C.peach} at={0.5} />
    <VBar t={t} x={610} h={430} value="05:30" label="لندن → نيويورك" color={C.green} at={1.4} />
  </AbsoluteFill>
);

/* ---------------- F: gauge + summary ---------------- */

export const SceneF: React.FC<{ t: number }> = ({ t }) => {
  const out = p(t, 7.5, 8.2, easeInOut);
  const winter = p(t, 0.5, 1.6, easeInOut);
  const summer = p(t, 3.3, 4.4, easeInOut);
  const level = 0.25 + winter * 0.55 - summer * 0.38;
  const ang = -80 + level * 160;
  const needle = interpolate(ang, [-80, 80], [-80, 80]);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: 1 - out }}>
        <AR text="قوة التيار" size={56} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 480, display: "flex", justifyContent: "center", opacity: 1 - out }}>
        <svg width={760} height={520} viewBox="0 0 760 520">
          <path d="M90 420 A 290 290 0 0 1 670 420" fill="none" stroke="rgba(255,255,255,.10)" strokeWidth={18} strokeLinecap="round" />
          <path
            d="M90 420 A 290 290 0 0 1 670 420"
            fill="none"
            stroke={C.peach}
            strokeWidth={18}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - p(t, 0.4, 1.7, easeInOut)}
          />
          <g transform={`translate(380 420) rotate(${needle})`}>
            <line x1={0} y1={0} x2={0} y2={-230} stroke={C.cream} strokeWidth={6} strokeLinecap="round" />
            <circle cx={0} cy={0} r={16} fill={C.cream} />
          </g>
          <text x={90} y={470} style={{ fontFamily: F.num, fontSize: 24, fill: C.dim }}>SUMMER</text>
          <text x={670} y={470} textAnchor="end" style={{ fontFamily: F.num, fontSize: 24, fill: C.dim }}>WINTER</text>
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center", opacity: show(t, 0.9) * (1 - out) }}>
        <AR text="يقوى بالشتاء، ويضعف بالصيف" size={42} color={C.dim} />
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", opacity: show(t, 7.6) }}>
        <AR text="نفس المسافة" size={54} color={C.dim} />
        <div style={{ marginTop: 26 }}>
          <AR text="الفرق كله بالهوا" size={76} />
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 18, marginTop: 54 }}>
          {[
            { v: "07:00", c: C.peach },
            { v: "05:30", c: C.green },
            { v: "250", c: C.blue, u: "KM/H" },
          ].map((c, i) => (
            <Glass key={i} style={{ padding: "22px 30px", opacity: show(t, 8.1 + i * 0.25) }}>
              <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 48, color: c.c }}>{c.v}</div>
              {c.u ? <div style={{ fontFamily: F.num, fontSize: 14, letterSpacing: ".18em", color: C.dim, marginTop: 4 }}>{c.u}</div> : null}
            </Glass>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
