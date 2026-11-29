import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import "./fonts.css";
import vo from "./vo60v2.json";
import { Bg, ChartScene, Label, Logo, Nar, Pip, TEXTS } from "./scenes60v2";

const S = (vo as any).sentences as { start: number }[];
const TOTAL = (vo as any).total as number;

const Local: React.FC<{ children: (t: number) => React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children(f / 60)}</AbsoluteFill>;
};

// A: 1993 building then face
const SceneA: React.FC<{ t: number }> = ({ t }) => {
  const face = t > 2.5;
  return (
    <AbsoluteFill>
      <Bg src={face ? "nv/jensen.jpg" : "nv/hq.jpg"} pos={face ? "50% 28%" : "50% 55%"} zoom={1.04} />
      {t < 5.2 ? <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: "'Space Grotesk'", fontWeight: 500, fontSize: 180, letterSpacing: ".1em", color: "#F6F2E9", textShadow: "0 8px 40px rgba(0,0,0,.6)", opacity: t < 4.4 ? 1 : 1 - (t - 4.4) / 0.8 }}>1993</div> : null}
      <Nar text={TEXTS[0]} y={620} />
    </AbsoluteFill>
  );
};

const SceneB: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Bg src="nv/jensen.jpg" pos="50% 28%" zoom={1.05} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", opacity: Math.min(1, Math.max(0, (t - 0.2) / 0.5)) }}>
      <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 700, fontSize: 260, color: "#76B900", lineHeight: 1 }}>30</div>
      <div style={{ fontFamily: "'Cairo'", fontSize: 34, color: "rgba(246,242,233,.8)", marginTop: 8 }}>سنة</div>
    </div>
    <Nar text={TEXTS[1]} y={700} />
    <Label text="Jensen Huang" />
  </AbsoluteFill>
);

const SceneC: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Bg src="nv/geforce.jpg" blur zoom={1.05} />
    <Pip src="nv/geforce.jpg" t={t} />
    <Nar text={t > 7.21 ? TEXTS[3] : TEXTS[2]} y={720} />
    <Label text="GeForce 256 · 1999" />
  </AbsoluteFill>
);

const SceneD: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Bg src="nv2/gpu-macro.jpg" zoom={1.08} />
    <Nar text={TEXTS[4]} y={560} />
    <Label text="CUDA · 2006" />
  </AbsoluteFill>
);

const SceneE: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Bg src="nv2/office-90s.jpg" zoom={1.06} />
    <Nar text={TEXTS[5]} y={560} />
  </AbsoluteFill>
);

const SceneF: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Bg src="nv2/neural-net.jpg" blur zoom={1.05} />
    <Pip src="nv2/lab-researcher.jpg" t={t} />
    <Nar text={TEXTS[6]} y={720} />
    <Label text="AlexNet · 2012" />
  </AbsoluteFill>
);

const SceneG: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Bg src="nv2/neural-net.jpg" zoom={1.06} dim={0.62} />
    <Nar text={TEXTS[7]} y={500} size={64} />
  </AbsoluteFill>
);

const SceneH: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <ChartScene t={t} statAt={[0, 3.55, 7.31]} stats={["$1T", "$3T", "$5T"]} />
    <Nar text={t > 7.31 ? TEXTS[10] : t > 3.55 ? TEXTS[9] : TEXTS[8]} y={880} />
  </AbsoluteFill>
);

const SceneI: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Bg src="nv/hq.jpg" pos="50% 62%" zoom={1.06} />
    <Nar text={TEXTS[11]} y={600} size={54} />
    <Logo />
  </AbsoluteFill>
);

const SceneJ: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Bg src="nv/hq.jpg" pos="50% 62%" zoom={1.08} />
    <Nar text={TEXTS[12]} y={560} />
    <Logo />
  </AbsoluteFill>
);

export const Film60v2: React.FC = () => {
  const scenes = [
    { from: S[0].start, to: S[1].start, C: SceneA },
    { from: S[1].start, to: S[2].start, C: SceneB },
    { from: S[2].start, to: S[4].start, C: SceneC },
    { from: S[4].start, to: S[5].start, C: SceneD },
    { from: S[5].start, to: S[6].start, C: SceneE },
    { from: S[6].start, to: S[7].start, C: SceneF },
    { from: S[7].start, to: S[8].start, C: SceneG },
    { from: S[8].start, to: S[11].start, C: SceneH },
    { from: S[11].start, to: S[12].start, C: SceneI },
    { from: S[12].start, to: TOTAL, C: SceneJ },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060A" }}>
      {scenes.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * 60)} durationInFrames={Math.round((s.to - s.from) * 60)} name={`s${i}`}>
          <Local>{(t) => <s.C t={t} />}</Local>
        </Sequence>
      ))}
      <Audio src={staticFile("vo60v2.wav")} />
    </AbsoluteFill>
  );
};

export const DURATION60v2 = Math.round(TOTAL * 60);
