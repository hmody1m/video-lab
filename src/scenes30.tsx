import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F } from "./theme";
import { Ar, INK, NV, PAPER, PaperBG, Print, Timeline, Year, ease } from "./paper";
import vo from "./vo30.json";

const S = (vo as any).sentences as { start: number; end: number }[];

const SLIP: React.FC<{ x: number; y: number; w: number; h: number; rot: number; at: number; children: React.ReactNode }> = ({ x, y, w, h, rot, at, children }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rot}deg)`,
        background: "#FBF8F1",
        boxShadow: "0 18px 40px rgba(60,45,25,.28), 0 3px 8px rgba(60,45,25,.16)",
        opacity: ease(t, at, at + 0.4),
        padding: 34,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 10,
      }}
    >
      {children}
    </div>
  );
};

const Dots = (upto: number) => {
  const all = [
    { x: 0.06, label: "1993", on: 0.3 },
    { x: 0.3, label: "1999", on: 0.2 },
    { x: 0.5, label: "2006", on: 0.2 },
    { x: 0.74, label: "2023", on: 0.3 },
    { x: 0.93, label: "2025", on: 1.2 },
  ];
  return all.slice(0, upto);
};

/* 1993 */
export const A30: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaperBG />
    <Print src="nv/logo.svg" x={1040} y={170} w={680} h={280} rot={-1.4} at={0.4} fit="contain" zoom={1.01} />
    <Year text="1993" x={120} y={500} size={210} at={0.2} />
    <Ar text="ثلاثة مهندسين، وفكرة واحدة" x={126} y={740} size={40} at={1.1} />
    <Ar text="الرسوميات" x={126} y={810} size={64} highlight at={2.6} />
    <Timeline progress={0.12} dots={Dots(1)} y={975} />
  </AbsoluteFill>
);

/* 1999 */
export const B30: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaperBG />
    <Print src="nv/geforce.jpg" x={1040} y={140} w={720} h={580} rot={1.8} at={0.2} zoom={1.06} />
    <Year text="1999" x={120} y={380} size={190} at={0.2} />
    <Ar text="نيفيديا تدخل البورصة" x={126} y={640} size={50} at={1.0} />
    <SLIP x={126} y={740} w={520} h={150} rot={-1.2} at={1.8}>
      <div style={{ fontFamily: F.num, fontSize: 26, letterSpacing: ".18em", color: INK }}>NASDAQ · NVDA</div>
      <div style={{ fontFamily: F.body, fontSize: 22, color: "#6C5B3F" }}>أول طرح عام</div>
    </SLIP>
    <Timeline progress={0.32} dots={Dots(2)} y={975} />
  </AbsoluteFill>
);

/* 2006 — CUDA */
export const C30: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaperBG />
    <Year text="2006" x={120} y={330} size={190} at={0.2} />
    <SLIP x={980} y={170} w={760} h={470} rot={-2.2} at={0.3}>
      <div style={{ fontFamily: F.num, fontSize: 150, fontWeight: 700, letterSpacing: "-.02em", color: INK, lineHeight: 1 }}>CUDA</div>
      <div style={{ height: 4, width: 200, background: NV, marginTop: 10 }} />
      <div style={{ fontFamily: F.body, fontSize: 30, color: "#6C5B3F", marginTop: 12 }}>منصة الحوسبة المتوازية</div>
    </SLIP>
    <Ar text="المعالج صار يشتغل" x={126} y={650} size={52} at={2.4} />
    <Ar text="بالذكاء الاصطناعي" x={126} y={720} size={52} highlight at={3.4} />
    <Timeline progress={0.52} dots={Dots(3)} y={975} />
  </AbsoluteFill>
);

/* 2023 → 2025 */
export const D30: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const t2 = f / 60;
  const second = ease(t2, 3.45, 4.05);
  const first = 1 - ease(t2, 3.5, 4.1);
  return (
    <AbsoluteFill>
      <PaperBG />
      <div style={{ position: "absolute", left: 180, top: 330, opacity: first }}>
        <div style={{ fontFamily: F.num, fontSize: 30, letterSpacing: ".2em", color: "#6C5B3F" }}>2023</div>
        <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 240, color: INK, letterSpacing: "-.04em", lineHeight: 1 }}>$1T</div>
      </div>
      <div style={{ position: "absolute", left: 180, top: 330, opacity: second }}>
        <div style={{ fontFamily: F.num, fontSize: 30, letterSpacing: ".2em", color: "#6C5B3F" }}>2025</div>
        <div style={{ fontFamily: F.num, fontWeight: 700, fontSize: 300, color: NV, letterSpacing: "-.04em", lineHeight: 1 }}>$5T</div>
      </div>
      <Ar text="قيمة السوق" x={186} y={700} size={44} at={0.5} />
      <Timeline progress={0.9} dots={Dots(5)} y={975} />
    </AbsoluteFill>
  );
};

/* close */
export const E30: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const t2 = f / 60;
  const arrow = ease(t2, 2.2, 2.8);
  return (
    <AbsoluteFill>
      <PaperBG />
      <Print src="nv/geforce.jpg" x={120} y={210} w={430} h={430} rot={-2.4} at={0.1} zoom={1.03} />
      <div style={{ position: "absolute", left: 620, top: 380, fontSize: 90, color: INK, opacity: arrow, transform: `translateX(${(1 - arrow) * -20}px)` }}>→</div>
      <Print src="nv/logo.svg" x={800} y={300} w={620} h={260} rot={1.2} at={1.0} fit="contain" zoom={1.01} />
      <Ar text="من بطاقة ألعاب" x={126} y={690} size={46} at={1.4} />
      <Ar text="لأكبر شركة في العالم" x={126} y={770} size={60} highlight at={2.6} />
      <Ar text="والرهان بدأ قبل عشرين سنة" x={126} y={890} size={32} at={4.0} />
      <Timeline progress={1} dots={Dots(5)} y={1010} />
    </AbsoluteFill>
  );
};
