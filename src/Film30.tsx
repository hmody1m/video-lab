import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import "./fonts.css";
import { A30, B30, C30, D30, E30 } from "./scenes30";
import vo from "./vo30.json";

const TOTAL = (vo as any).total as number;
const S = (vo as any).sentences as { start: number }[];

const Local: React.FC<{ children: (t: number) => React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children(f / 60)}</AbsoluteFill>;
};

export const Film30: React.FC = () => {
  const cuts = [0, S[1].start, S[2].start, S[3].start, S[5].start, TOTAL];
  const Scenes = [A30, B30, C30, D30, E30];
  return (
    <AbsoluteFill style={{ backgroundColor: "#EAE2D3" }}>
      {Scenes.map((C, i) => (
        <Sequence key={i} from={Math.round(cuts[i] * 60)} durationInFrames={Math.round((cuts[i + 1] - cuts[i]) * 60)} name={`s${i}`}>
          <Local>{(t) => <C t={t} />}</Local>
        </Sequence>
      ))}
      <Audio src={staticFile("vo30.wav")} />
    </AbsoluteFill>
  );
};

export const DURATION30 = Math.round(TOTAL * 60);
