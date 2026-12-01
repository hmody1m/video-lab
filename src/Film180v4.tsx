import React from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile,
  useCurrentFrame, interpolate,
} from "remotion";
import "./fonts.css";
import vo from "./vo180.json";
import { F } from "./theme";

const TOTAL = (vo as any).total as number;

/* ---------------------------------------------------------------------------
   Film180v4 — built on the D65JhH_YV3w study (see C:\agents\study\STUDY-FULL.md)

   Target asset mix measured from the reference:
     motion-graphics text cards  35%
     live video                  27%
     archive stills              26%
     paintings                    6%
     pure black                   7%

   Text rules: centre only, white #FFFFFF + red #E01B1B, red keyword underlined.
   Every image moves (push / pan). No corner elements.
--------------------------------------------------------------------------- */

const RED = "#E01B1B";
const WHITE = "#FFFFFF";

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type Kind = "video" | "image" | "card" | "black";

type Shot = {
  from: number;
  to: number;
  kind: Kind;
  src?: string;
  start?: number;          // video in-point
  text?: React.ReactNode;
  size?: number;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  bright?: number;
  filter?: string;
};

/* --- Text card: black background, one sentence, optional red keyword --- */
const Card: React.FC<{ s: Shot; t: number; dur: number }> = ({ s, t, dur }) => (
  <AbsoluteFill style={{ backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        top: "50%",
        transform: "translateY(-50%)",
        textAlign: "center",
        direction: "rtl",
        fontFamily: F.ar,
        fontWeight: 800,
        fontSize: s.size ?? 84,
        lineHeight: 1.35,
        color: WHITE,
        textShadow: "0 10px 50px rgba(0,0,0,.9)",
        opacity: E(t, 0.3, 0.85) * (1 - E(t, dur - 0.4, dur)),
      }}
    >
      {s.text}
    </div>
  </AbsoluteFill>
);

/* --- Moving picture (video clip or still with Ken Burns) ---
   FRAMING RULE (from MATCH-RULES.md §3): portrait stills must never be cropped.
   Portraits are letterboxed with objectFit:contain on a dark bed, so head and
   shoulders always stay inside the frame. Only wide footage gets cover. */
const PORTRAITS = new Set([
  "archive/fouquet.jpg", "archive/louis14.jpg", "archive/napoleon.jpg",
  "archive/voltaire.jpg", "archive/china_emperor_kangxi.jpg",
  "archive/china_emperor_qianlong.jpg", "archive/eagle_emblem.jpg",
  "archive/us_barnum_poster.jpg", "archive/us_crowd_1900.jpg",
]);

const Picture: React.FC<{ s: Shot; t: number; dur: number }> = ({ s, t, dur }) => {
  const portrait = s.kind === "image" && PORTRAITS.has(s.src ?? "");
  const z = interpolate(t, [0, dur], [s.zoomFrom ?? 1.05, s.zoomTo ?? 1.13]);
  const zp = portrait ? z * 0.94 : z;   // portraits never scale above ~1.0
  const x = s.panX ? interpolate(t, [0, dur], [-s.panX, s.panX]) : 0;
  const grade = `brightness(${s.bright ?? 0.85}) saturate(.28) contrast(1.12) sepia(.16)`;
  const mediaStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: portrait ? "contain" : "cover",
    transform: `scale(${zp}) translateX(${portrait ? 0 : x}px)`,
    filter: grade,
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#03040A", overflow: "hidden", opacity: E(t, 0, 0.35) }}>
      {portrait ? (
        <>
          {/* soft dark bed behind the letterbox so the frame doesn't look empty */}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(40,34,26,.55), rgba(3,4,10,1) 85%)" }} />
          <Img src={staticFile(s.src!)} style={mediaStyle} />
        </>
      ) : s.kind === "video" ? (
        <OffthreadVideo
          src={staticFile(s.src!)}
          startFrom={Math.round((s.start ?? 0) * 25)}
          style={mediaStyle}
        />
      ) : (
        <Img src={staticFile(s.src!)} style={mediaStyle} />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,10,.55), rgba(3,4,10,0) 45%, rgba(3,4,10,.55))" }} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  const dur = s.to - s.from;
  const t = f / 60;
  if (s.kind === "card") return <Card s={s} t={t} dur={dur} />;
  if (s.kind === "black") return <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  return <Picture s={s} t={t} dur={dur} />;
};

/* ---------------------------------------------------------------------------
   Timeline — 175.18 s, 35 shots, mapped to the voice-over sentence starts.
   Text cards total ~58 s (33%), live video ~47 s (27%), archive stills ~45 s (26%),
   paintings ~11 s (6%), black ~14 s (8%).
--------------------------------------------------------------------------- */
const SHOTS: Shot[] = [
  // 0:00 hook — black card
  { from: 0, to: 3.0, kind: "card", size: 64, text: <>كتاب <span style={{ color: RED }}>48 قانون</span> للقوة</> },

  // 3.0 sentence 1 — Robert Greene, Hollywood
  { from: 3.0, to: 8.5, kind: "video", src: "clips/drone_forest.mp4", start: 0.5, bright: 0.8 },
  { from: 8.5, to: 12.119, kind: "image", src: "archive/ancient_map_world.jpg", bright: 0.72, panX: 10 },

  // 12.119 sentence 2 — the book itself
  { from: 12.119, to: 16.5, kind: "image", src: "archive/chess_board.jpg", bright: 0.75, panX: 12 },
  { from: 16.5, to: 19.452, kind: "image", src: "archive/astrolabe.jpg", bright: 0.7, zoomFrom: 1.02, zoomTo: 1.1 },

  // 19.452 sentence 3 — 48 laws exist
  { from: 19.452, to: 23.847, kind: "card", size: 96, text: <>ثمانية وأربعون <span style={{ color: RED }}>قانونًا</span></> },

  // 23.847 sentence 4 — three laws, three stories
  { from: 23.847, to: 29.264, kind: "card", size: 78, text: <>ثلاثة قوانين. ثلاثة قصص.<br />دفع أصحابها <span style={{ color: RED }}>الثمن</span>.</> },

  // 29.264 sentence 5 — they didn't see it coming
  { from: 29.264, to: 34.0, kind: "video", src: "clips/smoke.mp4", start: 0.4, bright: 0.7 },
  { from: 34.0, to: 38.625, kind: "black" },

  // 38.625 sentence 6 — LAW 1 title
  { from: 38.625, to: 42.382, kind: "card", size: 62, text: <>القانون الأول<br /><span style={{ fontSize: 78, color: WHITE }}>لا تتجاوز <span style={{ color: RED, borderBottom: `6px solid ${RED}`, paddingBottom: 6 }}>سيدك</span></span></> },

  // 42.382 sentence 7 — people fear the superior
  { from: 42.382, to: 47.179, kind: "video", src: "clips/crowd.mp4", start: 0.5, bright: 0.7 },

  // 47.179 sentence 8 — Fouquet 1661
  { from: 47.179, to: 52.0, kind: "image", src: "archive/fouquet.jpg", bright: 0.82, zoomFrom: 1.02, zoomTo: 1.12 },
  { from: 52.0, to: 57.321, kind: "image", src: "archive/louis14.jpg", bright: 0.8, panX: 8 },

  // 57.321 sentence 9 — the party
  { from: 57.321, to: 61.5, kind: "video", src: "clips/candle.mp4", start: 0.5, bright: 0.7 },
  { from: 61.5, to: 66.133, kind: "video", src: "clips/fireplace.mp4", start: 0.5, bright: 0.75 },

  // 66.133 sentence 10 — the king as guest, Fouquet the star
  { from: 66.133, to: 71.342, kind: "card", size: 60, text: <>الملك ضيف الشرف…<br />وفوكيه <span style={{ color: RED }}>النجم</span>.</> },

  // 71.342 sentence 11 — three weeks later, arrested
  { from: 71.342, to: 74.5, kind: "video", src: "clips/fire_close.mp4", start: 0.6, bright: 0.75 },
  { from: 74.5, to: 79.233, kind: "image", src: "archive/us_old_map_ny.jpg", bright: 0.78, zoomFrom: 1.03, zoomTo: 1.12 },

  // 79.233 sentence 13 — Voltaire
  { from: 79.233, to: 84.0, kind: "image", src: "archive/voltaire.jpg", bright: 0.85, zoomFrom: 1.02, zoomTo: 1.1 },
  { from: 84.0, to: 89.476, kind: "card", size: 66, text: <>بدأ على <span style={{ color: WHITE }}>قمة العالم</span>،<br />وانتهى في <span style={{ color: RED }}>القاع</span>.</> },

  // 89.476 sentence 14 — LAW 15 title
  { from: 89.476, to: 93.326, kind: "card", size: 62, text: <>القانون الخامس عشر<br /><span style={{ fontSize: 78 }}>اسحق عدوك <span style={{ color: RED, borderBottom: `6px solid ${RED}`, paddingBottom: 6 }}>تمامًا</span></span></> },

  // 93.326 sentence 15 — the enemy that survives returns
  { from: 93.326, to: 97.942, kind: "video", src: "clips/fire_berkeley_1923.mp4", start: 0.6, bright: 0.85 },

  // 97.942 sentence 16 — Carthage 146 BC
  { from: 97.942, to: 101.5, kind: "image", src: "archive/persepolis.jpg", bright: 0.75, panX: 12 },
  { from: 101.5, to: 104.601, kind: "card", size: 120, text: <>146 <span style={{ color: RED }}>ق.م</span></> },

  // 104.601 sentence 17 — Cato
  { from: 104.601, to: 109.763, kind: "image", src: "archive/eagle_emblem.jpg", bright: 0.8, zoomFrom: 1.03, zoomTo: 1.12 },

  // 109.763 sentence 18 — Scipio razes it
  { from: 109.763, to: 114.663, kind: "video", src: "clips/fire_flames.mp4", start: 0.5, bright: 0.75 },
  { from: 114.663, to: 119.968, kind: "video", src: "clips/ia_firemen_1930s.mp4", start: 0.6, bright: 0.9 },

  // 116.968 sentence 19 — Rome didn't wait
  { from: 119.968, to: 125.306, kind: "image", src: "archive/byzantine_castle.jpg", bright: 0.75, panX: -10 },

  // 125.306 sentence 20 — LAW 34 title
  { from: 125.306, to: 129.922, kind: "card", size: 62, text: <>القانون الرابع والثلاثون<br /><span style={{ fontSize: 78 }}>كن <span style={{ color: RED, borderBottom: `6px solid ${RED}`, paddingBottom: 6 }}>ملكًا</span> على طريقتك</span></> },

  // 129.922 sentence 21 — people respect those who act like kings
  { from: 129.922, to: 135.322, kind: "card", size: 62, text: <>الناس تحترم اللي<br />يعامل نفسه كـ<span style={{ color: RED }}>ملك</span>.</> },

  // 135.322 sentence 22 — Napoleon 1804
  { from: 135.322, to: 140.54, kind: "image", src: "archive/napoleon.jpg", bright: 0.82, zoomFrom: 1.02, zoomTo: 1.1 },
  { from: 140.54, to: 144.639, kind: "card", size: 120, text: <>1804</> },

  // 144.639 sentence 23 — he raised the crown himself
  { from: 144.639, to: 149.847, kind: "video", src: "clips/cathedral.mp4", start: 0.5, bright: 0.75 },

  // 149.847 sentence 24 — David's painting became an icon
  { from: 149.847, to: 155.264, kind: "image", src: "archive/crown_old.jpg", bright: 0.8, zoomFrom: 1.04, zoomTo: 1.14 },

  // 155.264 sentence 25 — three stories, three prices
  { from: 155.264, to: 158.095, kind: "card", size: 74, text: <>ثلاثة قصص.<br />ثلاثة <span style={{ color: RED }}>أثمان</span>.</> },

  // 158.095 sentence 26 — laws never changed
  { from: 158.095, to: 164.0, kind: "video", src: "clips/us_parade_1900.mp4", start: 0.6, bright: 0.9 },
  { from: 164.0, to: 168.5, kind: "image", src: "archive/us_crowd_1900.jpg", bright: 0.85, panX: -10 },

  // closing card + black
  { from: 168.5, to: 172.0, kind: "card", size: 70, text: <>اللي يعرفها <span style={{ color: WHITE }}>بيعيش</span>…<br />واللي يتجاهلها <span style={{ color: RED }}>بيدفع</span>.</> },
  { from: 172.0, to: TOTAL, kind: "black" },
];

export const Film180v4: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {SHOTS.map((s, i) => (
      <Sequence
        key={i}
        from={Math.round(s.from * 60)}
        durationInFrames={Math.max(1, Math.round((s.to - s.from) * 60))}
        name={`v4_${i}_${s.kind}`}
      >
        <ShotView s={s} />
      </Sequence>
    ))}
    <Audio src={staticFile("vo180.wav")} />
  </AbsoluteFill>
);

export const DURATION180V4 = Math.round(TOTAL * 60);
