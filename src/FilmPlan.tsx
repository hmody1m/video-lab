import React from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile,
  useCurrentFrame, useVideoConfig, interpolate, Easing,
  CalculateMetadataFunction,
} from "remotion";
import "./fonts.css";
import { font, dir as textDir } from "./i18n";

/* ===========================================================================
   FilmPlan — the generic renderer.

   It renders NO film of its own. It renders any `plan.json` produced by
   studio/PROMPTS/04-visuals.md. One renderer, infinite films.

   The visual grammar below is the contract. Every beat type is one rule the
   narrator's words must obey. See studio/WORKSPACE.md §القواعد البصرية.
=========================================================================== */

/* ---- palette -------------------------------------------------------------
   Measured from the reference: text is TWO colours only — white and a red
   that measures #E01B1B on the frames. Gold is ours, used only for a hairline
   rule and the date accent; it never colours body text.
------------------------------------------------------------------------- */
const RED = "#E01B1B";
const GOLD = "#E8A33F";
const WHITE = "#FFFFFF";
const DIM = "rgba(255,255,255,.66)";
const MUTED = "rgba(255,255,255,.44)";
const PAD = 92;

/* The reference's uniform grade, measured: saturation median 14.7%, luma
   median ~35, no colour cast. Every still and every clip gets this. */
const GRADE = "saturate(.25) contrast(1.12) brightness(.85) sepia(.18)";

/* ---- types -------------------------------------------------------------- */
export type BeatType =
  | "person"        // A — a named human on his own
  | "person_corner" // C — a secondary / example person in the corner
  | "date_place"    // B — a date at a place
  | "date_event"    // B — a date of an event
  | "object"        // E — a tool / non-human thing
  | "action"        // D — a person AND what he did
  | "source"        // F — a quoted source, screenshot + selection
  | "still"         // an uncaptioned picture: mood, place, texture
  | "card"          // a pure text card on black  ── 35% of the reference
  | "word"          // one huge word on black, 2–4s, at a silence point
  | "countdown"     // 3‑2‑1 bars, the reference's tension device
  | "waveform"      // the channel signature: audio wave + small portrait
  | "video"         // real footage
  | "black";        // breathing gap

export type Highlight = { x: number; y: number; w: number; h: number };

export type Beat = {
  from: number;
  to: number;
  type: BeatType;

  /** Asset path inside public/ — image, or clip for type==="video". */
  asset?: string;
  /** Where to start inside a video, in seconds. */
  startFrom?: number;

  /** type person / object / action — the name plate. */
  name?: string;
  role?: string;
  dates?: string;
  /** Which corner the name plate sits in. Default "bl". */
  namePos?: "bl" | "br";

  /** type person_corner — the small inset person. */
  corner?: { asset: string; name?: string; role?: string; dates?: string };

  /** type date_place / date_event. */
  value?: string;
  place?: string;
  city?: string;
  label?: string;

  /** type action / card / source — text with *gold* markers. */
  text?: string;
  /** type source */
  url?: string;
  highlight?: Highlight;

  /** type word — the single huge word, 150–200px in the reference. */
  word?: string;
  /** type word / card — which colour the word takes. Default "white". */
  tone?: "white" | "red";
  /** type countdown — what the last step reveals. */
  reveal?: string;
  /** type waveform — the small round portrait at the bar's centre. */
  portrait?: string;
  /** type waveform — optional caption under the bar. */
  caption?: string;

  /** framing */
  bright?: number;
  /** Gamma lift for dark sources. >1 raises shadow detail. Default 1 (off). */
  lift?: number;
  panX?: number;
  zoomFrom?: number;
  zoomTo?: number;
  fadeIn?: number;
  size?: number;
};

export type Plan = {
  meta: {
    title?: string;
    lang?: string;
    fps?: number;
    total?: number;
    niche?: string;
  };
  /** Dry narration. Fallback when `audio` is absent. */
  voice?: string;
  /** Finished bed: narration + music + SFX, normalised to −17 LUFS. */
  audio?: string;
  beats: Beat[];
};

/* ---- helpers ------------------------------------------------------------ */
const ease = Easing.inOut(Easing.quad);

/** 0→1 over [a,b], clamped, eased. */
const ramp = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease,
  });

/** Split "a *keyword* b" into spans.
 *
 *  `*word*`  → the reference's signature: red, with a red underline.
 *              This is the single most repeated device in the whole reference
 *              and it was missing from every earlier version of ours.
 *  `**word**` → gold, unadorned, for a date or a name we want to lift.
 */
const Marked: React.FC<{
  s?: string;
  style?: React.CSSProperties;
  keyword?: React.CSSProperties;
}> = ({ s, style, keyword }) => {
  if (!s) return null;
  const parts = s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return (
    <span style={style}>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**")) {
          return <span key={i} style={{ color: GOLD }}>{p.slice(2, -2)}</span>;
        }
        if (p.startsWith("*") && p.endsWith("*")) {
          return (
            <span key={i} style={{
              color: RED,
              // the underline is a border, not text-decoration: it must not
              // collide with the descenders of Arabic glyphs
              borderBottom: `0.075em solid ${RED}`,
              paddingBottom: "0.04em",
              ...keyword,
            }}>{p.slice(1, -1)}</span>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </span>
  );
};

/* ---- the media frame ----------------------------------------------------
   One treatment for every picture: rounded, feathered edge, dark surround,
   gentle zoom. Portraits and objects keep their whole body (contain).
   Footage fills (cover).
------------------------------------------------------------------------- */
const MediaFrame: React.FC<{
  b: Beat; t: number; dur: number; fit: "contain" | "cover"; radius?: number;
}> = ({ b, t, dur, fit, radius = 26 }) => {
  const z = interpolate(t, [0, Math.max(dur, 0.1)],
    [b.zoomFrom ?? 1.0, b.zoomTo ?? 1.045]);
  const x = b.panX ? interpolate(t, [0, dur], [-b.panX, b.panX]) : 0;
  // A dark source under the reference grade goes to literal black. Lift the
  // shadows before grading: a Piranesi prison at bright .65 measured a mean
  // luma of 2.6 on the rendered frame — effectively a black screen.
  const lift = b.lift ?? 1.0;
  const grade = lift === 1.0
    ? `brightness(${b.bright ?? 0.88}) saturate(.42) contrast(1.08) sepia(.10)`
    : `brightness(${b.bright ?? 0.88}) saturate(.42) contrast(1.02) sepia(.10) `
      + `gamma(${lift})`;

  const style: React.CSSProperties = {
    width: "100%", height: "100%",
    objectFit: fit,
    transform: `scale(${z}) translateX(${x}px)`,
    filter: grade,
  };

  // "حواف ناعمة" — rounded corners, plus a faint feather so the edge is not
  // razor sharp against the black.
  const frame: React.CSSProperties = {
    position: "absolute", inset: 0,
    borderRadius: radius,
    overflow: "hidden",
    WebkitMaskImage:
      "radial-gradient(ellipse 96% 96% at 50% 50%, #000 88%, rgba(0,0,0,.55) 97%, transparent 100%)",
    maskImage:
      "radial-gradient(ellipse 96% 96% at 50% 50%, #000 88%, rgba(0,0,0,.55) 97%, transparent 100%)",
  };

  return (
    <div style={frame}>
      {b.type === "video" ? (
        <OffthreadVideo
          src={staticFile(b.asset!)}
          startFrom={Math.round((b.startFrom ?? 0) * 25)}
          style={style}
        />
      ) : (
        <Img src={staticFile(b.asset!)} style={style} />
      )}
    </div>
  );
};

/* ---- A / E — centre subject with a name plate --------------------------- */
const PersonBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => {
  const dir = textDir(lang);
  const left = b.namePos !== "br";
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{
        // the picture sits inside a margin, so the black frame reads as a frame
        inset: "34px 190px",
        opacity: Math.max(0.30, ramp(t, 0, b.fadeIn ?? 0.85)),
      }}>
        <MediaFrame b={b} t={t} dur={dur} fit="contain" />
      </AbsoluteFill>

      {/* soft vignette so the picture melts into the black */}
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse 62% 72% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)",
        pointerEvents: "none",
      }} />

      {(b.name || b.role) && (
        <div style={{
          position: "absolute", bottom: PAD + 4,
          left: left ? PAD : undefined, right: left ? undefined : PAD,
          maxWidth: 760,
          direction: dir,
          opacity: ramp(t, 0.25, 1.25),
          transform: `translateY(${(1 - ramp(t, 0.25, 1.25)) * 10}px)`,
        }}>
          {/* hairline rule above the plate — the reference's signature */}
          <div style={{
            height: 1, background: "rgba(255,255,255,.18)",
            marginBottom: 22, width: 340,
            marginLeft: left ? 0 : "auto",
          }} />
          {b.role && (
            <div style={{
              fontFamily: font(lang), fontSize: 26, fontWeight: 600,
              color: DIM, marginBottom: 14, letterSpacing: .2,
              textShadow: "0 3px 26px rgba(0,0,0,.95)",
            }}>{b.role}</div>
          )}
          <div style={{
            display: "flex", alignItems: "center", gap: 18,
            flexDirection: left ? "row" : "row-reverse",
          }}>
            <span style={{ width: 5, height: 56, background: GOLD, borderRadius: 2, flexShrink: 0 }} />
            <div style={{
              fontFamily: font(lang), fontSize: 54, fontWeight: 700,
              color: WHITE, lineHeight: 1.12, letterSpacing: -0.8,
              textShadow: "0 6px 34px rgba(0,0,0,.95)",
            }}>{b.name}</div>
          </div>
          {b.dates && (
            <div style={{
              fontFamily: "'Space Grotesk', sans-serif", fontSize: 23, fontWeight: 500,
              color: MUTED, marginTop: 12, letterSpacing: 1.4,
              direction: "ltr", unicodeBidi: "isolate",
              textAlign: left ? "left" : "right",
              textShadow: "0 3px 26px rgba(0,0,0,.95)",
            }}>{b.dates}</div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---- B — date in the top-right corner -----------------------------------
   The numeral is ALWAYS isolated and LTR: inside a right-to-left paragraph the
   bidi algorithm reorders a bare digit run and "1809" comes out wrong.
------------------------------------------------------------------------- */
const Numeral: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{
    display: "inline-block",
    direction: "ltr",
    unicodeBidi: "isolate",
    ...style,
  }}>{children}</span>
);

const DateBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <AbsoluteFill style={{ inset: "34px 190px" }}>
      <MediaFrame b={b} t={t} dur={dur} fit="cover" radius={26} />
    </AbsoluteFill>
    <AbsoluteFill style={{
      background: "linear-gradient(250deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,.24) 34%, rgba(0,0,0,0) 60%)",
      pointerEvents: "none",
    }} />
    <div style={{
      position: "absolute", top: PAD, right: PAD,
      textAlign: "right", direction: textDir(lang),
      opacity: ramp(t, 0.15, 1.05),
      transform: `translateY(${(1 - ramp(t, 0.15, 1.05)) * -12}px)`,
    }}>
      <div style={{
        fontFamily: "'Space Grotesk', sans-serif", fontSize: 108, fontWeight: 500,
        color: WHITE, lineHeight: 1, letterSpacing: -1.5,
        textShadow: "0 6px 40px rgba(0,0,0,.7)",
      }}>
        <Numeral>{b.value}</Numeral>
      </div>
      <div style={{
        height: 3, width: 118, background: GOLD, borderRadius: 2,
        marginTop: 22, marginBottom: 20, marginLeft: "auto",
      }} />
      {(b.place || b.label) && (
        <div style={{
          fontFamily: font(lang), fontSize: 33, fontWeight: 600, color: "rgba(255,255,255,.92)",
          textShadow: "0 3px 20px rgba(0,0,0,.85)",
        }}>
          {b.place}{b.place && b.city ? " · " : ""}{b.city}
          {b.label}
        </div>
      )}
    </div>
  </AbsoluteFill>
);

/* ---- C — main picture + a secondary person bottom-right ----------------- */
const CornerBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => {
  const c = b.corner!;
  const inc = ramp(t, 0.55, 1.5);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ inset: "34px 190px", opacity: Math.max(0.30, ramp(t, 0, b.fadeIn ?? 0.7)) }}>
        <MediaFrame b={b} t={t} dur={dur} fit="contain" />
      </AbsoluteFill>

      {/* The plate gets its own dark scrim: a name laid straight onto a bright
          photograph is unreadable. This was a real defect in the first render. */}
      <div style={{
        position: "absolute", right: PAD, bottom: PAD,
        width: 320,
        padding: 12,
        borderRadius: 22,
        background: "linear-gradient(180deg, rgba(6,6,8,.60), rgba(6,6,8,.92))",
        boxShadow: "0 24px 70px rgba(0,0,0,.75)",
        opacity: inc,
        transform: `translateY(${(1 - inc) * 16}px) scale(${0.97 + inc * 0.03})`,
        direction: textDir(lang),
      }}>
        {/* height:auto — the inset keeps its own aspect ratio. A portrait is
            never cropped here; the rule applies to insets too. */}
        <div style={{
          borderRadius: 14, overflow: "hidden", backgroundColor: "#0A0A0A",
          maxHeight: 400,
        }}>
          <Img src={staticFile(c.asset)} style={{
            width: "100%", height: "auto", display: "block",
            filter: "brightness(.94) saturate(.5) contrast(1.05)",
          }} />
        </div>
        <div style={{ padding: "14px 6px 6px", textAlign: "right" }}>
          {c.role && (
            <div style={{ fontFamily: font(lang), fontSize: 20, color: MUTED, marginBottom: 6 }}>{c.role}</div>
          )}
          <div style={{
            fontFamily: font(lang), fontSize: 31, fontWeight: 700, color: WHITE,
            lineHeight: 1.2, wordBreak: "break-word",
          }}>{c.name}</div>
          {c.dates && (
            <div style={{
              fontFamily: "'Space Grotesk', sans-serif", fontSize: 17, color: MUTED,
              marginTop: 7, letterSpacing: 1.2, direction: "ltr", textAlign: "right",
              unicodeBidi: "isolate",
            }}>{c.dates}</div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---- D — a person AND the thing he did ---------------------------------- */
const ActionBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => {
  const inc = ramp(t, 0.75, 1.7);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ inset: "34px 190px", opacity: Math.max(0.30, ramp(t, 0, b.fadeIn ?? 0.7)) }}>
        <MediaFrame b={b} t={t} dur={dur} fit="contain" />
      </AbsoluteFill>
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(0,0,0,.55), rgba(0,0,0,.82) 100%)",
      }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{
          fontFamily: font(lang), fontWeight: 800, fontSize: b.size ?? 62,
          color: WHITE, textAlign: "center", direction: textDir(lang),
          textShadow: "0 8px 40px rgba(0,0,0,.95)",
          opacity: inc, transform: `scale(${0.985 + inc * 0.015})`,
          padding: "0 160px", lineHeight: 1.3,
        }}>
          <Marked s={b.text} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---- F — a quoted source, screenshot with the passage selected ----------
   The selection box is expressed in fractions of the PICTURE (0..1), but the
   <img> is letterboxed inside a larger box by object-fit:contain. So the box
   must be positioned against the *rendered* image rect, not the container —
   measuring by container width is what made it float outside the picture.
------------------------------------------------------------------------- */
const SourceBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => {
  const h = b.highlight;
  const inc = ramp(t, 0.5, 1.4);
  const BOX_W = 1400, BOX_H = 800;

  const [nat, setNat] = React.useState<{ w: number; h: number } | null>(null);

  // Rendered rect of the image inside a BOX_W × BOX_H contain box.
  const rect = React.useMemo(() => {
    if (!nat || !nat.w || !nat.h) return null;
    const s = Math.min(BOX_W / nat.w, BOX_H / nat.h);
    const w = nat.w * s, hh = nat.h * s;
    return { left: (BOX_W - w) / 2, top: (BOX_H - hh) / 2, w, h: hh };
  }, [nat]);

  const onLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    setNat({ w: el.naturalWidth, h: el.naturalHeight });
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0B0D", justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative", width: BOX_W, height: BOX_H }}>
        <Img
          src={staticFile(b.asset!)}
          onLoad={onLoad}
          style={{
            width: BOX_W, height: BOX_H, objectFit: "contain", display: "block",
            filter: "brightness(.96)",
          }}
        />
        {h && rect && (
          <div style={{
            position: "absolute",
            left: rect.left + h.x * rect.w,
            top: rect.top + h.y * rect.h,
            width: h.w * rect.w,
            height: h.h * rect.h,
            border: `2.5px solid ${GOLD}`, borderRadius: 5,
            backgroundColor: "rgba(232,163,63,.17)",
            boxShadow: "0 0 0 1px rgba(0,0,0,.45), 0 0 34px rgba(232,163,63,.35)",
            opacity: inc,
          }} />
        )}
      </div>
      {(b.text || b.url) && (
        <div style={{
          position: "absolute", bottom: PAD, left: PAD, right: PAD,
          direction: textDir(lang),
          display: "flex", alignItems: "baseline", gap: 22,
        }}>
          {b.text && (
            <div style={{
              fontFamily: font(lang), fontSize: 36, fontWeight: 600, color: WHITE,
              opacity: ramp(t, 0.9, 1.8),
            }}><Marked s={b.text} /></div>
          )}
          {b.url && (
            <div style={{
              fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, color: MUTED,
              marginLeft: "auto", letterSpacing: .4,
            }}>{b.url}</div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---- card — text on black -----------------------------------------------
   35% of the reference is this. Rules measured from it:
     • dead centre, or top-centre 15–20%. Never a corner.
     • white + red only. One keyword red, underlined.
     • 60–80px for a sentence, 150–200px for a single word.
     • CUT in (a fade makes the words arrive late and reads as a stutter),
       then hold completely still. No zoom on text.
------------------------------------------------------------------------- */
const CardBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => (
  <AbsoluteFill style={{ backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
    <div style={{
      padding: "0 140px", textAlign: "center", direction: textDir(lang),
      fontFamily: font(lang), fontWeight: 800, fontSize: b.size ?? 78, lineHeight: 1.35,
      color: WHITE, textShadow: "0 10px 50px rgba(0,0,0,.9)",
      // CUT in. The tail only fades.
      opacity: 1 - ramp(t, Math.max(0.5, dur - 0.28), dur),
    }}>
      <Marked s={b.text} />
    </div>
  </AbsoluteFill>
);

/* ---- word — one enormous word at a silence point ------------------------
   The reference drops to a single word for 2–4s to let a point land. It is
   never longer than four seconds and never carries a sentence.
------------------------------------------------------------------------- */
const WordBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => {
  const w = b.word ?? b.text ?? "";
  const red = b.tone === "red";
  // A slow, very small push — the only motion permitted on a word card.
  const s = interpolate(t, [0, Math.max(dur, 0.1)], [1.0, 1.035]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
      <div style={{
        direction: textDir(lang), fontFamily: font(lang), fontWeight: 900,
        fontSize: b.size ?? 190, lineHeight: 1.05, letterSpacing: -2,
        color: red ? RED : WHITE,
        // Symmetric glow: a single-sided shadow made the word look off-centre.
        textShadow: red
          ? "0 0 60px rgba(224,27,27,.5), 0 0 140px rgba(224,27,27,.25)"
          : "0 0 60px rgba(255,255,255,.22), 0 0 140px rgba(255,255,255,.10)",
        transform: `scale(${s})`,
        textAlign: "center",
        opacity: 1 - ramp(t, Math.max(0.45, dur - 0.22), dur),
      }}>{w}</div>
    </AbsoluteFill>
  );
};

/* ---- countdown — 3·2·1 bars, then the reveal ----------------------------
   Taken straight from the reference (green / yellow / red bars). It is a
   tension device used right before a rule is stated.
------------------------------------------------------------------------- */
const CountdownBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => {
  /* Four equal quarters, decided in whole frames.
     Computing the boundary as `step * 3` in seconds and comparing to `t` is
     off by one frame: the sequence starts on a rounded frame, so t is one tick
     behind step*3 and the last numeral is already gone while the reveal has not
     arrived. That produced a 0.1s all-black flash at 26.0s — invisible to the
     mean-luma test, caught only by counting lit pixels. Round the boundary to
     the frame grid and gate the reveal on the same value. */
  const step = Math.max(0.42, dur / 4);
  const revealAt = Math.round((step * 3) * 60) / 60;
  const idx = Math.min(3, Math.floor(t / step));
  const labels = ["3", "2", "1"];
  const revealed = t >= revealAt - 1e-6;
  const barColors = ["#35C46A", "#E8C53F", RED];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
      {!revealed ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
          <div style={{
            fontFamily: "'Space Grotesk', sans-serif", fontSize: 220, fontWeight: 700,
            color: WHITE, lineHeight: 1,
            // Hold each numeral for its whole slot and let the next one cut in.
            // Fading made the digit sit at 48% opacity and read as a grey
            // smudge; the reference cuts. No fade-out at all here — the next
            // numeral replaces this one on the same frame.
            opacity: 1,
          }}>{labels[idx]}</div>
          <div style={{ display: "flex", gap: 18 }}>
            {barColors.map((c, i) => (
              <span key={i} style={{
                width: 96, height: 9, borderRadius: 5,
                background: i <= idx ? c : "rgba(255,255,255,.16)",
              }} />
            ))}
          </div>
        </div>
      ) : (
        <div style={{
          direction: textDir(lang), fontFamily: font(lang), fontWeight: 900,
          fontSize: b.size ?? 96, color: WHITE, textAlign: "center",
          padding: "0 150px", lineHeight: 1.3,
          // CUT in, like every other text card. A 0.32s fade left the reveal at
          // 34% opacity halfway through its entrance — caught at 26.3s.
          opacity: 1,
          textShadow: "0 0 70px rgba(255,255,255,.18)",
        }}><Marked s={b.reveal ?? b.text} /></div>
      )}
    </AbsoluteFill>
  );
};

/* ---- waveform — the channel signature -----------------------------------
   A thin horizontal audio wave on black with a small circular portrait at its
   centre. The reference uses it as a recurring mark, especially at the close.
   The wave is generated from the frame number so it animates deterministically
   (no Math.random — Remotion needs a pure frame → pixels function).
------------------------------------------------------------------------- */
const WaveformBeat: React.FC<{ b: Beat; t: number; dur: number; lang: string }> = ({ b, t, dur, lang }) => {
  const BARS = 96;
  const inc = ramp(t, 0.1, 0.8);
  const bars = React.useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < BARS; i++) {
      // deterministic pseudo-wave: layered sines, no randomness
      const x = i / BARS;
      const env = Math.sin(Math.PI * x);                  // taper at both ends
      const a = Math.sin(i * 0.55 + t * 5.2);
      const c = Math.sin(i * 1.7 - t * 3.1) * 0.45;
      const d = Math.sin(i * 0.21 + t * 1.3) * 0.3;
      arr.push(Math.max(0.04, Math.abs((a + c + d) / 1.75) * env));
    }
    return arr;
  }, [Math.round(t * 12)]);  // re-roll 12×/s, cheap and smooth enough

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
      <div style={{
        position: "relative", width: 1240, height: 190,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        opacity: inc,
      }}>
        {bars.map((h, i) => (
          <span key={i} style={{
            width: 4, borderRadius: 2,
            height: Math.max(6, h * 150),
            background: i % 17 === 0 ? RED : "rgba(255,255,255,.72)",
          }} />
        ))}
        {b.portrait && (
          <div style={{
            position: "absolute", left: "50%", top: "50%",
            transform: "translate(-50%,-50%)",
            width: 132, height: 132, borderRadius: "50%",
            overflow: "hidden", border: "2px solid rgba(255,255,255,.9)",
            backgroundColor: "#000",
          }}>
            <Img src={staticFile(b.portrait)} style={{
              width: "100%", height: "100%", objectFit: "cover",
              filter: "grayscale(.4) contrast(1.08)",
            }} />
          </div>
        )}
      </div>
      {b.caption && (
        <div style={{
          position: "absolute", bottom: PAD + 30,
          fontFamily: font(lang), fontSize: 26, color: MUTED,
          direction: textDir(lang), letterSpacing: .3,
        }}>{b.caption}</div>
      )}
    </AbsoluteFill>
  );
};

/* ---- dispatcher --------------------------------------------------------- */
const BeatView: React.FC<{ b: Beat; lang: string }> = ({ b, lang }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const dur = b.to - b.from;

  switch (b.type) {
    case "black": return <AbsoluteFill style={{ backgroundColor: "#000" }} />;
    case "card": return <CardBeat b={b} t={t} dur={dur} lang={lang} />;
    case "word": return <WordBeat b={b} t={t} dur={dur} lang={lang} />;
    case "countdown": return <CountdownBeat b={b} t={t} dur={dur} lang={lang} />;
    case "waveform": return <WaveformBeat b={b} t={t} dur={dur} lang={lang} />;
    case "person":
    case "object": return <PersonBeat b={b} t={t} dur={dur} lang={lang} />;
    case "person_corner": return <CornerBeat b={b} t={t} dur={dur} lang={lang} />;
    case "date_place":
    case "date_event": return <DateBeat b={b} t={t} dur={dur} lang={lang} />;
    case "action": return <ActionBeat b={b} t={t} dur={dur} lang={lang} />;
    case "source": return <SourceBeat b={b} t={t} dur={dur} lang={lang} />;
    case "still": return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        {/* opacity floor: at frame 0 the ramp is exactly 0, so the very first
            frame of every picture beat is fully black. The floor keeps 30% of
            the image on screen and the fade is imperceptible. */}
        <AbsoluteFill style={{
          inset: "34px 190px",
          opacity: b.fadeIn === 0 ? 1 : Math.max(0.30, ramp(t, 0, b.fadeIn ?? 0.55)),
        }}>
          <MediaFrame b={b} t={t} dur={dur} fit="contain" />
        </AbsoluteFill>
        <AbsoluteFill style={{
          background: "radial-gradient(ellipse 62% 72% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)",
          pointerEvents: "none",
        }} />
      </AbsoluteFill>
    );
    case "video": return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <AbsoluteFill style={{ inset: 0, opacity: b.fadeIn === 0 ? 1 : Math.max(0.30, ramp(t, 0, b.fadeIn ?? 0.4)) }}>
          <MediaFrame b={b} t={t} dur={dur} fit="cover" radius={0} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
    default: return <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  }
};

/* ---- shape normalisation ------------------------------------------------
   Two ways to feed a plan:
     • Studio / <Composition defaultProps>  → { plan: Plan }
     • `remotion render FilmPlan out.mp4 --props=plans/x.json`
       Remotion passes the JSON file as the whole props object, with no
       `plan` wrapper.

   ORDER MATTERS: the CLI MERGES the props file over defaultProps, so after a
   `--props` render both `p.beats` (from the file) and `p.plan` (from
   defaultProps) exist. The file must win, so check the top-level form first.
   Checking `p.plan` first silently renders the demo plan instead of the one
   the user asked for — verified, that was a real bug.
------------------------------------------------------------------------- */
export type FilmPlanProps = { plan?: Plan; lang?: string } & Partial<Plan>;

export const readPlan = (p: FilmPlanProps | undefined): Plan => {
  if (!p) return { beats: [] };
  if (Array.isArray((p as Plan).beats) && (p as Plan).beats.length) return p as Plan;
  if (p.plan && Array.isArray(p.plan.beats)) return p.plan;
  return { beats: [] };
};

/* ---- the composition ---------------------------------------------------- */
export const FilmPlan: React.FC<FilmPlanProps> = (props) => {
  const plan = readPlan(props);
  const L = props.lang || plan.meta?.lang || "ar";
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {plan.beats.map((b, i) => (
        <Sequence
          key={i}
          from={Math.round(b.from * 60)}
          durationInFrames={Math.max(1, Math.round((b.to - b.from) * 60))}
          name={`${b.type}_${i}`}
        >
          <BeatView b={b} lang={L} />
        </Sequence>
      ))}
      {/* `audio` is the finished mix (voice + music + SFX) from
          scripts/build_audio.py. `voice` is the dry narration and is kept as a
          fallback so a plan renders before its bed has been built. */}
      {(plan.audio || plan.voice) && (
        <Audio src={staticFile(plan.audio || plan.voice!)} />
      )}
    </AbsoluteFill>
  );
};

export const planMeta: CalculateMetadataFunction<FilmPlanProps> = ({ props }) => {
  const plan = readPlan(props);
  const beats = plan.beats ?? [];
  const total = plan.meta?.total
    ?? (beats.length ? Math.max(...beats.map((b) => b.to)) : 5);
  return { durationInFrames: Math.max(1, Math.round(total * 60)) };
};
