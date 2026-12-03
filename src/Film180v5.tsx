import React from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile,
  useCurrentFrame, interpolate,
} from "remotion";
import "./fonts.css";
import vo from "./vo180.json";
import { F } from "./theme";

const TOTAL = (vo as any).total as number;
const RED = "#E01B1B";
const WHITE = "#FFFFFF";

const E = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/* ---------------------------------------------------------------------------
   Film180v5 — every image is chosen for the words spoken at that second.
   Frame rules (MATCH-RULES.md):
     - portrait stills are shown whole (contain), never cropped
     - wide stills / video fill the frame
     - one sentence usually holds 2-3 different pictures
--------------------------------------------------------------------------- */

type Kind = "video" | "image" | "card" | "black";

type Shot = {
  from: number; to: number; kind: Kind; src?: string; start?: number;
  text?: React.ReactNode; size?: number; bright?: number; panX?: number;
  zoomFrom?: number; zoomTo?: number;
  /** Picture fade-in in seconds. 0 = hard cut. Default 0.35. */
  fadeIn?: number;
};

/* Every portrait here is displayed with objectFit:contain (never cropped). */
const PORTRAITS = new Set([
  "archive/fouquet.jpg", "archive/louis14.jpg", "archive/napoleon.jpg",
  "archive/voltaire.jpg", "archive/china_emperor_kangxi.jpg",
  "archive/china_emperor_qianlong.jpg", "archive/eagle_emblem.jpg",
  "archive/us_barnum_poster.jpg", "archive/us_crowd_1900.jpg",
  "power/fouquet.jpg", "power/louis14.jpg", "power/napoleon_portrait.jpg",
  "power/crown.jpg", "power/vaux_interior.jpg", "power/vaux_salon.jpg",
  "power/versailles_hall.jpg",
  "paint/pope.jpg", "paint/voltaire.jpg", "paint/prison_piranesi.jpg",
  "paint/vaux_engraving.jpg", "paint/bookworm.jpg", "paint/study.jpg",
  "library/machiavelli.jpg", "library/cato_rot.jpg", "library/court.jpg",
  "paint/arrest.jpg", "paint/carthage_ruins_paint.jpg",
  "power/fireworks_modern.jpg",
]);

const Card: React.FC<{ s: Shot; t: number; dur: number }> = ({ s, t, dur }) => (
  <AbsoluteFill style={{ backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
    <div style={{
      position: "absolute", left: 120, right: 120, top: "50%",
      transform: "translateY(-50%)", textAlign: "center", direction: "rtl",
      fontFamily: F.ar, fontWeight: 800, fontSize: s.size ?? 84, lineHeight: 1.35,
      color: WHITE, textShadow: "0 10px 50px rgba(0,0,0,.9)",
      // Text cards CUT in — no fade. A fade makes the words arrive late and
      // reads as a stutter to the viewer. Only the final 0.25s fades out.
      opacity: 1 - E(t, Math.max(0.5, dur - 0.25), dur),
    }}>{s.text}</div>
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
    <AbsoluteFill style={{ backgroundColor: "#03040A", overflow: "hidden", opacity: s.fadeIn === 0 ? 1 : Math.max(0.25, E(t, 0, s.fadeIn ?? 0.35)) }}>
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

const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  const dur = s.to - s.from;
  const t = f / 60;
  if (s.kind === "card") return <Card s={s} t={t} dur={dur} />;
  if (s.kind === "black") return <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  return <Picture s={s} t={t} dur={dur} />;
};

/* ---------------------------------------------------------------------------
   TIMELINE — mapped sentence by sentence against C:\film\heygen_power180.py
   s1 3.0   Greene reads history
   s2 12.119 Rome → Napoleon → today
   s3 19.452 48 laws
   s4 23.847 three laws / three stories / they paid the price
   s5 29.264 they didn't see it coming
   s6 38.625 LAW 1 card
   s7 42.382 people fear the superior
   s8 47.179 Fouquet 1661 — his palace, grander than the king's
   s9 57.321 the feast: 7 courses, music, gardens, fireworks
   s10 66.133 the king was the guest, Fouquet the star
   s11 71.342 three weeks later, arrested
   s12 76.584 20 years solitary
   s13 79.233 Voltaire quote
   s14 89.476 LAW 15 card
   s15 93.326 the enemy that survives
   s16 97.942 Carthage 146 BC
   s17 104.601 Cato
   s18 109.763 Scipio razes it
   s19 116.968 Rome didn't wait
   s20 125.306 LAW 34 card
   s21 129.922 people respect the king-like
   s22 137.94 Napoleon 1804 / Notre-Dame / Pius VII
   s23 144.639 he raised the crown himself
   s24 149.847 David's painting
   s25 155.264 three stories, three prices
   s26 158.095 laws never changed
--------------------------------------------------------------------------- */
const SHOTS: Shot[] = [
  { from: 0, to: 3.0, kind: "card", size: 60, text: <>كتاب <span style={{ color: RED }}>48 قانونًا</span> للقوة</> },

  // s1 — 1998, Greene in Hollywood, reading history
  { from: 3.0, to: 8.0, kind: "image", src: "archive/us_old_map_ny.jpg", bright: 0.72, panX: 10 },      // map = history
  { from: 8.0, to: 12.119, kind: "video", src: "clips/writing.mp4", start: 0.4, bright: 0.8 },          // screenwriter writing

  // s2 — same patterns: Rome → Napoleon → today
  { from: 12.119, to: 14.6, kind: "image", src: "power/rome_forum_east.jpg", bright: 0.8, panX: 8 },  // Rome: the Forum looking east
  { from: 14.6, to: 16.6, kind: "image", src: "power/napoleon_portrait.jpg", bright: 0.82 },            // Napoleon
  { from: 16.6, to: 19.452, kind: "video", src: "clips/window_light.mp4", start: 0.4, bright: 0.85 },  // today

  // s3 — 48 laws
  { from: 19.452, to: 23.847, kind: "card", size: 92, text: <>ثمانية وأربعون <span style={{ color: RED }}>قانونًا</span></> },

  // s4 — three laws, three stories, they paid the price
  { from: 23.847, to: 29.264, kind: "card", size: 76, text: <>ثلاثة قوانين. ثلاث قصص.<br />دفع أصحابها <span style={{ color: RED }}>الثمن</span>.</> },

  // s5 — because they did not see it coming
  { from: 29.264, to: 34.0, kind: "video", src: "clips/smoke.mp4", start: 0.3, bright: 0.75 },          // smoke = threat unseen
  { from: 34.0, to: 38.625, kind: "video", src: "clips/fire_berkeley_1923.mp4", start: 0.5, bright: 0.9 },

  // s6 — LAW 1
  { from: 38.625, to: 42.382, kind: "card", size: 60, text: <>القانون الأول<br /><span style={{ fontSize: 76 }}>لا تتجاوز <span style={{ color: RED, borderBottom: `6px solid ${RED}`, paddingBottom: 6 }}>سيدك</span></span></> },

  // s7 — people fear the one above them
  { from: 42.382, to: 47.179, kind: "image", src: "library/court.jpg", bright: 0.75, panX: 6 },         // court / hierarchy

  // s8 — 1661 · Fouquet · his palace grander than the king's
  { from: 47.179, to: 50.0, kind: "card", size: 118, text: <>1661</> },                                  // the date
  { from: 50.0, to: 53.0, kind: "image", src: "power/fouquet.jpg", bright: 0.86 },                       // Fouquet HIMSELF
  { from: 53.0, to: 55.0, kind: "image", src: "power/vaux.jpg", bright: 0.72, panX: 10 },         // HIS palace (not the king's)
  { from: 55.0, to: 57.321, kind: "video", src: "clips/cathedral.mp4", start: 0.4, bright: 0.8 },        // palace exterior moving

  // s9 — the feast: seven courses, music written for the king, gardens, fireworks
  { from: 57.321, to: 61.3, kind: "image", src: "library/feast.jpg", bright: 0.80, zoomFrom: 1.0, zoomTo: 1.08 },   // FOOD — the table
  { from: 61.3, to: 63.3, kind: "image", src: "paint/orchestra.jpg", bright: 0.80 },                      // music
  { from: 63.3, to: 64.8, kind: "image", src: "power/vaux_gardens.jpg", bright: 0.66, panX: -10 },        // gardens
  { from: 64.8, to: 66.133, kind: "image", src: "power/fireworks_modern.jpg", bright: 0.92, zoomFrom: 1.02, zoomTo: 1.10 },  // REAL fireworks engraving, Versailles 1770

  // s10 — the king was the guest, Fouquet the star
  { from: 66.133, to: 69.4, kind: "image", src: "power/hall_mirrors.jpg", bright: 0.82, panX: 14 },       // the banquet hall
  { from: 69.4, to: 71.342, kind: "video", src: "clips/candle.mp4", start: 0.4, bright: 0.7 },            // candlelight in the hall

  // s11 — three weeks later: arrested
  { from: 71.342, to: 74.0, kind: "image", src: "paint/arrest.jpg", bright: 0.8 },                        // ARREST painting
  { from: 74.0, to: 76.584, kind: "image", src: "power/louis14.jpg", bright: 0.8 },                       // the king who ordered it

  // s12 — twenty years solitary
  { from: 76.584, to: 79.233, kind: "image", src: "paint/prison_piranesi.jpg", bright: 0.62, zoomFrom: 1.02, zoomTo: 1.10 },

  // s13 — Voltaire
  { from: 79.233, to: 84.0, kind: "image", src: "paint/voltaire.jpg", bright: 0.85 },
  { from: 84.0, to: 89.476, kind: "card", size: 64, text: <>بدأ على <span style={{ color: WHITE }}>قمة العالم</span>،<br />وانتهى في <span style={{ color: RED }}>القاع</span>.</> },

  // s14 — LAW 15
  { from: 89.476, to: 93.326, kind: "card", size: 60, text: <>القانون الخامس عشر<br /><span style={{ fontSize: 76 }}>اسحق عدوك <span style={{ color: RED, borderBottom: `6px solid ${RED}`, paddingBottom: 6 }}>تمامًا</span></span></> },

  // s15 — the enemy that survives returns
  { from: 93.326, to: 97.942, kind: "image", src: "library/army.jpg", bright: 0.78, panX: 8 },            // army returning

  // s16 — Carthage 146 BC, the city that threatened Rome a hundred years
  { from: 97.942, to: 100.6, kind: "card", size: 108, text: (
    <span style={{ display: "inline-flex", direction: "ltr", gap: 26, alignItems: "baseline" }}>
      <span style={{ unicodeBidi: "isolate" }}>146</span>
      <span style={{ direction: "rtl", unicodeBidi: "isolate", color: RED }}>ق.م</span>
    </span>
  ) },
  { from: 100.6, to: 102.8, kind: "image", src: "power/carthage_byrsa.jpg", bright: 0.76 },              // Carthage itself
  { from: 102.8, to: 104.601, kind: "image", src: "library/carthage_map.jpg", bright: 0.75 },             // the map

  // s17 — Cato: "Carthage must be destroyed"
  { from: 104.601, to: 109.763, kind: "image", src: "library/cato_rot.jpg", bright: 0.78, zoomFrom: 1.02, zoomTo: 1.10 },   // CATO himself

  // s18 — Scipio razes it: no temple, no market, no name
  { from: 109.763, to: 111.8, kind: "image", src: "power/scipio.jpg", bright: 0.76 },                     // Scipio
  { from: 111.8, to: 114.6, kind: "video", src: "clips/fire_lumber.mp4", start: 0.3, bright: 0.9 },       // burning
  { from: 114.6, to: 117.0, kind: "image", src: "paint/carthage_ruins_paint.jpg", bright: 0.8 },                    // desolation

  // s19 — Rome did not wait
  { from: 117.0, to: 119.5, kind: "image", src: "power/rome_colosseum.jpg", bright: 0.82, panX: -8 },   // Rome standing: the Colosseum
  { from: 119.5, to: 125.306, kind: "image", src: "power/carthage.jpg", bright: 0.62, zoomFrom: 1.04, zoomTo: 1.12 },  // ruins today

  // s20 — LAW 34
  { from: 125.306, to: 129.922, kind: "card", size: 60, text: <>القانون الرابع والثلاثون<br /><span style={{ fontSize: 76 }}>كن <span style={{ color: RED, borderBottom: `6px solid ${RED}`, paddingBottom: 6 }}>ملكًا</span> على طريقتك</span></> },

  // s21 — people respect whoever treats himself like a king: posture, voice, manner
  { from: 129.922, to: 133.0, kind: "image", src: "power/hall_mirrors.jpg", bright: 0.78, zoomFrom: 1.02, zoomTo: 1.08 },  // a room built for presence
  { from: 133.0, to: 137.94, kind: "video", src: "clips/statue.mp4", start: 0.4, bright: 0.8 },          // statue = self-presentation

  // s22 — 1804, Napoleon at Notre-Dame, Pius VII present
  { from: 137.94, to: 140.4, kind: "card", size: 112, text: <>1804</> },
  { from: 140.4, to: 142.4, kind: "image", src: "paint/notredame_in.jpg", bright: 0.78 },                 // NOTRE-DAME
  { from: 142.4, to: 144.639, kind: "image", src: "paint/pope.jpg", bright: 0.86 },                       // PIUS VII

  // s23 — he raised the crown himself
  { from: 144.639, to: 147.2, kind: "image", src: "power/napoleon_portrait.jpg", bright: 0.8, zoomFrom: 1.06, zoomTo: 1.16 },
  { from: 147.2, to: 149.847, kind: "image", src: "power/crown.jpg", bright: 0.86 },                      // THE CROWN

  // s24 — David's painting became the icon
  { from: 149.847, to: 155.264, kind: "image", src: "power/napoleon.jpg", bright: 0.78, zoomFrom: 1.02, zoomTo: 1.10 },  // coronation painting

  // s25 — three stories, three prices
  { from: 155.264, to: 158.095, kind: "card", size: 72, text: <>ثلاث قصص.<br />ثلاثة <span style={{ color: RED }}>أثمان</span>.</> },

  // s26 — the laws never changed
  { from: 158.095, to: 162.0, kind: "image", src: "power/rome_saturn.jpg", bright: 0.78, panX: 10 },
  { from: 162.0, to: 166.0, kind: "video", src: "clips/drone_city.mp4", start: 0.3, bright: 0.8 },
  { from: 166.0, to: 168.5, kind: "image", src: "paint/forum_ruins_crop.jpg", bright: 0.80, zoomFrom: 1.04, zoomTo: 1.12 },  // the Forum again, closing the loop

  { from: 168.5, to: 172.0, kind: "card", size: 68, text: <>اللي يعرفها <span style={{ color: WHITE }}>بيعيش</span>…<br />واللي يتجاهلها <span style={{ color: RED }}>بيدفع</span>.</> },
  { from: 172.0, to: TOTAL, kind: "black" },
];

export const Film180v5: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={Math.round(s.from * 60)}
        durationInFrames={Math.max(1, Math.round((s.to - s.from) * 60))}
        name={`v5_${i}_${s.kind}`}>
        <ShotView s={s} />
      </Sequence>
    ))}
    <Audio src={staticFile("vo180.wav")} />
  </AbsoluteFill>
);

export const DURATION180V5 = Math.round(TOTAL * 60);
