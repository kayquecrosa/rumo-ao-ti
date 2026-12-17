/**
 * Checks WCAG AA contrast for every token pair, in light and dark themes.
 * Reads src/styles/tokens.css, so it always tests the real values.
 * Usage: npm run check:contrast
 */
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");

// Text needs 4.5:1. UI parts (borders, focus ring, progress fill) need 3:1.
const TEXT = 4.5;
const UI = 3;
const pairs = [
  ["foreground", "background", TEXT],
  ["foreground", "surface", TEXT],
  ["foreground", "accent-subtle", TEXT],
  ["muted", "background", TEXT],
  ["muted", "surface", TEXT],
  ["accent", "background", TEXT],
  ["accent", "surface", TEXT],
  ["on-accent", "accent", TEXT],
  ["on-accent", "accent-hover", TEXT],
  ["on-accent", "danger", TEXT],
  ["on-accent-subtle", "accent-subtle", TEXT],
  ["streak", "background", TEXT],
  ["streak", "surface", TEXT],
  ["success", "surface", TEXT],
  ["success", "success-subtle", TEXT],
  ["danger", "surface", TEXT],
  ["danger", "danger-subtle", TEXT],
  ["border-strong", "surface", UI],
  ["border-strong", "background", UI],
  ["focus-ring", "background", UI],
  ["focus-ring", "surface", UI],
  ["accent", "border", UI],
  ["success", "border", UI],
];

function declarations(block) {
  const vars = {};
  for (const [, name, value] of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) vars[name] = value.trim();
  return vars;
}

function blockAfter(selector) {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`Selector not found: ${selector}`);
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`Unclosed block: ${selector}`);
}

const light = declarations(blockAfter(":root {"));
const forcedDark = declarations(blockAfter(':root[data-theme="dark"]'));
const systemDark = declarations(blockAfter(':root:not([data-theme="light"])'));
const dark = { ...light, ...forcedDark };

// The dark theme is written twice (system and forced). Make sure they match.
const drift = [...new Set([...Object.keys(forcedDark), ...Object.keys(systemDark)])].filter(
  (name) => forcedDark[name] !== systemDark[name],
);
if (drift.length) {
  console.error(`Dark theme blocks differ for: ${drift.map((n) => `--${n}`).join(", ")}`);
  process.exit(1);
}

function resolve(vars, name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Circular token: --${name}`);
  seen.add(name);
  const value = vars[name];
  if (!value) throw new Error(`Missing token: --${name}`);
  const ref = value.match(/^var\(--([\w-]+)\)$/);
  return ref ? resolve(vars, ref[1], seen) : value;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

let failures = 0;
for (const [themeName, vars] of [["light", light], ["dark", dark]]) {
  console.log(`\n${themeName.toUpperCase()}`);
  for (const [fg, bg, min] of pairs) {
    const value = ratio(resolve(vars, fg), resolve(vars, bg));
    const ok = value >= min;
    if (!ok) failures++;
    const kind = min === TEXT ? "text" : "ui  ";
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${kind}  ${value.toFixed(2).padStart(5)}:1  ${fg} on ${bg}`);
  }
}

console.log(failures ? `\n${failures} pair(s) below WCAG AA.` : "\nAll pairs pass WCAG AA.");
process.exit(failures ? 1 : 0);
