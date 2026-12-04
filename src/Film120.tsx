import React from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile,
  useCurrentFrame, interpolate,
} from "remotion";
import "./fonts.css";
import vo from "./vo120.json";
import { F } from "./theme";
import { norm, font, dir as textDir, pick } from "./i18n";
import { T120 } from "./texts";

const TOTAL = (vo as any).total as number;
const RED = "#E01B1B";
const WHITE = "#FFFFFF";

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/* ---------------------------------------------------------------------------
   Film120 — "كيف تصبح شخص أقوى" · 121.5s
   Built to docs/ASSET-PROTOCOL.md v5.1:
     - every named thing gets its own image
     - no asset used more than twice
     - text cards CUT in (no opacity ramp)
     - portraits letterboxed, never cropped
--------------------------------------------------------------------------- */

type Kind = "video" | "image" | "card" | "black";

type Shot = {
  from: number; to: number; kind: Kind; src?: string; start?: number;
  text?: React.ReactNode | ((lang: string) => React.ReactNode); size?: number; bright?: number; panX?: number;
  zoomFrom?: number; zoomTo?: number; fadeIn?: number;
};

const PORTRAITS = new Set<string>([
  "power/blacksmith_forge.jpg",
  "paint/prison_piranesi.jpg",
  "paint/carthage_ruins_paint.jpg",
]);

const Card: React.FC<{ s: Shot; t: number; dur: number; lang: string }> = ({ s, t, dur, lang }) => (
  <AbsoluteFill style={{ backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
    <div style={{
      position: "absolute", left: 120, right: 120, top: "50%",
      transform: "translateY(-50%)", textAlign: "center", direction: textDir(lang),
      fontFamily: font(lang), fontWeight: 800, fontSize: s.size ?? 84, lineHeight: 1.35,
      color: WHITE, textShadow: "0 10px 50px rgba(0,0,0,.9)",
      // CUT in — no fade. Only the tail fades.
      opacity: 1 - E(t, Math.max(0.5, dur - 0.25), dur),
    }}>{typeof s.text === "function" ? (s.text as any)(lang) : s.text}</div>
  </AbsoluteFill>
);

const Picture: React.FC<{ s: Shot; t: number; dur: number }> = ({ s, t, dur }) => {
  const portrait = s.kind === "image" && PORTRAITS.has(s.src ?? "");
  const z = interpolate(t, [0, dur], [s.zoomFrom ?? 1.04, s.zoomTo ?? 1.10]);
  const zp = portrait ? Math.min(z, 1.02) : z;
  const x = s.panX ? interpolate(t, [0, dur], [-s.panX, s.panX]) : 0;
  const grade = `brightness(${s.bright ?? 0.85}) saturate(.30) contrast(1.12) sepia(.14)`;
  const style: React.CSSProperties = {
    width: "100%", height: "100%",
    objectFit: portrait ? "contain" : "cover",
    transform: `scale(${zp}) translateX(${portrait ? 0 : x}px)`,
    filter: grade,
  };
  return (
    <AbsoluteFill style={{
      backgroundColor: "#03040A", overflow: "hidden",
      opacity: s.fadeIn === 0 ? 1 : Math.max(0.25, E(t, 0, s.fadeIn ?? 0.35)),
    }}>
      {portrait && (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 58% 82% at 50% 50%, rgba(46,38,28,.60), rgba(3,4,10,1) 88%)" }} />
      )}
      {s.kind === "video" ? (
        <OffthreadVideo src={staticFile(s.src!)} startFrom={Math.round((s.start ?? 0) * 25)} style={style} />
      ) : (
        <Img src={staticFile(s.src!)} style={style} />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,10,.50), rgba(3,4,10,0) 45%, rgba(3,4,10,.50))" }} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ s: Shot; lang: string }> = ({ s, lang }) => {
  const f = useCurrentFrame();
  const dur = s.to - s.from;
  const t = f / 60;
  if (s.kind === "card") return <Card s={s} t={t} dur={dur} lang={lang} />;
  if (s.kind === "black") return <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  return <Picture s={s} t={t} dur={dur} />;
};

/* ---------------------------------------------------------------------------
   Sentence map (src/vo120.json):
   1 2.50  القوة مو صوت عالي          14 59.39 تحمل المسؤولية
   2 7.05  الناس تخلط القسوة بالقوة    15 63.94 مو ذل، هذا القوة الأخطر
   3 11.26 القسوة خوف، القوة أمان      16 68.87 اصمت وقت رد الفعل
   4 16.36 كل قوي انكسر                 17 73.42 الصمت ما يعطي وعود
   5 20.73 الفرق إنه وقف ثانية          18 77.71 اللي يتكلم كثير
   6 24.52 اوقف تشرح نفسك               19 83.28 الآلام لا تحكيها للكل
   7 27.92 كل تبرير يعطي حق الحكم       20 88.38 الناس تبحث عن تسلية
   8 32.49 القوي يقول رأيه مرة           21 92.98 القصة تعيدها تجعلك ضحية
   9 37.32 اتقن شيء واحد خارق             22 97.36 ابنِ جسمك
   10 41.11 مو عشرة أشياء متوسطة         23 100.97 الجسم يتحمل، العقل يتحمل
   11 45.91 شوكونين — سنين على الحرفة    24 105.15 اختر معاركك
   12 50.67 في عالم سريع الإتقان سلطة     25 110.59 ثلاث جمل: اصمت اتقن تحمل
   13 55.01 تحمل المسؤولية أولاً          26 115.27 القوة تُبنى في الأيام الخفية
--------------------------------------------------------------------------- */
const shots = (lang: string): Shot[] => [
  { from: 0, to: 2.5, kind: "card", size: 58, text: (lang: string) => <>{pick(T120.title, lang)}</> },

  // s1 — strength is silence, not volume
  { from: 2.5, to: 7.05, kind: "image", src: "power/blacksmith_forge.jpg", bright: 0.82, panX: 8 },

  // s2 — people confuse cruelty with strength
  { from: 7.05, to: 11.262, kind: "video", src: "clips/smoke.mp4", start: 0.4, bright: 0.7 },

  // s3 — cruelty is fear, strength is calm
  { from: 11.262, to: 16.358, kind: "video", src: "clips/meditation.mp4", start: 0.4, bright: 0.8 },

  // s4 — every strong person broke once
  { from: 16.358, to: 20.733, kind: "video", src: "clips/man_alone.mp4", start: 0.4, bright: 0.78 },

  // s5 — the difference is he stood up again
  { from: 20.733, to: 24.516, kind: "video", src: "clips/athlete_track.mp4", start: 0.6, bright: 0.8 },

  // s6 — stop explaining yourself
  { from: 24.516, to: 27.916, kind: "card", size: 62, text: (lang: string) => <>{pick(T120.law1_title, lang)}<br /><span style={{ fontSize: 74 }}>{pick(T120.law1_body, lang)}</span></> },

  // s7 — every justification hands them the right to judge
  { from: 27.916, to: 32.485, kind: "image", src: "power/chess_closeup.jpg", bright: 0.84, zoomFrom: 1.02, zoomTo: 1.09 },

  // s8 — say it once and leave the door open
  { from: 32.485, to: 37.324, kind: "video", src: "clips/stone_wall.mp4", start: 0.4, bright: 0.78 },

  // s9 — master one thing completely
  { from: 37.324, to: 41.108, kind: "card", size: 62, text: (lang: string) => <>{pick(T120.law2_title, lang)}<br /><span style={{ fontSize: 74 }}>{pick(T120.law2_body, lang)}</span></> },

  // s10 — not ten average things
  { from: 41.108, to: 45.913, kind: "video", src: "clips/craft_hands.mp4", start: 0.4, bright: 0.82 },

  // s11 — the Japanese call it shokunin: years on one craft
  { from: 45.913, to: 50.671, kind: "image", src: "power/blacksmith_forge.jpg", bright: 0.86, zoomFrom: 1.04, zoomTo: 1.12 },

  // s12 — in a fast world, mastery is the only power
  { from: 50.671, to: 55.012, kind: "video", src: "clips/weightlifting.mp4", start: 0.4, bright: 0.8 },

  // s13 — take responsibility before it is asked
  { from: 55.012, to: 59.387, kind: "card", size: 62, text: (lang: string) => <>{pick(T120.law3_title, lang)}<br /><span style={{ fontSize: 72 }}>{pick(T120.law3_body, lang)}</span></> },

  // s14 — when things collapse, the strong one says: I am the reason
  { from: 59.387, to: 63.937, kind: "image", src: "paint/prison_piranesi.jpg", bright: 0.68, panX: -8 },

  // s15 — that is not humiliation, it is the dangerous kind of power
  { from: 63.937, to: 68.869, kind: "video", src: "clips/statue.mp4", start: 0.4, bright: 0.8 },

  // s16 — be silent when people want a reaction
  { from: 68.869, to: 73.419, kind: "card", size: 62, text: (lang: string) => <>{pick(T120.law4_title, lang)}<br /><span style={{ fontSize: 74 }}>{pick(T120.law4_body, lang)}</span></> },

  // s17 — silence makes no promises
  { from: 73.419, to: 77.713, kind: "video", src: "clips/candle.mp4", start: 0.4, bright: 0.72 },

  // s18 — the one who talks too much fights in the open
  { from: 77.713, to: 83.284, kind: "video", src: "clips/window_light.mp4", start: 0.4, bright: 0.82 },

  // s19 — do not tell everyone your pain
  { from: 83.284, to: 88.379, kind: "card", size: 62, text: (lang: string) => <>{pick(T120.law5_title, lang)}<br /><span style={{ fontSize: 72 }}>{pick(T120.law5_body, lang)}</span></> },

  // s20 — people are not feeling your pain, they want distraction
  { from: 88.379, to: 92.975, kind: "video", src: "clips/drone_city.mp4", start: 0.4, bright: 0.75 },

  // s21 — the story you retell makes you a victim
  { from: 92.975, to: 97.356, kind: "image", src: "paint/carthage_ruins_paint.jpg", bright: 0.70, zoomFrom: 1.04, zoomTo: 1.11 },

  // s22 — build your body, not for looks
  { from: 97.356, to: 100.965, kind: "video", src: "clips/weightlifting.mp4", start: 2.0, bright: 0.82 },

  // s23 — a body that endures trains a mind that endures insult
  { from: 100.965, to: 105.15, kind: "video", src: "clips/athlete_track.mp4", start: 3.0, bright: 0.82 },

  // s24 — choose your battles
  { from: 105.15, to: 110.593, kind: "image", src: "power/chess_closeup.jpg", bright: 0.85, panX: -10 },

  // s25 — three words: be silent, master, endure
  { from: 110.593, to: 115.27, kind: "card", size: 70, text: (lang: string) => <>{pick(T120.closing, lang)}</> },

  // s26 — strength is built on the days no one saw you
  { from: 115.27, to: 119.0, kind: "video", src: "clips/drone_mountain.mp4", start: 0.4, bright: 0.78 },
  { from: 119.0, to: TOTAL, kind: "black" },
];

export const Film120: React.FC<{ lang?: string }> = ({ lang = "ar" }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {shots(lang).map((s, i) => (
      <Sequence key={i} from={Math.round(s.from * 60)}
        durationInFrames={Math.max(1, Math.round((s.to - s.from) * 60))}
        name={`f120_${i}_${s.kind}`}>
        <ShotView s={s} lang={lang} />
      </Sequence>
    ))}
    <Audio src={staticFile("vo120.wav")} />
  </AbsoluteFill>
);

export const DURATION120 = Math.round(TOTAL * 60);
