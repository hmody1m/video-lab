import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import "./fonts.css";
import { LiveBG } from "./live";
import { A20, B20, C20 } from "./scenes20";
import vo from "./vo20.json";

const TOTAL = (vo as any).total as number;
const S = (vo as any).sentences as { start: number }[];

const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: Math.min(1, f / 10) }}>{children}</AbsoluteFill>;
};

const Local: React.FC<{ children: (t: number) => React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children(f / 60)}</AbsoluteFill>;
};

export const Film20: React.FC = () => {
  const s2 = S[1].start;
  const s3 = S[2].start;
  const s4 = S[3].start;
  const s5 = S[4].start;

  return (
    <AbsoluteFill>
      <LiveBG />
      <Sequence from={0} durationInFrames={Math.round(s3 * 60)} name="A">
        <Fade>
          <Local>{(t) => <A20 t={t} s2={s2} />}</Local>
        </Fade>
      </Sequence>
      <Sequence from={Math.round(s3 * 60)} durationInFrames={Math.round((s4 - s3) * 60)} name="B">
        <Fade>
          <Local>{(t) => <B20 t={t} />}</Local>
        </Fade>
      </Sequence>
      <Sequence from={Math.round(s4 * 60)} durationInFrames={Math.round((TOTAL - s4) * 60)} name="C">
        <Fade>
          <Local>{(t) => <C20 t={t} s5={s5} />}</Local>
        </Fade>
      </Sequence>
      <Audio src={staticFile("vo20.wav")} />
    </AbsoluteFill>
  );
};

export const DURATION20 = Math.round(TOTAL * 60);
