import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import "./fonts.css";
import { Scene60, CFG } from "./scenes60";
import vo from "./vo60.json";

const TOTAL = (vo as any).total as number;
const S = (vo as any).sentences as { start: number }[];

const Local: React.FC<{ children: (t: number) => React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{children(f / 60)}</AbsoluteFill>;
};

export const Film60: React.FC = () => {
  const cuts = [...S.map((s) => s.start), TOTAL];
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060A" }}>
      {CFG.map((cfg, i) => (
        <Sequence key={i} from={Math.round(cuts[i] * 60)} durationInFrames={Math.round((cuts[i + 1] - cuts[i]) * 60)} name={`s${i + 1}`}>
          <Local>{(t) => <Scene60 cfg={cfg} i={i} t={t} />}</Local>
        </Sequence>
      ))}
      <Audio src={staticFile("vo60.wav")} />
    </AbsoluteFill>
  );
};

export const DURATION60 = Math.round(TOTAL * 60);
