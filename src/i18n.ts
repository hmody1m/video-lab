/* ---------------------------------------------------------------------------
   Language + direction helpers — every composition should read from here
   instead of hard-coding Arabic or RTL.

   Usage in a component:
     const L = lang();               // "ar" | "en" | "fr" | ...
     const D = dir(L);               // "rtl" | "ltr"
     const F = font(L);              // the right font stack
     const t = pick({ar: "…", en: "…"}, L);   // per-language strings

   A composition receives its language as its first prop, e.g.
     <Composition id="Film120" defaultProps={{ lang: "en" }} ... />
   so the same component renders in any language without edits.
--------------------------------------------------------------------------- */

export type Lang =
  | "ar" | "en" | "fr" | "es" | "de" | "it" | "pt" | "ru"
  | "tr" | "fa" | "ur" | "hi" | "zh" | "ja" | "ko" | "id" | "ms";

/** Languages written right-to-left. */
const RTL: ReadonlySet<string> = new Set(["ar", "fa", "ur", "he", "yi", "ps", "sd", "ug"]);

export const dir = (lang: string = "en"): "rtl" | "ltr" =>
  RTL.has(lang.split("-")[0].toLowerCase()) ? "rtl" : "ltr";

/** BCP-ish normalisation: "AR-iq" -> "ar" */
export const norm = (lang?: string): Lang =>
  ((lang || "ar").split("-")[0].toLowerCase() as Lang);

/* Font stacks. Arabic first because Cairo/IBM Plex cover Arabic + Latin,
   then a wide fallback chain so any script still renders.
   Space Grotesk covers Latin/numbers; for CJK/Cyrillic/Devanagari we fall
   back to the platform fonts. */
const ARABIC_STACK = "'Cairo', 'IBM Plex Sans Arabic'";
const LATIN_STACK = "'Space Grotesk', 'IBM Plex Sans Arabic'";
const FALLBACK =
  "'Segoe UI', 'Noto Sans', 'Noto Sans Arabic', 'Noto Sans CJK SC', " +
  "'Noto Sans Devanagari', 'Noto Sans Thai', system-ui, sans-serif";

export const font = (lang: string = "en"): string => {
  const l = norm(lang);
  if (RTL.has(l)) return `${ARABIC_STACK}, ${FALLBACK}`;
  return `${LATIN_STACK}, ${FALLBACK}`;
};

/** Pick a string by language with a graceful fallback chain. */
export function pick<T>(map: Partial<Record<Lang, T>> & { en?: T; ar?: T }, lang?: string): T {
  const l = norm(lang);
  return (map[l] ?? map.ar ?? map.en ?? (Object.values(map)[0] as T));
}

/** Text-align that follows the script direction. */
export const align = (lang?: string): "right" | "left" =>
  dir(lang) === "rtl" ? "right" : "left";
