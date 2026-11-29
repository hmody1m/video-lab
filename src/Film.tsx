import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import "./fonts.css";
import { LiveBG } from "./live";
import { SceneA, SceneB, SceneC, SceneD, SceneE, SceneF } from "./scenes";
import vo from "./vo.json";

const TOTAL = (vo as any).total as number;
const S = (vo as any).sentences as { start: number; end: number }[];

const SCENES: { from: number; to: number; C: React.FC<{ t: number }> }[] = [
  { from: 0, to: S[1].start, C: SceneA },
  { from: S[1].start, to: S[2].start, C: SceneB },
  { from: S[2].start, to: S[4].start, C: SceneC },
  { from: S[4].start, to: S[6].start, C: SceneD },
  { from: S[6].start, to: S[7].start, C: SceneE },
  { from: S[7].start, to: TOTAL, C: SceneF },
];

const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const o = Math.min(1, Math.min(f / 10, 1));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const Local: React.FC<{ C: React.FC<{ t: number }> }> = ({ C }) => {
  const f = useCurrentFrame();
  return <C t={f / 60} />;
};

export const Film: React.FC = () => {
  return (
    <AbsoluteFill>
      <LiveBG />
      {SCENES.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * 60)} durationInFrames={Math.round((s.to - s.from) * 60)} name={`scene-${i}`}>
          <Fade>
            <Local C={s.C} />
          </Fade>
        </Sequence>
      ))}
      <Audio src={staticFile("vo.wav")} />
    </AbsoluteFill>
  );
};

export const DURATION = Math.round(TOTAL * 60);
