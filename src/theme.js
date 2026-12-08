// Colour tokens for the whole site. Every page paints with the CSS variables
// these produce (--bg, --ink, --accent, … plus --on-* text colours), so the
// /palette page can recolour the site live and remember the choice.

export const TOKENS = [
  ["bg", "Background", "Page background"],
  ["panel", "Panel", "Cards, answer box"],
  ["term", "Terminal", "Chat area, visited steps"],
  ["ink", "Ink", "Body text and borders"],
  ["muted", "Muted", "Notes, source traces"],
  ["line", "Line", "Thin borders, empty pips"],
  ["accent", "Accent", "Links, prompt, active step"],
  ["signal", "Signal", "Labels, XIMING tag"],
  ["danger", "Danger", "Errors, blocked steps"],
  ["shadow", "Shadow", "Hard card shadow"],
];

export const PRESETS = [
  { id: "plain", label: "Plain", note: "White · blue links", v: { bg: "#ffffff", panel: "#ffffff", term: "#f5f7fa", ink: "#222222", muted: "#666666", line: "#e3e3e3", accent: "#1a5fb4", signal: "#a8500a", danger: "#b3261e", shadow: "#222222" } },
  { id: "white", label: "Paper Cobalt", note: "White · cobalt + rust", v: { bg: "#ffffff", panel: "#ffffff", term: "#fafaf7", ink: "#141414", muted: "#5f5f5a", line: "#dddcd6", accent: "#1d4ed8", signal: "#c2410c", danger: "#b3261e", shadow: "#141414" } },
  { id: "whitegreen", label: "Paper Ink Green", note: "White · dark green + ochre red", v: { bg: "#ffffff", panel: "#ffffff", term: "#f8faf8", ink: "#111816", muted: "#56605b", line: "#d9dfdc", accent: "#0f6b4f", signal: "#9a3412", danger: "#b3261e", shadow: "#111816" } },
  { id: "whitered", label: "Paper Vermilion", note: "White · vermilion + ultramarine", v: { bg: "#ffffff", panel: "#ffffff", term: "#fbfaf8", ink: "#161412", muted: "#5f5a55", line: "#e0ddd8", accent: "#c8261c", signal: "#27408b", danger: "#8f1d16", shadow: "#161412" } },
  { id: "moss", label: "Moss Amber", note: "Green-black · amber + mint", v: { bg: "#0f1412", panel: "#161e1b", term: "#0a0e0c", ink: "#e8e6df", muted: "#8f9a93", line: "#2c3833", accent: "#e8a33d", signal: "#7fd1ae", danger: "#ef6a55", shadow: "#050807" } },
  { id: "paper", label: "Rust Paper", note: "Warm paper · rust + dark green", v: { bg: "#f3efe6", panel: "#fbf8f1", term: "#fffdf8", ink: "#1d1d1b", muted: "#625d53", line: "#d6cfbf", accent: "#b8400e", signal: "#1f6f5c", danger: "#b3261e", shadow: "#1d1d1b" } },
  { id: "midnight", label: "Midnight", note: "Navy · cool blue + gold", v: { bg: "#0b1020", panel: "#121a30", term: "#080c18", ink: "#e6ecff", muted: "#8d99bb", line: "#26325a", accent: "#7aa2ff", signal: "#f2c14e", danger: "#ff6b6b", shadow: "#03050c" } },
  { id: "crt", label: "Amber CRT", note: "Monochrome · all amber", v: { bg: "#110c05", panel: "#1a130a", term: "#0c0803", ink: "#ffd08a", muted: "#b08a55", line: "#3d2c15", accent: "#ffb000", signal: "#ff7a3d", danger: "#ff4d3d", shadow: "#000000" } },
  { id: "fog", label: "Fog Cobalt", note: "Cool grey · cobalt + teal", v: { bg: "#eceff2", panel: "#ffffff", term: "#f7f9fb", ink: "#15181c", muted: "#5a636d", line: "#d0d6dd", accent: "#2453c0", signal: "#0d7a5f", danger: "#c62828", shadow: "#15181c" } },
  { id: "cherry", label: "Cherry Cola", note: "Dark maroon · cherry + cream", v: { bg: "#170d0f", panel: "#221316", term: "#110a0b", ink: "#f4e7e3", muted: "#ad908d", line: "#3d2428", accent: "#ff5a5f", signal: "#ffd166", danger: "#ff8a3d", shadow: "#060203" } },
  { id: "mono", label: "Black & White", note: "One accent only", v: { bg: "#ffffff", panel: "#ffffff", term: "#ffffff", ink: "#111111", muted: "#5e5e5e", line: "#d4d4d4", accent: "#111111", signal: "#c23c00", danger: "#d40000", shadow: "#111111" } },
  { id: "tea", label: "Matcha", note: "Warm white · matcha + ochre", v: { bg: "#eef0e4", panel: "#f8f9f1", term: "#fbfcf6", ink: "#1f261c", muted: "#5b6553", line: "#cdd4bd", accent: "#4a7a2c", signal: "#a5561e", danger: "#b3261e", shadow: "#1f261c" } },
];

export const DEFAULT_PALETTE = PRESETS[0].v;
export const STORAGE_KEY = "xt-palette";

const channel = (x) => {
  const c = x / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** WCAG relative luminance of a #rrggbb colour. */
export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Black or white text, whichever reads on `hex`. */
export const onOf = (hex) => (luminance(hex) > 0.18 ? "#141414" : "#ffffff");

/** The CSS variables for a palette, including text colours for filled areas. */
export function cssVars(v) {
  const vars = Object.fromEntries(TOKENS.map(([key]) => [`--${key}`, v[key]]));
  vars["--on-accent"] = onOf(v.accent);
  vars["--on-signal"] = onOf(v.signal);
  vars["--on-danger"] = onOf(v.danger);
  vars["--on-ink"] = onOf(v.ink);
  return vars;
}

export function applyPalette(v) {
  const style = document.documentElement.style;
  for (const [name, value] of Object.entries(cssVars(v))) style.setProperty(name, value);
}

const isPalette = (v) => v && TOKENS.every(([key]) => /^#[0-9a-f]{6}$/i.test(v[key] ?? ""));

export function loadSavedPalette() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return isPalette(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function savePalette(v) {
  try {
    if (v) localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode or storage disabled: the colours still apply for this visit.
  }
}

export const cssExport = (v) =>
  `:root {\n${Object.entries(cssVars(v))
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}`;

/** Contrast pairs the palette page checks, each with its WCAG minimum. */
export const CHECKS = [
  ["Ink / Background", "ink", "bg"],
  ["Ink / Terminal", "ink", "term"],
  ["Muted / Panel", "muted", "panel"],
  ["Accent / Terminal", "accent", "term"],
  ["Accent / Panel", "accent", "panel"],
  ["Signal / Panel", "signal", "panel"],
  ["Danger / Panel", "danger", "panel"],
];
