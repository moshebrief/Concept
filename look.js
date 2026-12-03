/* "My theme": each person's own look for the app (colors, fonts, shapes, backgrounds).

   The same studio as First Quality Fire, EZ Fire Escapes and First Quality Electric, fitted to Task Message.
   A look is plain data. It is turned into CSS that only re-sets the app's color variables
   (--paper, --surface, --ink, --cobalt …, styles.css), so no screen knows about themes.
   Untouched = no theme CSS at all, and Settings → Appearance (Light / Dark, accent) works as before.
     • Only you see it: other people's phones keep their own look.
     • Saved per person: at once on this device, and in your own settings record
       (docs: data/users/<you>/look, readable and writable only by you) so it follows you to every
       device. A change that couldn't be sent stays on the device and is sent the next time.
   Settings → Appearance → My theme opens the studio (Look.open). */
(function () {
"use strict";

/* ================================================================ the data */
const CLASSIC = Object.freeze({
  mode: "auto", accent: "#0a6cff", accent2: "#1fa855", base: "#0a6cff", tint: 50, bar: "plain", button: "solid",
  font: "Standard", heading: "Standard", round: 100, shadow: "soft", card: "solid",
  pattern: "none", patternPower: 40, effect: "none", effectPower: 40,
});
const KEYS = Object.keys(CLASSIC);
const BARS = ["plain", "color", "gradient", "deep", "black"];
const PATTERNS = ["none", "dots", "grid", "diagonal", "waves", "rings", "hex", "plus", "shapes", "flames", "aurora", "sunrise"];
const EFFECTS = ["none", "embers", "snow", "bubbles", "stars", "leaves", "confetti"];
const SHADOWS = ["flat", "soft", "deep", "glow"];
const LIMITS = { tint: [0, 100], round: [0, 200], power: [5, 100] };
const MAX_SAVED = 30;

const f = (name, kind, weights = "400;500;600;700", headingOnly = false) => ({
  name, kind, weights, headingOnly,
  stack: `'${name}', ${kind === "serif" ? "ui-serif, Georgia, serif" : kind === "mono" ? "ui-monospace, monospace" : "ui-sans-serif, system-ui, sans-serif"}`,
});
const FONTS = [
  { name: "Standard", kind: "sans", weights: "", headingOnly: false, stack: "" },
  f("Poppins", "sans"), f("Nunito", "sans"), f("DM Sans", "sans"), f("Manrope", "sans"), f("Outfit", "sans"),
  f("Rubik", "sans"), f("Lexend", "sans"), f("Space Grotesk", "sans"), f("Atkinson Hyperlegible", "sans", "400;700"),
  f("Quicksand", "fun"), f("Comfortaa", "fun"), f("Fredoka", "fun"), f("Baloo 2", "fun"), f("Comic Neue", "fun", "400;700"),
  f("Lora", "serif"), f("Merriweather", "serif", "400;700"), f("Roboto Slab", "serif"), f("JetBrains Mono", "mono"),
  f("Playfair Display", "serif", "500;600;700", true), f("Orbitron", "fun", "500;600;700", true), f("Bebas Neue", "fun", "400", true),
  f("Righteous", "fun", "400", true), f("Pacifico", "fun", "400", true), f("Caveat", "fun", "500;600;700", true), f("Press Start 2P", "fun", "400", true),
];
const fontOf = name => FONTS.find(x => x.name === name) || FONTS[0];
/* the app's own font (styles.css --f-body) */
const standardStack = () => '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Roboto Flex", Roboto, system-ui, sans-serif';
const stackOf = name => fontOf(name).stack || standardStack();

const p = (id, name, group, look) => ({ id, name, group, look: { ...CLASSIC, mode: "light", ...look } });
const PRESETS = [
  { id: "classic", name: "Classic", group: "Light", look: { ...CLASSIC } },
  p("sunset", "Sunset", "Light", { accent: "#c62828", accent2: "#f57c00", base: "#b45309", tint: 45, bar: "gradient", button: "gradient", font: "Outfit", heading: "Outfit" }),
  p("ocean", "Ocean breeze", "Light", { accent: "#0369a1", accent2: "#0d9488", base: "#0284c7", tint: 70, bar: "gradient", font: "Nunito", heading: "Nunito", round: 130, pattern: "waves" }),
  p("mint", "Fresh mint", "Light", { accent: "#047857", accent2: "#65a30d", base: "#10b981", tint: 60, bar: "color", font: "DM Sans", heading: "DM Sans", round: 140 }),
  p("lavender", "Lavender", "Light", { accent: "#7c3aed", accent2: "#db2777", base: "#8b5cf6", tint: 75, button: "gradient", font: "Quicksand", heading: "Quicksand", round: 160, pattern: "aurora" }),
  p("peach", "Peach", "Light", { accent: "#c2410c", accent2: "#e11d48", base: "#fb923c", tint: 80, font: "Nunito", heading: "Fredoka", round: 170, pattern: "dots", patternPower: 35 }),
  p("rose", "Rose garden", "Light", { accent: "#be185d", accent2: "#9333ea", base: "#f472b6", tint: 70, bar: "gradient", font: "Poppins", heading: "Playfair Display", round: 130 }),
  p("paper", "Old library", "Light", { accent: "#7c4a1e", accent2: "#4d7c0f", base: "#b08968", tint: 100, bar: "deep", font: "Lora", heading: "Playfair Display", round: 50, shadow: "flat" }),
  p("sky", "Clear sky", "Light", { accent: "#2563eb", accent2: "#06b6d4", base: "#3b82f6", tint: 60, font: "Manrope", heading: "Manrope", pattern: "sunrise" }),
  p("blueprint", "Blueprint", "Light", { accent: "#1d4ed8", accent2: "#1e3a8a", base: "#2563eb", tint: 85, bar: "color", font: "Space Grotesk", heading: "Space Grotesk", round: 25, shadow: "flat", pattern: "grid", patternPower: 55 }),

  p("midnight", "Midnight", "Dark", { mode: "dark", accent: "#4f6bed", accent2: "#22b8cf", base: "#4361c2", tint: 70, bar: "deep" }),
  p("embers", "Embers", "Dark", { mode: "dark", accent: "#e8590c", accent2: "#c92a2a", base: "#8a5a44", tint: 60, bar: "black", button: "gradient", font: "Outfit", heading: "Outfit", shadow: "glow", effect: "embers" }),
  p("forest", "Deep forest", "Dark", { mode: "dark", accent: "#2f9e44", accent2: "#0b7285", base: "#2b8a3e", tint: 70, bar: "gradient", font: "DM Sans", heading: "DM Sans", effect: "leaves", effectPower: 25 }),
  p("galaxy", "Galaxy", "Dark", { mode: "dark", accent: "#9c36b5", accent2: "#3b5bdb", base: "#6741d9", tint: 100, bar: "gradient", button: "gradient", font: "Space Grotesk", heading: "Space Grotesk", round: 140, shadow: "glow", pattern: "aurora", patternPower: 60, effect: "stars" }),
  p("graphite", "Graphite", "Dark", { mode: "dark", accent: "#5c6b7f", accent2: "#8899aa", base: "#64748b", tint: 10, bar: "black", shadow: "flat" }),
  p("wine", "Red wine", "Dark", { mode: "dark", accent: "#c2255c", accent2: "#862e9c", base: "#a61e4d", tint: 80, bar: "deep", font: "Poppins", heading: "Playfair Display" }),
  p("deepsea", "Deep sea", "Dark", { mode: "dark", accent: "#0c8599", accent2: "#1971c2", base: "#0b7285", tint: 95, bar: "gradient", font: "Nunito", heading: "Nunito", round: 150, effect: "bubbles" }),
  p("coffee", "Night coffee", "Dark", { mode: "dark", accent: "#b0703c", accent2: "#8f5a2a", base: "#8d6e53", tint: 85, bar: "deep", font: "Rubik", heading: "Rubik", round: 120 }),

  p("neon", "Neon nights", "Wild", { mode: "dark", accent: "#d6129a", accent2: "#00a2c7", base: "#6a1bd1", tint: 100, bar: "black", button: "gradient", font: "Space Grotesk", heading: "Orbitron", round: 60, shadow: "glow", pattern: "grid", patternPower: 60 }),
  p("arcade", "Arcade", "Wild", { mode: "dark", accent: "#2f9e44", accent2: "#e8590c", base: "#2b8a3e", tint: 30, bar: "black", font: "JetBrains Mono", heading: "Press Start 2P", round: 0, shadow: "flat", pattern: "plus" }),
  p("candy", "Candy shop", "Wild", { accent: "#d6336c", accent2: "#7048e8", base: "#f06595", tint: 100, bar: "gradient", button: "gradient", font: "Baloo 2", heading: "Fredoka", round: 200, shadow: "deep", pattern: "shapes", patternPower: 60 }),
  p("party", "Party time", "Wild", { accent: "#7048e8", accent2: "#f03e3e", base: "#fcc419", tint: 85, bar: "gradient", button: "gradient", font: "Fredoka", heading: "Righteous", round: 180, pattern: "aurora", patternPower: 80, effect: "confetti" }),
  p("winter", "Snow day", "Wild", { accent: "#1c7ed6", accent2: "#4263eb", base: "#74c0fc", tint: 90, bar: "gradient", font: "Quicksand", heading: "Quicksand", round: 160, card: "glass", pattern: "sunrise", effect: "snow", effectPower: 60 }),
  p("inferno", "Inferno", "Wild", { mode: "dark", accent: "#e03131", accent2: "#f08c00", base: "#c92a2a", tint: 100, bar: "gradient", button: "gradient", font: "Rubik", heading: "Bebas Neue", round: 80, shadow: "glow", pattern: "flames", patternPower: 70, effect: "embers", effectPower: 80 }),
];

/* ---- reading a look from outside (the cloud, a share code): anything → a safe, complete look ---- */
const HEX = /^#[0-9a-f]{6}$/i;
const isHex = v => HEX.test(v);
const oneOf = (v, list, d) => (list.includes(v) ? v : d);
const num = (v, [lo, hi], d) => (typeof v === "number" && isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d);
const hex = (v, d) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : d);
function cleanLook(v) {
  const x = v && typeof v === "object" ? v : {};
  const C = CLASSIC;
  const body = FONTS.find(k => k.name === x.font && !k.headingOnly);
  const font = body ? body.name : C.font;
  const head = FONTS.find(k => k.name === x.heading);
  return {
    mode: oneOf(x.mode, ["light", "dark", "auto"], C.mode),
    accent: hex(x.accent, C.accent), accent2: hex(x.accent2, C.accent2), base: hex(x.base, C.base),
    tint: num(x.tint, LIMITS.tint, C.tint),
    bar: oneOf(x.bar, BARS, C.bar), button: oneOf(x.button, ["solid", "gradient"], C.button),
    font, heading: head ? head.name : font,
    round: num(x.round, LIMITS.round, 100),
    shadow: oneOf(x.shadow, SHADOWS, C.shadow), card: oneOf(x.card, ["solid", "glass"], C.card),
    pattern: oneOf(x.pattern, PATTERNS, C.pattern), patternPower: num(x.patternPower, LIMITS.power, C.patternPower),
    effect: oneOf(x.effect, EFFECTS, C.effect), effectPower: num(x.effectPower, LIMITS.power, C.effectPower),
  };
}
function cleanSaved(v) {
  if (!Array.isArray(v)) return [];
  return v.slice(0, MAX_SAVED).flatMap(s => (s && typeof s.id === "string" && typeof s.name === "string"
    ? [{ id: s.id.slice(0, 60), name: s.name.slice(0, 40), look: cleanLook(s.look) }] : []));
}
const sameLook = (a, b) => KEYS.every(k => a[k] === b[k]);

/* A look as a code to send a friend: only what differs from the classic look. */
function toCode(look) {
  const diff = {};
  for (const k of KEYS) if (look[k] !== CLASSIC[k]) diff[k] = look[k];
  return "TM-" + btoa(JSON.stringify(diff)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromCode(code) {
  const m = String(code).trim().match(/^(?:TM|EZ)-([A-Za-z0-9_-]+)$/);
  if (!m) return null;
  try {
    const v = JSON.parse(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")));
    return v && typeof v === "object" && !Array.isArray(v) ? cleanLook({ ...CLASSIC, ...v }) : null;
  } catch (e) { /* ok: not a theme code; the caller says so */ return null; }
}

/* "Surprise me": a new look, keeping the parts that are locked */
function surprise(cur, locks) {
  const rnd = Math.random;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const next = { ...cur };
  if (!locks.colors) {
    const h = rnd() * 360;
    const h2 = h + pick([30, -30, 45, 60, 120, 150, 180]);
    next.mode = pick(["light", "dark"]);
    next.accent = hslHex(h, 55 + rnd() * 40, 38 + rnd() * 18);
    next.accent2 = hslHex(h2, 55 + rnd() * 40, 40 + rnd() * 18);
    next.base = hslHex(pick([h, h2, h]), 60, 50);
    next.tint = Math.round(25 + rnd() * 75);
    next.bar = pick(BARS);
    next.button = pick(["solid", "gradient"]);
  }
  if (!locks.fonts) {
    const body = pick(FONTS.filter(x => !x.headingOnly && x.kind !== "mono"));
    next.font = body.name;
    next.heading = rnd() < 0.5 ? body.name : pick(FONTS.filter(x => x.name !== "Press Start 2P")).name;
  }
  if (!locks.shape) {
    next.round = pick([0, 40, 80, 100, 130, 160, 200]);
    next.shadow = pick(SHADOWS);
  }
  if (!locks.background) {
    next.pattern = pick(PATTERNS);
    next.patternPower = Math.round(25 + rnd() * 50);
    next.effect = rnd() < 0.55 ? "none" : pick(EFFECTS);
    next.effectPower = Math.round(20 + rnd() * 40);
    next.card = pick(["solid", "solid", "glass"]);
  }
  return next;
}

/* ================================================================ color math (OKLCH ⇄ sRGB) */
const toLin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = v => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function hexToLch(h) {
  const [r, g, b] = rgbOf(h).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI };
}
function lchToRgb({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180), b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}
/* Into the screen's colors: too vivid for its lightness → less vivid, same hue. */
function lchToHex(x) {
  let c = x.c;
  for (let i = 0; i < 40; i++) {
    if (lchToRgb({ ...x, c }).every(v => v >= -0.0005 && v <= 1.0005)) break;
    c *= 0.9;
  }
  return "#" + lchToRgb({ ...x, c }).map(v => Math.round(toSrgb(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, "0")).join("");
}
function hslHex(h, s, l) {
  const k = n => (n + (((h % 360) + 360) % 360) / 30) % 12;
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const ch = n => Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, "0");
  return `#${ch(0)}${ch(8)}${ch(4)}`;
}
const lum = h => { const [r, g, b] = rgbOf(h).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
function contrast(a, b) {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/* Move a color lighter / darker until it reads on `on`. */
function readable(h, on, ratio) {
  if (contrast(h, on) >= ratio) return h;
  const x = hexToLch(h);
  const step = lum(on) > 0.3 ? -0.015 : 0.015;
  for (;;) {
    x.l += step;
    if (x.l <= 0) return "#000000";
    if (x.l >= 1) return "#ffffff";
    const out = lchToHex(x);
    if (contrast(out, on) >= ratio) return out;
  }
}
const alpha = (h, a) => `rgba(${rgbOf(h).map(v => Math.round(v * 255)).join(",")},${+a.toFixed(3)})`;

/* ================================================================ the palette of a look */
/* the app's own colors (styles.css :root), for the parts of a look left untouched */
const NATIVE = {
  light: { bg: "#f2f2f7", card: "#ffffff", ink: "#111114", muted: "#6e6e76", line: "#e3e3e8", accent: "#0a6cff" },
  dark: { bg: "#000000", card: "#1c1c1e", ink: "#f5f5f7", muted: "#9a9aa2", line: "#2e2e32", accent: "#3d8bff" },
};
const systemDark = () => !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
const isDark = l => l.mode === "dark" || (l.mode === "auto" && systemDark());

function palette(look) {
  const dark = isDark(look);
  const N = dark ? NATIVE.dark : NATIVE.light;
  const colored = look.base !== CLASSIC.base || look.tint !== CLASSIC.tint;   // the backgrounds and grays
  const accented = look.accent !== CLASSIC.accent;                            // buttons, links, selected things
  const base = hexToLch(look.base);
  const grey = base.c < 0.05;
  const k = (look.tint / 100) * (dark ? 1.15 : 1.9) * (grey ? 0.5 : 1);
  const at = (l, c) => lchToHex({ l, c: c * k, h: base.h });
  const surface = !colored ? N.card : dark ? at(0.228, 0.03) : look.tint > 85 && !grey ? at(0.992, 0.005) : "#ffffff";
  const canvas = !colored ? N.bg : dark ? at(0.178, 0.03) : at(0.955, 0.013);
  const worst = dark ? surface : canvas;   // the page color text is hardest to read on
  const ink = !colored ? N.ink : readable(dark ? at(0.94, 0.012) : at(0.21, 0.04), worst, 11);
  const muted = !colored ? N.muted : readable(dark ? at(0.72, 0.03) : at(0.5, 0.045), worst, 4.6);
  const line = !colored ? N.line : dark ? at(0.345, 0.034) : at(0.885, 0.02);
  // buttons carry white text, so the accent is darkened until white reads on it (4.5 : 1)
  const onWhite = h => {
    let x = readable(h, "#ffffff", 4.5);
    if (dark && hexToLch(x).l < 0.42) x = lchToHex({ ...hexToLch(x), l: 0.42 });   // a black button would vanish on a dark page
    return readable(x, "#ffffff", 4.5);
  };
  const solid = onWhite(look.accent), solid2 = onWhite(look.accent2);
  const a = hexToLch(look.accent), a2 = hexToLch(look.accent2);
  const aInk = !accented ? N.accent : readable(readable(look.accent, surface, 4.5), canvas, 4.5);
  const mix = (x, l, c) => lchToHex({ l, c: Math.min(x.c, c), h: x.h });
  const accentSoft = dark ? mix(a, 0.36, 0.09) : mix(a, 0.9, 0.055);
  const blueSoft = dark ? mix(a, 0.29, 0.05) : mix(a, 0.95, 0.03);
  const compose = mix(a2, 0.89, 0.075);
  const deep = (x, l) => readable(lchToHex({ l: Math.min(x.l, l), c: Math.min(x.c, 0.17), h: x.h }), "#ffffff", 4.5);
  let bar = null;   // the top and bottom bars: null = the page's own color
  switch (look.bar) {
    case "color": bar = [deep(a, dark ? 0.4 : 0.5)]; break;
    case "gradient": bar = [deep(a, dark ? 0.4 : 0.5), deep(a2, dark ? 0.36 : 0.46)]; break;
    case "deep": bar = [lchToHex({ l: dark ? 0.22 : 0.29, c: grey ? 0.016 : 0.025 + 0.05 * (look.tint / 100), h: base.h })]; break;
    case "black": bar = ["#0b0d10"]; break;
  }
  return {
    dark, colored, accented, surface, canvas, ink, muted, line, solid, solid2, aInk, bar,
    soft: dark ? at(0.292, 0.034) : at(0.948, 0.014), tintBg: dark ? at(0.262, 0.034) : at(0.978, 0.008),
    emRead: dark ? at(0.2, 0.03) : at(0.972, 0.011), emQ: dark ? at(0.3, 0.034) : at(0.94, 0.016),
    accentSoft, accentInk: readable(dark ? mix(a, 0.9, 0.06) : mix(a, 0.27, 0.1), accentSoft, 7),
    blueSoft, blueInk: readable(dark ? mix(a, 0.8, 0.1) : mix(a, 0.5, 0.17), blueSoft, 4.5),
    head: dark ? mix(a, 0.82, 0.1) : readable(mix(a, 0.42, 0.15), surface, 6),
    compose, composeInk: readable(mix(a2, 0.22, 0.06), compose, 7),
  };
}

/* ================================================================ CSS */
/* The color variables of a look (styles.css names). Only what differs from the classic look is set. */
function lookVars(look, P) {
  const v = {};
  if (P.colored) Object.assign(v, {
    "--paper": P.canvas, "--surface": P.surface, "--raised": P.dark ? P.soft : P.surface, "--ink": P.ink, "--muted": P.muted,
    "--rule": P.line, "--fill": P.soft, "--bubble": P.emQ, "--glass": alpha(P.surface, 0.78),
  });
  if (P.accented) Object.assign(v, {
    "--cobalt": P.solid, "--cobalt-soft": P.accentSoft, "--knot": P.solid, "--knot-soft": P.accentSoft, "--c-doing": P.solid, "--on-accent": "#ffffff",
  });
  if (look.shadow !== "soft") {
    v["--shadow"] = {
      flat: `0 0 0 1px ${P.line}`,
      deep: P.dark ? "0 10px 28px -8px rgba(0,0,0,.65),0 2px 6px rgba(0,0,0,.4)" : `0 10px 28px -8px ${alpha(P.ink, 0.22)},0 2px 6px ${alpha(P.ink, 0.08)}`,
      glow: `0 0 0 1px ${alpha(P.aInk, 0.22)},0 6px 26px -6px ${alpha(look.accent, P.dark ? 0.5 : 0.35)}`,
    }[look.shadow];
    if (look.shadow === "glow") v["--shadow-lg"] = `0 0 0 1px ${alpha(P.aInk, 0.25)},0 14px 44px -8px ${alpha(look.accent, P.dark ? 0.55 : 0.4)}`;
  }
  return v;
}

const block = v => Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
const backdropOn = look => look.pattern !== "none" || look.effect !== "none";

/* The whole style sheet of a look ("" for the classic one). */
function lookCss(look) {
  if (sameLook(look, CLASSIC)) return "";
  const P = palette(look);
  // the attributes make it stronger than the app's own :root[data-theme=dark] blocks
  const R = "html[data-look][data-theme]";
  const out = [`${R}{${block(lookVars(look, P))};color-scheme:${P.dark ? "dark" : "light"}}`];
  out.push(`${R} ::selection{background:${alpha(P.aInk, 0.28)}}`);

  if (P.bar) {
    const two = P.bar.length > 1;
    const bg = two ? `linear-gradient(100deg,${P.bar[0]},${P.bar[1]})` : P.bar[0];
    // the chat's own header bar
    out.push(`${R} body .main.chatmain > .thead{background:${bg}!important;color:#fff;border-bottom-color:transparent!important;-webkit-backdrop-filter:none;backdrop-filter:none}`);
    out.push(`${R} body .main.chatmain > .thead :is(.t b,.t span,.iconbtn,button){color:#fff!important}`);
    out.push(`${R} body .main.chatmain > .thead .t span{opacity:.85}`);
    // the menu bar (side bar on a computer, bottom bar on a phone): the page shows through a little
    const glass = two ? `linear-gradient(100deg,${alpha(P.bar[0], 0.94)},${alpha(P.bar[1], 0.94)})` : alpha(P.bar[0], 0.94);
    out.push(`${R} body .app .rail{background:${glass}!important;border-color:rgba(255,255,255,.16)!important}`);
    out.push(`${R} body .rail :is(.navb,.mark){color:rgba(255,255,255,.82)!important}`);
    out.push(`${R} body .rail .navb[aria-current="true"]{color:#fff!important;box-shadow:none!important}`);
    out.push(`${R} body .rail .navb[aria-current="true"] .pill{background:rgba(255,255,255,.22)!important;color:#fff!important}`);
  }
  if (look.button === "gradient") {
    out.push(`${R} body :is(.primary,.sendbtn,.roundgo,.actic,.mine:not(.pics) .strip:not(.vstrip),.mine .mcapb){background-image:linear-gradient(100deg,${P.solid},${P.solid2})!important;border-color:transparent}`);
    // the bubble tail sits at the right end of the gradient
    out.push(`${R} body .mine .strip::after{background:${P.solid2}!important}`);
  }
  if (look.font !== "Standard") out.push(`${R}{--f-body:${stackOf(look.font)};--f-display:${stackOf(look.font)}}`, `${R} body{font-family:var(--f-body)}`);
  if (look.heading !== look.font) {
    out.push(`${R}{--f-display:${stackOf(look.heading)}}`);
    out.push(`${R} :is(h1,h2,h3,.h1):not(.lk *){font-family:var(--f-display)}`);
    // a font drawn in one weight only: no fake bold
    if (fontOf(look.heading).weights === "400") out.push(`${R} :is(h1,h2,h3,.h1,.thead .t b):not(.lk *){font-weight:400;letter-spacing:.02em}`);
  }
  if (look.round !== 100) {
    const r = look.round / 100, px = n => `${+(n * r).toFixed(1)}px`;
    out.push(`${R} body :is(.modal,.recbar):not(.lk *){border-radius:${px(24)}!important}`);
    out.push(`${R} body :is(.col,.person,.fab,.tcard):not(.lk *){border-radius:${px(18)}!important}`);
    out.push(`${R} body :is(.card,.lineitem,.acts,.picklist,.history,.contact,.action,.source,.threadbtn,.fab.mini):not(.lk *){border-radius:${px(14)}!important}`);
    out.push(`${R}{--bub-r:${px(19)};--bub-j:${px(5)}}`);   // bubbles keep their grouped corners and tails
    out.push(`${R} body :is(.primary,.ghost,.crow textarea,.knotbtn):not(.lk *){border-radius:${px(20)}!important}`);
    out.push(`${R} body :is(.inp,.toast,.tbi,.search,.segs,.metabox,.pbtn,.pick,.phonefield,.phoneline,.sic,.chip):not(.lk *){border-radius:${px(10)}!important}`);
  }
  if (look.card === "glass") out.push(`${R} body :is(.card,.lineitem,.sgroup,.col):not(.lk *){background-color:color-mix(in srgb,var(--surface) 80%,transparent)!important}`);
  // the pattern / floating bits sit behind the page, so the page itself lets them through
  if (backdropOn(look)) {
    out.push(`${R}{background:var(--paper)}`, `${R} body{background:transparent}`);
    out.push(`${R} body :is(.main:not(.chatmain),.bhead,.teamwrap,.lines){background-color:transparent!important}`);
  }
  return `@media screen{\n${out.join("\n")}\n}`;
}

/* ================================================================ page backgrounds */
const svg = (w, h, body) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`).replace(/'/g, "%27")}")`;

/* The background-image of a pattern ("" for none). */
function patternImage(pattern, look, P) {
  const c = P.aInk, c2 = readable(look.accent2, P.canvas, 3), o = look.patternPower / 100;
  const line = op => `stroke='${c}' stroke-opacity='${(o * op).toFixed(3)}' fill='none'`;
  const fill = (col, op) => `fill='${col}' fill-opacity='${(o * op).toFixed(3)}'`;
  switch (pattern) {
    case "dots": return svg(22, 22, `<circle cx='11' cy='11' r='1.6' ${fill(c, 0.6)}/>`);
    case "grid": return svg(32, 32, `<path d='M32 0H0V32' ${line(0.4)}/>`);
    case "diagonal": return svg(20, 20, `<path d='M-5 5L5-5M0 20L20 0M15 25L25 15' stroke-width='1.5' ${line(0.35)}/>`);
    case "waves": return svg(80, 24, `<path d='M0 12Q20 0 40 12T80 12' stroke-width='1.6' ${line(0.45)}/>`);
    case "rings": return svg(90, 90, [12, 24, 36].map(r => `<circle cx='45' cy='45' r='${r}' ${line(0.35)}/>`).join(""));
    case "hex": return svg(56, 96, `<path d='M28 0L56 16V48L28 64L0 48V16ZM28 64V96' ${line(0.38)}/>`);
    case "plus": return svg(36, 36, `<path d='M18 13V23M13 18H23' stroke-width='2' ${line(0.5)}/>`);
    case "shapes": return svg(120, 120, `<circle cx='22' cy='26' r='8' ${fill(c, 0.45)}/><rect x='78' y='14' width='15' height='15' rx='3' transform='rotate(20 85 22)' ${fill(c2, 0.45)}/><path d='M28 78l9 16H19z' ${fill(c2, 0.4)}/><path d='M80 92q8-12 16 0t16 0' stroke-width='3' ${line(0.5)}/>`);
    case "flames": return svg(90, 100, `<path d='M30 70c-12 0-19-8-19-18 0-9 6-14 9-21 2 5 4 6 6 8 1-9-1-15-5-22 13 5 27 18 27 34 0 12-7 19-18 19z' ${fill(c, 0.32)}/><path d='M72 96c-6 0-10-4-10-9 0-5 3-7 5-11 1 3 2 3 3 4 0-4 0-7-2-11 6 3 13 9 13 17 0 6-3 10-9 10z' ${fill(c2, 0.35)}/>`);
    case "aurora": return [[8, 5, look.accent], [95, 12, look.accent2], [70, 95, look.accent], [5, 90, look.accent2]].map(([x, y, col]) => `radial-gradient(62% 58% at ${x}% ${y}%, ${alpha(col, o * 0.42)}, transparent 70%)`).join(",");
    case "sunrise": return `linear-gradient(180deg, ${alpha(look.accent2, o * 0.5)}, ${alpha(look.accent, o * 0.22)} 38%, transparent 75%)`;
    default: return "";
  }
}

function effectColors(look, P) {
  const on = (h, r = 1.9) => readable(h, P.canvas, r);
  switch (look.effect) {
    case "embers": return [on("#f97316"), on("#ef4444"), on("#fbbf24")];
    case "snow": return P.dark ? ["#ffffff", "#dbeafe"] : [on("#93c5fd"), on("#bfdbfe")];
    case "stars": return P.dark ? ["#ffffff", "#fde68a", on(look.accent2)] : [on(look.accent), on(look.accent2)];
    case "leaves": return [on("#65a30d"), on("#ca8a04"), on("#c2410c")];
    case "confetti": return [on(look.accent), on(look.accent2), on("#f59e0b"), on("#10b981"), on("#3b82f6")];
    default: return [on(look.accent), on(look.accent2)];
  }
}

/* Something drifting behind the cards. Takes no clicks, never prints, and stands still for people
   who turned motion off. One canvas, at most 160 small shapes. */
const Bits = (() => {
  let key = "", stop = null;
  function start(el, effect, power, colors) {
    const g = el.getContext("2d");
    if (!g) return () => {};
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, last = 0, bits = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const make = anywhere => {
      const up = effect === "embers" || effect === "bubbles";
      const r = effect === "bubbles" ? rnd(4, 14) : effect === "stars" ? rnd(0.6, 2) : effect === "embers" ? rnd(1, 3) : effect === "snow" ? rnd(1.2, 3.8) : rnd(3, 6);
      return {
        x: rnd(0, w), y: anywhere ? rnd(0, h) : up ? h + 20 : -20, r,
        vx: rnd(-10, 10), vy: (up ? -1 : 1) * (effect === "stars" ? 0 : rnd(14, 46)),
        a: rnd(0, 6.28), spin: rnd(-1.5, 1.5), t: rnd(0, 10), c: colors[Math.floor(Math.random() * colors.length)],
      };
    };
    const draw = dt => {
      g.clearRect(0, 0, w, h);
      bits.forEach((b, i) => {
        b.t += dt; b.a += b.spin * dt;
        b.x += (b.vx + Math.sin(b.t * 1.3 + i) * 14) * dt; b.y += b.vy * dt;
        if (b.y < -30 || b.y > h + 30 || b.x < -30 || b.x > w + 30) bits[i] = b = make(false);
        g.save();
        g.translate(b.x, b.y);
        g.fillStyle = g.strokeStyle = b.c;
        if (effect === "bubbles") {
          g.globalAlpha = 0.45; g.lineWidth = 1.3;
          g.beginPath(); g.arc(0, 0, b.r, 0, 6.29); g.stroke();
          g.beginPath(); g.arc(-b.r * 0.35, -b.r * 0.35, b.r * 0.18, 0, 6.29); g.fill();
        } else if (effect === "confetti") {
          g.globalAlpha = 0.75; g.rotate(b.a); g.scale(1, Math.abs(Math.cos(b.t * 2)) + 0.15);
          g.fillRect(-b.r, -b.r / 2, b.r * 2, b.r);
        } else if (effect === "leaves") {
          g.globalAlpha = 0.6; g.rotate(b.a);
          g.beginPath(); g.ellipse(0, 0, b.r * 1.5, b.r * 0.6, 0, 0, 6.29); g.fill();
        } else {
          g.globalAlpha = effect === "stars" ? 0.25 + 0.65 * Math.abs(Math.sin(b.t * 0.8 + i))
            : effect === "embers" ? Math.max(0.1, Math.min(0.9, b.y / h + 0.15)) * (0.6 + 0.4 * Math.sin(b.t * 6)) : 0.75;
          g.beginPath(); g.arc(0, 0, b.r, 0, 6.29); g.fill();
        }
        g.restore();
      });
    };
    const size = () => {
      const box = el.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (Math.round(box.width) === Math.round(w) && Math.round(box.height) === Math.round(h)) return;
      w = box.width; h = box.height;
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(160, Math.round((w * h) / 1300000 * 1.6 * power));
      bits = Array.from({ length: Math.max(8, n) }, () => make(true));
      if (still) draw(0);
    };
    const frame = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (still || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", run);
    size(); run();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); document.removeEventListener("visibilitychange", run); };
  }
  return {
    set(el, effect, power, colors) {
      const k = effect === "none" ? "" : effect + "|" + power + "|" + colors.join();
      if (k === key) return;
      key = k;
      if (stop) { stop(); stop = null; }
      if (k) stop = start(el, effect, power, colors);
      else { const g = el.getContext("2d"); if (g) g.clearRect(0, 0, el.width, el.height); }
    },
    off() { if (stop) { stop(); stop = null; } key = ""; },
  };
})();

function applyBackdrop(look, themed) {
  let el = document.getElementById("lk-backdrop");
  if (!themed || !backdropOn(look) || !document.body) { Bits.off(); if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement("div");
    el.id = "lk-backdrop"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = "<i></i><canvas></canvas>";
    document.body.appendChild(el);
  }
  const P = palette(look);
  el.firstChild.style.backgroundImage = patternImage(look.pattern, look, P) || "none";
  el.lastChild.style.display = look.effect === "none" ? "none" : "";
  Bits.set(el.lastChild, look.effect, look.effectPower, look.effect === "none" ? [] : effectColors(look, P));
}

/* ================================================================ putting it on the page */
const STYLE_ID = "tm-look";
function loadFonts(names) {
  for (const name of new Set(names)) {
    const font = fontOf(name);
    if (!font.stack) continue;
    const id = `lk-font-${name.replace(/\s+/g, "-")}`;
    if (document.getElementById(id)) continue;
    const l = document.createElement("link");
    l.id = id; l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${name.replace(/\s+/g, "+")}:wght@${font.weights}&display=swap`;
    document.head.appendChild(l);
  }
}

function applyLook(look) {
  const root = document.documentElement;
  const themed = !sameLook(look, CLASSIC);
  let el = document.getElementById(STYLE_ID);
  if (themed && !el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    document.head.appendChild(el);
  }
  if (el) el.textContent = lookCss(look);
  const P = themed ? palette(look) : null;
  if (themed) {
    root.setAttribute("data-look", "");
    root.setAttribute("data-theme", P.dark ? "dark" : "light");
    // the accent picked in Settings → Appearance sits on the page itself; the theme's colors take over
    ["--cobalt", "--cobalt-soft", "--knot", "--knot-soft"].forEach(k => root.style.removeProperty(k));
    loadFonts([look.font, look.heading]);
  } else if (root.hasAttribute("data-look")) {
    root.removeAttribute("data-look"); root.removeAttribute("data-theme");
    // back to Settings → Appearance (Light / Dark and accent), app.js
    if (host.applyPrefs) { try { host.applyPrefs(); } catch (e) { /* ok: the app isn't started yet; it applies its own settings when it does */ } }
  }
  applyBackdrop(look, themed);
  // phone status bar icons, and the browser / iPhone frame colors that follow the bars at the screen's edges (app.js)
  if (host.applyBars) { try { host.applyBars(); } catch (e) { /* ok: not in the phone app */ } }
  if (host.queueEdges) { try { host.queueEdges(); } catch (e) { /* ok: the page isn't drawn yet */ } }
}

/* Same, with the new look spreading out in a circle from where the person clicked. */
function applyLookAnimated(look, from) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { applyLook(look); return; }
  const x = from ? from.x : window.innerWidth / 2, y = from ? from.y : window.innerHeight / 2;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const root = document.documentElement;
  root.classList.add("lk-vt");
  let t;
  // the current look, not the one this click asked for: a quicker click may already have changed it, and an
  // animation that was cut short still runs this step (late), which must not bring back an older look
  try { t = document.startViewTransition(() => applyLook(state.look)); }
  catch (e) { /* ok: the browser refused the animation; the look itself goes on */ root.classList.remove("lk-vt"); applyLook(state.look); return; }
  t.finished.catch(() => { /* ok: the next click cut the animation short; the look itself is on */ }).then(() => root.classList.remove("lk-vt"));
  t.ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 480, easing: "cubic-bezier(.22,.8,.3,1)", pseudoElement: "::view-transition-new(root)" });
  }).catch(() => { /* ok: hidden tab or a faster click; the look itself is on */ });
}

/* ================================================================ the signed-in person's look */
/* What the app lends the studio (app.js keeps its own functions private): applyPrefs, applyBars, queueEdges, render, save(path, data). */
const host = {};
const state = { userId: null, cloud: false, look: { ...CLASSIC }, saved: [], undo: [], redo: [], sync: "saved" };   // sync: saved | saving | device
const LAST = "concept:look.last";
const keyOf = id => `concept:look.${id}`;
const docPath = id => `data/users/${id}/look`;   // only its owner can read or write it (database rules); deleted with the account
function readLocal(id) {
  try {
    const v = JSON.parse(localStorage.getItem(keyOf(id)) || "null");
    return v ? { look: cleanLook(v.look), saved: cleanSaved(v.saved), dirty: v.dirty === true } : null;
  } catch (e) { /* ok: storage blocked or unreadable; the cloud copy is used */ return null; }
}
function writeLocal(dirty) {
  if (!state.userId) return;
  try { localStorage.setItem(keyOf(state.userId), JSON.stringify({ look: state.look, saved: state.saved, dirty })); }
  catch (e) { /* ok: storage blocked; the cloud still has it */ }
}
const report = (e, where) => { try { console.warn("[look]", where, e); } catch (x) { /* ok: no console */ } };

let timer = 0, version = 0;
function queueSave() {
  version++;
  writeLocal(state.cloud);
  if (!state.cloud) return;
  state.sync = "saving";
  clearTimeout(timer);
  timer = setTimeout(push, 700);
}
async function push() {
  const id = state.userId, v = version;
  if (!id || !state.cloud || !host.save) return;
  let error = null;
  try { await host.save(docPath(id), { look: state.look, saved: state.saved }); }
  catch (e) { /* ok: no connection; kept on the device and sent later */ error = e; }
  if (state.userId !== id) return;
  if (error) {
    if (navigator.onLine) report(error, "save");
    state.sync = "device"; paintHead();
    return;
  }
  if (v === version) { writeLocal(false); state.sync = "saved"; paintHead(); }
}
window.addEventListener("online", () => { if (state.sync === "device") { state.sync = "saving"; paintHead(); push(); } });

/* Before the first paint: the look of whoever was last signed in here, so the page doesn't flash. */
function boot() {
  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const again = () => { if (state.look.mode === "auto") { applyLook(state.look); paint(); } };
    if (mq.addEventListener) mq.addEventListener("change", again); else if (mq.addListener) mq.addListener(again);
  }
  try {
    const id = localStorage.getItem(LAST);
    const l = id ? readLocal(id) : null;
    if (l) { state.look = l.look; applyLook(l.look); }
  } catch (e) { /* ok: storage blocked; the classic look shows until the person's is read */ }
}

/* Called once someone is signed in (app.js loadPins). cloud: the live database (not the example data). */
function bind(id, cloud, lend) {
  if (lend) Object.assign(host, lend);
  if (!id) return;
  if (state.userId === id) return;
  const local = readLocal(id);
  Object.assign(state, { userId: id, cloud: !!cloud, look: local ? local.look : { ...CLASSIC }, saved: local ? local.saved : [], undo: [], redo: [], sync: "saved" });
  applyLook(state.look);
  try { localStorage.setItem(LAST, id); } catch (e) { /* ok: storage blocked; only the no-flash start is lost */ }
  // a change made offline last time goes up now; the copy from the cloud arrives through fromCloud
  if (state.cloud && local && local.dirty) { state.sync = "saving"; push(); }
}
/* The person's saved look as the database has it (app.js passes every new copy: this device's own saves
   come back here too, and so do changes made on their other devices). */
function fromCloud(doc) {
  if (!state.userId || !state.cloud || !doc) return;
  if (state.sync !== "saved") return;   // a change of this device's is on its way: that one wins
  const look = cleanLook(doc.look), saved = cleanSaved(doc.saved);
  const changed = !sameLook(look, state.look);
  const listChanged = JSON.stringify(saved) !== JSON.stringify(state.saved);
  if (!changed && !listChanged) return;
  state.look = look; state.saved = saved;
  if (changed) { state.undo = []; state.redo = []; applyLook(look); }
  writeLocal(false);
  paint();
}

/* ---- actions ---- */
let dragStart = null, dragTimer = 0;
const UNDO_MAX = 60;
/* Try a look. animate: spread it from the click. drag: one of many steps of a slider (one undo step). */
function changeLook(next, o = {}) {
  const look = cleanLook({ ...state.look, ...next });
  if (sameLook(look, state.look)) return;
  if (!o.drag || !dragStart) state.undo = [...state.undo, state.look].slice(-UNDO_MAX);
  clearTimeout(dragTimer);
  dragStart = o.drag ? dragStart || state.look : null;
  if (o.drag) dragTimer = setTimeout(() => { dragStart = null; }, 600);
  state.look = look; state.redo = [];
  if (o.animate) applyLookAnimated(look, o.from); else applyLook(look);
  queueSave();
}
function undoLook() {
  const prev = state.undo[state.undo.length - 1];
  if (!prev) return;
  dragStart = null;
  state.undo = state.undo.slice(0, -1); state.redo = [...state.redo, state.look]; state.look = prev;
  applyLook(prev); queueSave();
}
function redoLook() {
  const next = state.redo[state.redo.length - 1];
  if (!next) return;
  dragStart = null;
  state.redo = state.redo.slice(0, -1); state.undo = [...state.undo, state.look]; state.look = next;
  applyLook(next); queueSave();
}
const newId = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
function keepLook(name) {
  if (state.saved.length >= MAX_SAVED) return false;
  state.saved = [{ id: newId(), name: String(name).trim().slice(0, 40) || "My theme", look: state.look }, ...state.saved];
  queueSave();
  return true;
}
function dropLook(id) { state.saved = state.saved.filter(s => s.id !== id); queueSave(); }

/* ================================================================ the studio */
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  palette: ic('<circle cx="13.5" cy="6.5" r=".6"/><circle cx="17.5" cy="10.5" r=".6"/><circle cx="8.5" cy="7.5" r=".6"/><circle cx="6.5" cy="12.5" r=".6"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.6-1.6H16c3 0 6-2.5 6-5.6C22 6 17.5 2 12 2z"/>'),
  undo: ic('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: ic('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  reset: ic('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
  x: ic('<path d="M18 6 6 18M6 6l12 12"/>'),
  dice: ic('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r=".7"/><circle cx="16" cy="16" r=".7"/><circle cx="12" cy="12" r=".7"/><circle cx="16" cy="8" r=".7"/><circle cx="8" cy="16" r=".7"/>'),
  lock: ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  unlock: ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>'),
  check: ic('<path d="M20 6 9 17l-5-5"/>'),
  themes: ic('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  fonts: ic('<path d="M4 7V4h16v3M9 20h6M12 4v16"/>'),
  shape: ic('<circle cx="7" cy="17" r="4"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M12 3l4.5 7h-9z"/>'),
  magic: ic('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15v4M17 17h4M5 3v3M3.5 4.5h3"/>'),
  heart: ic('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: ic('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>'),
  device: ic('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'),
  copy: ic('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
  trash: ic('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
};

document.head.insertAdjacentHTML("beforeend", `<style>
#lk-backdrop { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
#lk-backdrop > i, #lk-backdrop > canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
html.lk-vt::view-transition-old(root), html.lk-vt::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
.lk { --card: var(--surface); --line: var(--rule); --soft: var(--fill); --btn: var(--cobalt); --btn-ink: #fff; --accent: var(--cobalt);
  position: fixed; z-index: 150; font-family: var(--f-body); left: 0; right: 0; bottom: 0; height: 68vh; height: 68dvh; display: flex; flex-direction: column;
  background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 20px 20px 0 0; outline: none;
  box-shadow: 0 -8px 40px rgba(15,23,42,.28); animation: lk-up .2s ease-out; font-size: 14px; }
@keyframes lk-up { from { transform: translateY(24px); opacity: 0; } }
@keyframes lk-in { from { transform: translateX(16px); opacity: 0; } }
@media (min-width: 640px) {
  .lk { left: auto; top: 12px; right: 12px; bottom: 12px; width: 400px; height: auto; border-radius: 20px;
    box-shadow: 0 16px 60px rgba(15,23,42,.35); animation: lk-in .18s ease-out; }
}
@media (prefers-reduced-motion: reduce) { .lk { animation: none; } }
@media print { .lk, #lk-backdrop { display: none !important; } }
.lk button { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; }
.lk-head { flex: none; display: flex; align-items: center; gap: 2px; padding: 12px 10px 0 16px; }
.lk-head > div { flex: 1; min-width: 0; }
.lk-head h2 { margin: 0; font-size: 16px; font-weight: 600; color: var(--ink); }
.lk-head p { margin: 1px 0 0; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lk-tool { flex: none; width: 38px; height: 38px; padding: 0; border: 0; border-radius: 10px; background: transparent; color: var(--muted);
  display: inline-flex; align-items: center; justify-content: center; }
.lk-tool svg { width: 19px; height: 19px; }
.lk-tool:disabled { opacity: .35; cursor: default; }
@media (hover: hover) { .lk-tool:not(:disabled):hover { background: var(--soft); color: var(--ink); } }
.lk-roll { flex: none; padding: 12px 16px 0; }
.lk-roll > button { width: 100%; height: 46px; border: 0; border-radius: 14px; color: #fff !important; font-weight: 600; font-size: 15px;
  display: flex; align-items: center; justify-content: center; gap: 8px; background: linear-gradient(100deg,#6d28d9,#be185d 50%,#b45309);
  box-shadow: 0 4px 14px rgba(109,40,217,.3); }
.lk-roll > button svg { width: 21px; height: 21px; transition: transform .5s; }
.lk-locks { display: flex; align-items: center; gap: 6px; margin-top: 8px; font-size: 12px; color: var(--muted); }
.lk-locks button { flex: 1; min-width: 0; height: 30px; padding: 0 4px; border: 1px solid var(--line); border-radius: 999px; background: transparent;
  color: var(--muted); font-weight: 500; display: inline-flex; align-items: center; justify-content: center; gap: 4px; }
.lk-locks button svg { width: 12px; height: 12px; flex: none; }
.lk-locks button[aria-pressed=true] { border-color: var(--ink); background: var(--soft); color: var(--ink); }
.lk-tabs { flex: none; display: grid; grid-template-columns: repeat(6, 1fr); margin-top: 12px; padding: 0 8px; border-bottom: 1px solid var(--line); }
.lk-tabs button { margin-bottom: -1px; padding: 4px 0 6px; border: 0; border-bottom: 2px solid transparent; border-radius: 0; background: transparent;
  color: var(--muted); font-size: 11px; font-weight: 500; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.lk-tabs button svg { width: 19px; height: 19px; }
.lk-tabs button[aria-selected=true] { border-bottom-color: var(--ink); color: var(--ink); }
.lk-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
  padding: 16px 16px max(16px, env(safe-area-inset-bottom)); }
.lk-body section + section, .lk-body .lk-gap { margin-top: 20px; }
.lk-body h3 { margin: 0 0 8px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); font-family: inherit; }
.lk-grid { display: grid; gap: 10px; }
.lk-g2 { grid-template-columns: repeat(2, 1fr); } .lk-g3 { grid-template-columns: repeat(3, 1fr); gap: 8px; }
.lk-g4 { grid-template-columns: repeat(4, 1fr); } .lk-g5 { grid-template-columns: repeat(5, 1fr); gap: 8px; }
.lk-tile { display: block; width: 100%; padding: 0; overflow: hidden; text-align: left; border: 2px solid var(--line); border-radius: 12px; background: transparent; }
.lk-tile[aria-pressed=true] { border-color: var(--ink); }
.lk-tile > b { display: flex; align-items: center; justify-content: space-between; gap: 4px; padding: 6px 8px; font-size: 12px; font-weight: 500; color: var(--ink); }
.lk-tile > b span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lk-tile > b svg { width: 14px; height: 14px; flex: none; }
.lk-pic { display: block; height: 56px; }
.lk-mini { display: flex; flex-direction: column; height: 84px; overflow: hidden; }
.lk-mini-top { flex: none; height: 14px; display: flex; align-items: center; gap: 4px; padding: 0 6px; }
.lk-mini-top i { display: block; height: 4px; width: 26%; border-radius: 9px; opacity: .9; }
.lk-mini-top i + i { width: 6px; height: 6px; margin-left: auto; border-radius: 50%; }
.lk-mini-body { flex: 1; min-height: 0; display: flex; gap: 6px; padding: 6px 7px; }
.lk-mini-body > b { font-size: 14px; line-height: 1; font-weight: 700; }
.lk-mini-card { flex: 1; min-width: 0; display: block; padding: 6px; }
.lk-mini-card i { display: block; height: 4px; width: 75%; border-radius: 9px; margin-bottom: 5px; }
.lk-mini-card span { display: flex; align-items: center; gap: 4px; }
.lk-mini-card span i { margin: 0; height: 10px; width: 28px; }
.lk-mini-card span i + i { width: 10px; border-radius: 50%; }
.lk-mini-tab { flex: none; height: 9px; margin: 0 22% 5px; border-radius: 9px; }
.lk-seg { display: grid; gap: 4px; padding: 4px; border-radius: 12px; background: var(--soft); }
.lk-seg button { height: 40px; padding: 0 4px; border: 0; border-radius: 9px; background: transparent; color: var(--muted); font-size: 12.5px; font-weight: 500;
  display: flex; align-items: center; justify-content: center; gap: 6px; }
.lk-seg button svg { width: 16px; height: 16px; flex: none; }
.lk-seg button[aria-pressed=true] { background: var(--card); color: var(--ink); box-shadow: 0 1px 3px rgba(0,0,0,.18); }
.lk-sw { display: grid; grid-template-columns: repeat(9, 1fr); gap: 6px; }
.lk-sw button { aspect-ratio: 1; padding: 0; border: 0; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); color: #fff !important;
  display: flex; align-items: center; justify-content: center; }
.lk-sw button svg { width: 15px; height: 15px; stroke-width: 3; }
.lk-any { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
.lk-any label { position: relative; flex: 1; min-width: 0; height: 40px; display: flex; align-items: center; gap: 8px; padding: 0 12px 0 6px; overflow: hidden;
  border: 1px solid var(--line); border-radius: 10px; font-size: 12.5px; font-weight: 500; color: var(--ink); cursor: pointer; }
.lk-any label i { flex: none; width: 28px; height: 28px; border-radius: 7px; background: conic-gradient(#ef4444,#f59e0b,#84cc16,#10b981,#06b6d4,#3b82f6,#8b5cf6,#ec4899,#ef4444); }
.lk-any input[type=color] { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; padding: 0; border: 0; }
.lk-any > i { flex: none; width: 40px; height: 40px; border-radius: 10px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); }
.lk .lk-in { height: 40px; min-height: 40px; padding: 0 10px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); color: var(--ink); font-size: 14px; min-width: 0; }
.lk .lk-in.hex { flex: none; width: 92px; font-family: ui-monospace, Menlo, Consolas, monospace; }
.lk-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.lk-chip { height: 34px; padding: 0 12px 0 6px; border: 1px solid var(--line); border-radius: 999px; background: transparent; font-size: 12.5px; color: var(--ink);
  display: inline-flex; align-items: center; gap: 6px; }
.lk-chip i { width: 20px; height: 20px; border-radius: 50%; }
.lk-pill { height: 40px; padding: 0 16px; border: 2px solid var(--line); border-radius: 999px; background: transparent; font-size: 14px; font-weight: 500; color: var(--muted); }
.lk-pill[aria-pressed=true] { border-color: var(--ink); background: var(--soft); color: var(--ink); }
.lk-range { display: block; margin-top: 12px; }
.lk-range span { display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 12.5px; font-weight: 500; color: var(--ink); }
.lk-range span b { font-weight: 400; color: var(--muted); font-variant-numeric: tabular-nums; }
.lk-range input { display: block; width: 100%; height: 28px; margin: 0; accent-color: var(--accent); cursor: pointer; }
.lk-opt { padding: 0; border: 0; background: transparent; text-align: center; }
.lk-opt > i { display: block; height: 52px; border-radius: 10px; box-shadow: 0 0 0 2px var(--line); }
.lk-opt[aria-pressed=true] > i { box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--ink); }
.lk-opt > span { display: block; margin-top: 7px; font-size: 11px; font-weight: 500; color: var(--muted); }
.lk-btnopt { height: 44px; border: 0; border-radius: 10px; color: #fff !important; font-size: 14px; font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 6px; }
.lk-btnopt svg { width: 16px; height: 16px; }
.lk-btnopt[aria-pressed=true] { box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--ink); }
.lk-corner { height: 48px; padding: 0; border: 2px solid var(--line); background: var(--soft); }
.lk-corner[aria-pressed=true] { border-color: var(--ink); }
.lk-font { position: relative; padding: 8px 12px; text-align: left; overflow: hidden; border: 2px solid var(--line); border-radius: 12px; background: transparent; }
.lk-font[aria-pressed=true] { border-color: var(--ink); background: var(--soft); }
.lk-font b { display: block; font-size: 17px; line-height: 1.25; font-weight: 400; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lk-font small { display: block; margin-top: 2px; font-size: 11px; color: var(--muted); font-family: Roboto, -apple-system, system-ui, sans-serif; }
.lk-font svg { position: absolute; right: 8px; top: 8px; width: 15px; height: 15px; }
.lk-row { display: flex; gap: 8px; }
.lk-row .lk-in { flex: 1; }
.lk-act { flex: none; height: 40px; padding: 0 16px; border: 1px solid var(--line); border-radius: 10px; background: transparent; color: var(--ink); font-size: 14px; font-weight: 500;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.lk-act svg { width: 16px; height: 16px; }
.lk-act.main { border-color: transparent; background: var(--btn); color: var(--btn-ink); }
.lk-act.wide { width: 100%; }
.lk-act:disabled { opacity: .5; cursor: default; }
.lk-none { margin: 0; padding: 22px 16px; border: 2px dashed var(--line); border-radius: 12px; text-align: center; font-size: 14px; color: var(--muted); }
.lk-saved { position: relative; }
.lk-saved .lk-del { position: absolute; right: 6px; top: 6px; width: 30px; height: 30px; padding: 0; border: 1px solid var(--line); border-radius: 50%;
  background: var(--card); color: var(--muted); display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 3px rgba(0,0,0,.18); }
.lk-saved .lk-del svg { width: 14px; height: 14px; }
</style>`);

const TABS = [["themes", "Themes"], ["colors", "Colors"], ["fonts", "Fonts"], ["shape", "Shape"], ["magic", "Magic"], ["mine", "Mine"]];
const ui = { el: null, tab: "themes", which: "font", locks: { colors: false, fonts: false, shape: false, background: false }, spin: 0, flash: "", flashTimer: 0, before: null, down: false, pending: false };
const attr = o => esc(JSON.stringify(o));
const on = b => `aria-pressed="${b ? "true" : "false"}"`;

/* A small picture of the app in a look. */
function mini(look) {
  const P = palette(look);
  const r = n => `${Math.min(9, (n * look.round) / 100)}px`;
  const barBg = P.bar ? (P.bar.length > 1 ? `linear-gradient(100deg,${P.bar[0]},${P.bar[1]})` : P.bar[0]) : "transparent";
  const barInk = P.bar ? "#fff" : P.ink;
  const pat = patternImage(look.pattern, look, P);
  return `<span class="lk-mini" aria-hidden="true" style="${esc(`background-color:${P.canvas};${pat ? `background-image:${pat}` : ""}`)}">
    <span class="lk-mini-top" style="background:${barBg}"><i style="background:${barInk}"></i><i style="background:${barInk}"></i></span>
    <span class="lk-mini-body">
      <b style="${esc(`color:${P.ink};font-family:${stackOf(look.heading)}`)}">Aa</b>
      <span class="lk-mini-card" style="background:${P.surface};border-radius:${r(6)};border:1px solid ${P.line}">
        <i style="background:${P.muted};opacity:.55"></i>
        <span><i style="border-radius:${r(4)};background:${look.button === "gradient" ? `linear-gradient(100deg,${P.solid},${P.solid2})` : P.solid}"></i><i style="background:${P.solid2}"></i></span>
      </span>
    </span>
    <span class="lk-mini-tab" style="background:${P.bar ? barBg : P.surface};${P.bar ? "" : `box-shadow:0 0 0 1px ${P.line}`}"></span>
  </span>`;
}
const tile = (label, pressed, data, pic) => `<button type="button" class="lk-tile" ${on(pressed)} ${data}>${pic}<b><span>${esc(label)}</span>${pressed ? IC.check : ""}</b></button>`;
const range = (key, label, value, [min, max], show) => `<label class="lk-range"><span>${label}<b data-val="${key}">${esc(show(value))}</b></span>
  <input type="range" min="${min}" max="${max}" value="${value}" data-range="${key}" aria-label="${esc(label)}"></label>`;
const pct = n => `${n}%`;
const roundName = n => (n === 0 ? "Square" : n < 70 ? "Crisp" : n < 125 ? "Normal" : n < 170 ? "Round" : "Bubbly");
const SHOW = { tint: pct, patternPower: pct, effectPower: pct, round: roundName };

function tabThemes(look) {
  return ["Light", "Dark", "Wild"].map(g => `<section><h3>${g}</h3><div class="lk-grid lk-g2">
    ${PRESETS.filter(x => x.group === g).map(x => tile(x.name, sameLook(x.look, look), `data-preset="${x.id}"`, mini(x.look))).join("")}
  </div></section>`).join("");
}

const SWATCHES = ["#1a73e8", "#c62828", "#e8590c", "#b45309", "#a16207", "#4d7c0f", "#15803d", "#047857", "#0f766e", "#0e7490", "#0369a1", "#3b424e", "#4338ca", "#7c3aed", "#a21caf", "#be185d", "#e11d48", "#7c4a1e"];
function colorPick(key, label, value) {
  return `<div class="lk-sw">${SWATCHES.map(c => `<button type="button" aria-label="${label} ${c}" ${on(value === c)} data-set="${attr({ [key]: c })}" style="background:${c}">${value === c ? IC.check : ""}</button>`).join("")}</div>
  <div class="lk-any">
    <label><i></i>Any color<input type="color" value="${value}" data-color="${key}" aria-label="${label}: any color"></label>
    <i data-chip="${key}" style="background:${value}"></i>
    <input type="text" class="lk-in hex" value="${value}" maxlength="7" data-hex="${key}" aria-label="${label} code" spellcheck="false" autocomplete="off" autocapitalize="off">
  </div>`;
}
const BAR_LABEL = { plain: "Plain", color: "Color", gradient: "Two colors", deep: "Deep", black: "Black" };
function tabColors(look) {
  const P = palette(look);
  // colors that go together with the main color, by the color wheel
  const a = hexToLch(look.accent);
  const turn = d => lchToHex({ l: Math.min(0.6, Math.max(0.45, a.l)), c: Math.max(0.12, a.c), h: a.h + d });
  const pairs = [["Neighbors", 35], ["Other neighbors", -35], ["Triangle", 120], ["Opposite", 180]];
  const modes = [["light", "Light", IC.sun], ["dark", "Dark", IC.moon], ["auto", "Like my device", IC.device]];
  return `<section><h3>Light or dark</h3><div class="lk-seg" style="grid-template-columns:1fr 1fr 1.5fr">
      ${modes.map(([k, l, i]) => `<button type="button" ${on(look.mode === k)} data-set="${attr({ mode: k })}" data-anim>${i}${l}</button>`).join("")}</div></section>
    <section><h3>Main color</h3>${colorPick("accent", "Main color", look.accent)}</section>
    <section><h3>Second color</h3>${colorPick("accent2", "Second color", look.accent2)}
      <div class="lk-chips">${pairs.map(([label, d]) => { const c = turn(d); return `<button type="button" class="lk-chip" data-set="${attr({ accent2: c })}"><i style="background:linear-gradient(120deg,${look.accent} 50%,${c} 50%)"></i>${label}</button>`; }).join("")}</div></section>
    <section><h3>Background color</h3>${colorPick("base", "Background color", look.base)}
      ${range("tint", "How much color", look.tint, LIMITS.tint, pct)}</section>
    <section><h3>Top and bottom bars</h3><div class="lk-grid lk-g5">
      ${BARS.map(b => { const Q = palette({ ...look, bar: b }); const bg = Q.bar ? (Q.bar.length > 1 ? `linear-gradient(165deg,${Q.bar[0]},${Q.bar[1]})` : Q.bar[0]) : Q.canvas;
        return `<button type="button" class="lk-opt" ${on(look.bar === b)} data-set="${attr({ bar: b })}"><i style="background:${bg}"></i><span>${BAR_LABEL[b]}</span></button>`; }).join("")}</div></section>
    <section><h3>Buttons</h3><div class="lk-grid lk-g2">
      ${["solid", "gradient"].map(b => `<button type="button" class="lk-btnopt" ${on(look.button === b)} data-set="${attr({ button: b })}" style="background:${b === "gradient" ? `linear-gradient(100deg,${P.solid},${P.solid2})` : P.solid}">${look.button === b ? IC.check : ""}${b === "solid" ? "One color" : "Two colors"}</button>`).join("")}</div></section>`;
}

const KIND = [["sans", "Clean"], ["fun", "Playful"], ["serif", "Bookish"], ["mono", "Computer"]];
function tabFonts(look) {
  const which = ui.which;
  const list = FONTS.filter(x => which === "heading" || !x.headingOnly);
  return `<div class="lk-seg" style="grid-template-columns:1fr 1fr">
      ${[["font", "Text"], ["heading", "Titles"]].map(([k, l]) => `<button type="button" ${on(which === k)} data-which="${k}">${l}</button>`).join("")}</div>
    ${KIND.map(([k, label]) => {
      const fs = list.filter(x => x.kind === k);
      return fs.length ? `<section class="lk-gap"><h3>${label}</h3><div class="lk-grid lk-g2">
        ${fs.map(x => `<button type="button" class="lk-font" ${on(look[which] === x.name)} data-font="${esc(x.name)}">
          <b style="${esc(`font-family:${stackOf(x.name)}`)}">Task Message</b><small>${esc(x.name)}</small>${look[which] === x.name ? IC.check : ""}</button>`).join("")}
      </div></section>` : "";
    }).join("")}`;
}

const SHADOW_LABEL = { flat: "Flat", soft: "Soft", deep: "Floating", glow: "Glow" };
function tabShape(look) {
  const P = palette(look);
  const shadow = { flat: "none", soft: "0 1px 3px rgba(0,0,0,.18)", deep: "0 10px 22px -6px rgba(0,0,0,.4)", glow: `0 0 18px ${alpha(look.accent, 0.6)}` };
  const shapes = patternImage("shapes", { ...look, patternPower: 90 }, P);
  return `<section><h3>Corners</h3><div class="lk-grid lk-g5">
      ${[0, 50, 100, 150, 200].map(n => `<button type="button" class="lk-corner" aria-label="${roundName(n)}" ${on(look.round === n)} data-set="${attr({ round: n })}" style="border-radius:${n / 10}px"></button>`).join("")}</div>
      ${range("round", "Fine-tune", look.round, LIMITS.round, roundName)}</section>
    <section><h3>Shadows</h3><div class="lk-grid lk-g4">
      ${SHADOWS.map(s => `<button type="button" class="lk-opt" ${on(look.shadow === s)} data-set="${attr({ shadow: s })}"><i style="height:48px;background:${P.surface};box-shadow:${shadow[s]}, 0 0 0 2px ${look.shadow === s ? P.ink : P.line}"></i><span>${SHADOW_LABEL[s]}</span></button>`).join("")}</div></section>
    <section><h3>Cards</h3><div class="lk-grid lk-g2">
      ${["solid", "glass"].map(c => tile(c === "solid" ? "Solid" : "See-through", look.card === c, `data-set="${attr({ card: c })}"`,
        `<span class="lk-pic" aria-hidden="true" style="${esc(`height:64px;padding:12px;background-color:${P.canvas};background-image:${shapes}`)}"><span style="display:block;height:100%;border-radius:8px;border:1px solid ${P.line};background:${c === "glass" ? alpha(P.surface, 0.8) : P.surface}"></span></span>`)).join("")}</div></section>`;
}

const PATTERN_LABEL = { none: "Plain", dots: "Dots", grid: "Grid", diagonal: "Stripes", waves: "Waves", rings: "Rings", hex: "Honeycomb", plus: "Plus", shapes: "Shapes", flames: "Flames", aurora: "Northern lights", sunrise: "Sunrise" };
const EFFECT_LABEL = { none: "Nothing", embers: "Embers", snow: "Snow", bubbles: "Bubbles", stars: "Stars", leaves: "Leaves", confetti: "Confetti" };
function tabMagic(look) {
  const P = palette(look);
  return `<section><h3>Pattern behind the page</h3><div class="lk-grid lk-g3">
      ${PATTERNS.map(x => { const img = patternImage(x, { ...look, patternPower: 80 }, P);
        return tile(PATTERN_LABEL[x], look.pattern === x, `data-set="${attr({ pattern: x })}"`, `<span class="lk-pic" aria-hidden="true" style="${esc(`background-color:${P.canvas};${img ? `background-image:${img}` : ""}`)}"></span>`); }).join("")}</div>
      ${look.pattern !== "none" ? range("patternPower", "How strong", look.patternPower, LIMITS.power, pct) : ""}</section>
    <section><h3>Floating around</h3><div class="lk-chips" style="margin-top:0;gap:8px">
      ${EFFECTS.map(x => `<button type="button" class="lk-pill" ${on(look.effect === x)} data-set="${attr({ effect: x })}">${EFFECT_LABEL[x]}</button>`).join("")}</div>
      ${look.effect !== "none" ? range("effectPower", "How much", look.effectPower, LIMITS.power, pct) : ""}</section>`;
}

function tabMine(look) {
  return `<section><h3>Keep this theme</h3><form class="lk-row" data-form="keep">
      <input type="text" class="lk-in" name="name" maxlength="40" placeholder="Give it a name" aria-label="Theme name" autocomplete="off">
      <button type="submit" class="lk-act main">${IC.heart}Keep</button></form></section>
    <section><h3>My themes</h3>${state.saved.length === 0 ? `<p class="lk-none">Themes you keep show up here.</p>`
      : `<div class="lk-grid lk-g2">${state.saved.map(s => `<div class="lk-saved">${tile(s.name, sameLook(s.look, look), `data-saved="${esc(s.id)}"`, mini(s.look))}
          <button type="button" class="lk-del" data-drop="${esc(s.id)}" aria-label="Remove ${esc(s.name)}" title="Remove">${IC.trash}</button></div>`).join("")}</div>`}</section>
    <section><h3>Share with a friend</h3>
      <button type="button" class="lk-act wide" data-act="copy">${IC.copy}Copy my theme code</button>
      <form class="lk-row" data-form="code" style="margin-top:8px">
        <input type="text" class="lk-in" name="code" placeholder="Paste a code" aria-label="Theme code" spellcheck="false" autocomplete="off" autocapitalize="off">
        <button type="submit" class="lk-act">Try it</button></form></section>`;
}
const TAB_HTML = { themes: tabThemes, colors: tabColors, fonts: tabFonts, shape: tabShape, magic: tabMagic, mine: tabMine };
const TAB_ICON = { themes: IC.themes, colors: IC.palette, fonts: IC.fonts, shape: IC.shape, magic: IC.magic, mine: IC.heart };

/* a short message in the studio's own status line */
function say(text) {
  ui.flash = text;
  clearTimeout(ui.flashTimer);
  ui.flashTimer = setTimeout(() => { ui.flash = ""; paintHead(); }, 3000);
  paintHead();
}
function paintHead() {
  const el = ui.el;
  if (!el) return;
  el.querySelector("[data-status]").textContent = ui.flash || (state.sync === "saving" ? "Saving…"
    : state.sync === "device" ? "Saved on this device. Goes to your other devices when you're online."
    : state.cloud ? "Only you see it. Saves by itself." : "Only you see it. Saved on this device.");
  el.querySelector("[data-act=undo]").disabled = !state.undo.length;
  el.querySelector("[data-act=redo]").disabled = !state.redo.length;
  el.querySelector("[data-act=reset]").disabled = sameLook(state.look, CLASSIC);
}
function paint() {
  const el = ui.el;
  ui.pending = false;
  if (!el) return;
  paintHead();
  el.querySelectorAll("[data-lock]").forEach(b => { const k = b.dataset.lock; b.setAttribute("aria-pressed", ui.locks[k] ? "true" : "false"); b.firstChild.outerHTML = ui.locks[k] ? IC.lock : IC.unlock; });
  el.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === ui.tab ? "true" : "false"));
  const body = el.querySelector(".lk-body"), top = body.scrollTop;
  body.innerHTML = TAB_HTML[ui.tab](state.look);
  body.scrollTop = top;
  if (ui.tab === "themes") loadFonts(PRESETS.map(x => x.look.heading));
  if (ui.tab === "fonts") loadFonts(FONTS.map(x => x.name));
  if (ui.tab === "mine") loadFonts(state.saved.map(s => s.look.heading));
}
/* while a slider or the color picker is being dragged: only the small read-outs, so the drag isn't cut off */
function paintLive(key) {
  paintHead();
  const el = ui.el;
  if (!el) return;
  const v = el.querySelector(`[data-val="${key}"]`); if (v && SHOW[key]) v.textContent = SHOW[key](state.look[key]);
  const chip = el.querySelector(`[data-chip="${key}"]`); if (chip) chip.style.background = state.look[key];
  const hx = el.querySelector(`[data-hex="${key}"]`); if (hx && hx !== document.activeElement) hx.value = state.look[key];
  const col = el.querySelector(`[data-color="${key}"]`); if (col && col !== document.activeElement) col.value = state.look[key];
}

const at = (e, b) => {
  if (e.clientX || e.clientY) return { x: e.clientX, y: e.clientY };
  const r = b.getBoundingClientRect();   // opened with the keyboard
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

function onClick(e) {
  const b = e.target.closest("button");
  if (!b || !ui.el.contains(b)) return;
  const d = b.dataset;
  if (d.act === "close") return close();
  if (d.act === "undo") { undoLook(); return paint(); }
  if (d.act === "redo") { redoLook(); return paint(); }
  if (d.act === "reset") { changeLook(CLASSIC, { animate: true, from: at(e, b) }); return paint(); }
  if (d.act === "roll") {
    ui.spin++; b.querySelector("svg").style.transform = `rotate(${ui.spin * 360}deg)`;
    changeLook(surprise(state.look, ui.locks), { animate: true, from: at(e, b) });
    return paint();
  }
  if (d.act === "copy") {
    const code = toCode(state.look);
    (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject(new Error("no clipboard")))
      .then(() => say("Code copied. Send it to a friend."))
      .catch(() => { /* ok: the browser refused the clipboard; the code is put in the box to copy by hand */
        const box = ui.el.querySelector("[data-form=code] input"); if (box) { box.value = code; box.select(); }
        say("Couldn't copy by itself. The code is in the box: copy it from there.");
      });
    return;
  }
  if (d.lock) { ui.locks[d.lock] = !ui.locks[d.lock]; return paint(); }
  if (d.tab) { ui.tab = d.tab; paint(); ui.el.querySelector(".lk-body").scrollTop = 0; return; }
  if (d.which) { ui.which = d.which; return paint(); }
  if (d.preset) { const x = PRESETS.find(q => q.id === d.preset); if (x) changeLook(x.look, { animate: true, from: at(e, b) }); return paint(); }
  if (d.saved) { const s = state.saved.find(q => q.id === d.saved); if (s) changeLook(s.look, { animate: true, from: at(e, b) }); return paint(); }
  if (d.drop) { dropLook(d.drop); return paint(); }
  if (d.font) {
    // titles follow the text until they're given a font of their own
    changeLook(ui.which === "heading" ? { heading: d.font } : { font: d.font, ...(state.look.heading === state.look.font ? { heading: d.font } : {}) });
    return paint();
  }
  if (d.set) { changeLook(JSON.parse(d.set), "anim" in d ? { animate: true, from: at(e, b) } : {}); return paint(); }
}
function onInput(e) {
  const t = e.target, d = t.dataset;
  if (d.range) { changeLook({ [d.range]: Number(t.value) }, { drag: true }); return paintLive(d.range); }
  if (d.color) { changeLook({ [d.color]: t.value }, { drag: true }); return paintLive(d.color); }
  if (d.hex) {
    const v = t.value.trim(), h = v.startsWith("#") ? v : `#${v}`;
    if (isHex(h)) { changeLook({ [d.hex]: h.toLowerCase() }, { drag: true }); paintLive(d.hex); }
  }
}
/* the drag is over (slider let go, color picker closed, code box left): everything is drawn again.
   Not in the middle of a press: leaving the code box by tapping a button fires this between the
   finger going down and coming up, and drawing then would swap the button out from under the tap. */
function onChange(e) {
  const d = e.target.dataset;
  if (!(d.range || d.color || d.hex)) return;
  if (ui.down) ui.pending = true; else paint();
}
function onUp() {
  ui.down = false;
  if (ui.pending) setTimeout(() => { if (ui.pending && !ui.down) paint(); }, 0);
}
function onSubmit(e) {
  const form = e.target.closest("form");
  if (!form) return;
  e.preventDefault();
  if (form.dataset.form === "keep") {
    if (keepLook(form.elements.name.value)) { paint(); say("Theme kept."); }
    else say("You have 30 themes. Remove one first.");
  } else if (form.dataset.form === "code") {
    const l = fromCode(form.elements.code.value);
    if (!l) return say("That is not a theme code.");
    changeLook(l, { animate: true });
    paint();
  }
}
function onKey(e) {
  if (e.key !== "Escape" || !ui.el) return;
  // a window opened on top of the studio closes first
  if (document.querySelector("body > .overlay, body > .scrim")) return;
  close();
}

function open() {
  if (ui.el) return ui.el.focus();
  ui.before = document.activeElement;
  const el = ui.el = document.createElement("div");
  el.className = "lk"; el.tabIndex = -1;
  el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Theme studio");
  el.innerHTML = `
    <div class="lk-head">
      <div><h2>My theme</h2><p role="status" data-status></p></div>
      <button type="button" class="lk-tool" data-act="undo" aria-label="Undo" title="Undo">${IC.undo}</button>
      <button type="button" class="lk-tool" data-act="redo" aria-label="Redo" title="Redo">${IC.redo}</button>
      <button type="button" class="lk-tool" data-act="reset" aria-label="Back to the classic look" title="Back to the classic look">${IC.reset}</button>
      <button type="button" class="lk-tool" data-act="close" aria-label="Close" title="Close">${IC.x}</button>
    </div>
    <div class="lk-roll">
      <button type="button" data-act="roll">${IC.dice}Surprise me</button>
      <div class="lk-locks"><span>Keep my</span>
        ${[["colors", "colors"], ["fonts", "fonts"], ["shape", "shape"], ["background", "magic"]].map(([k, l]) => `<button type="button" data-lock="${k}" aria-pressed="false">${IC.unlock}${l}</button>`).join("")}
      </div>
    </div>
    <div class="lk-tabs" role="tablist" aria-label="Theme settings">
      ${TABS.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}">${TAB_ICON[k]}${l}</button>`).join("")}
    </div>
    <div class="lk-body" role="tabpanel"></div>`;
  el.addEventListener("click", onClick);
  el.addEventListener("input", onInput);
  el.addEventListener("change", onChange);
  el.addEventListener("submit", onSubmit);
  el.addEventListener("focusout", e => { if (e.target.dataset && e.target.dataset.hex) e.target.value = state.look[e.target.dataset.hex]; });
  el.addEventListener("pointerdown", () => { ui.down = true; }, true);
  window.addEventListener("pointerup", onUp, true);
  window.addEventListener("pointercancel", onUp, true);
  document.addEventListener("keydown", onKey);
  document.body.appendChild(el);
  paint();
  el.focus({ preventScroll: true });
}
function close() {
  if (!ui.el) return;
  document.removeEventListener("keydown", onKey);
  window.removeEventListener("pointerup", onUp, true);
  window.removeEventListener("pointercancel", onUp, true);
  ui.down = ui.pending = false;
  ui.el.remove(); ui.el = null;
  if (ui.before && ui.before.focus && document.contains(ui.before)) ui.before.focus({ preventScroll: true });
  ui.before = null;
  // Settings shows the theme's name and notes; draw it again (app.js)
  if (host.render) { try { host.render(); } catch (e) { /* ok: nothing to redraw yet */ } }
}

boot();
window.Look = {
  bind, fromCloud, open, close, icon: IC.palette,
  isOpen: () => !!ui.el,
  active: () => !sameLook(state.look, CLASSIC),          // a theme of the person's own is on
  isDark: () => isDark(state.look),
  reapply: () => applyLook(state.look),
  name: () => { const x = PRESETS.find(q => sameLook(q.look, state.look)) || state.saved.find(q => sameLook(q.look, state.look)); return x ? x.name : sameLook(state.look, CLASSIC) ? "" : "Your own"; },
  _test: { CLASSIC, PRESETS, FONTS, cleanLook, toCode, fromCode, palette, lookCss, contrast, surprise, state, changeLook },
};
})();
