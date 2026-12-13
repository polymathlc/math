// =====================================================================
// 🗺️ SYLLABUS WORKSHEETS — the small kit every topic module imports.
//
// A PURE ES MODULE: no DOM, no Firebase, no network. It holds the helpers
// a topic's drill generator needs (a seeded random generator, number and
// fraction formatting), so every drill sheet printed with a seed can be
// printed again identically and its answer page always matches the sheet.
//
// The topic modules live in syllabus-topics/<level>/<slug>.js and import
// from "../../syllabus-kit.js". The engine (syllabus-worksheets.js) and the
// tests (tools/syllabus-worksheets-tests.mjs) import it too.
//
// NOTATION — the bank's own plain text, the same as term-starter.js:
//   a new line is "\n", a fraction is "3/4", a mixed number is "1 1/6",
//   money is "$4.50", thousands are grouped with a space from five digits
//   ("45 300"), never "_" or "^" (the bank renderer turns those into
//   subscripts / superscripts) — write cm² and cm³ with the real characters.
// =====================================================================

export const SWK_VERSION = "2027.1";

// mulberry32 — the same generator term-starter.js uses.
export function swRng(seed) {
  let s = (Number(seed) >>> 0) || 0x9e3779b9;
  return function next() {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Inclusive integer in [lo, hi].
export function swInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
export function swPick(rng, list) { return list[Math.floor(rng() * list.length)]; }
export function swShuffle(rng, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function swGcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; }
export function swLcm(a, b) { return a / swGcd(a, b) * b; }

// Whole numbers the Singapore way: a space between groups of three once a
// number has five digits or more ("45 300", "1 250 000"); none on four ("3465").
export function swFmt(n) {
  const neg = n < 0; const s = String(Math.abs(n));
  if (s.length < 5) return (neg ? "−" : "") + s;
  return (neg ? "−" : "") + s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
// A decimal without floating-point noise: swDec(0.1 + 0.2) → "0.3",
// swDec(2.5, 2) → "2.50" (fixed places only when asked for).
export function swDec(x, places) {
  if (typeof places === "number") return Number(x).toFixed(places);
  const r = Math.round(Number(x) * 1e9) / 1e9;
  const s = String(r);
  if (!s.includes(".")) return swFmt(r);
  const [w, f] = s.split(".");
  return swFmt(Number(w) * (r < 0 && Number(w) === 0 ? -1 : 1)).replace(/^−?0$/, r < 0 ? "−0" : "0") + "." + f;
}
// Money: swMoney(4.5) → "$4.50", swMoney(12) → "$12".
export function swMoney(x) {
  const r = Math.round(Number(x) * 100) / 100;
  return "$" + (Number.isInteger(r) ? swFmt(r) : r.toFixed(2));
}
// Simplest form, as a mixed number when it is more than a whole:
// swFrac(7, 6) → "1 1/6", swFrac(4, 6) → "2/3", swFrac(8, 4) → "2".
export function swFrac(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = swGcd(num, den) || 1; num /= g; den /= g;
  if (den === 1) return String(num);
  const whole = Math.trunc(num / den), rest = Math.abs(num % den);
  return whole ? `${whole} ${rest}/${den}` : `${num}/${den}`;
}
// Simplest form, kept improper: swImproper(14, 12) → "7/6".
export function swImproper(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = swGcd(num, den) || 1; num /= g; den /= g;
  return den === 1 ? String(num) : `${num}/${den}`;
}
// Parse "3/4", "1 1/6", "2", "0.75", "45 300", "$4.50" into { num, den } (exact).
export function swParse(text) {
  // "$" and thousands commas go; runs of spaces become one (a mixed number
  // keeps the space between its whole part and its fraction).
  const t = String(text == null ? "" : text).replace(/[$,]/g, "").replace(/\s+/g, " ").trim();
  let m = t.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (m) { const w = +m[1], n = +m[2], d = +m[3]; return { num: (Math.abs(w) * d + n) * (w < 0 ? -1 : 1), den: d }; }
  m = t.match(/^(-?\d+)\/(\d+)$/);
  if (m) return { num: +m[1], den: +m[2] };
  const plain = t.replace(/\s+/g, "");   // "45 300" → 45300
  m = plain.match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (m) { const f = m[3] || ""; const den = 10 ** f.length; return { num: (Number(m[2]) * den + (f ? Number(f) : 0)) * (m[1] ? -1 : 1), den }; }
  return null;
}
// Two answers mean the same number? ("2/3" vs "4/6" vs "0.666…" — exact only).
export function swSameValue(a, b) {
  const x = swParse(a), y = swParse(b);
  return !!(x && y && x.num * y.den === y.num * x.den);
}
// Plain words for whole numbers up to 999 999 999 (Singapore usage:
// "four million, twenty thousand and six").
const SW_ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const SW_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function swBelow1000(n, andTail) {
  const h = Math.floor(n / 100), r = n % 100;
  const parts = [];
  if (h) parts.push(SW_ONES[h] + " hundred");
  if (r) {
    const rest = r < 20 ? SW_ONES[r] : SW_TENS[Math.floor(r / 10)] + (r % 10 ? "-" + SW_ONES[r % 10] : "");
    parts.push((h || andTail) ? "and " + rest : rest);
  }
  return parts.join(" ");
}
export function swWords(n) {
  n = Math.floor(Math.abs(Number(n)));
  if (n === 0) return "zero";
  const groups = [[1e6, "million"], [1e3, "thousand"]];
  const out = [];
  let rest = n;
  for (const [size, name] of groups) {
    const g = Math.floor(rest / size);
    if (g) { out.push(swBelow1000(g, false) + " " + name); rest %= size; }
  }
  if (rest) out.push(swBelow1000(rest, out.length > 0 && rest < 100));
  return out.join(", ").replace(/, and /g, " and ");
}
