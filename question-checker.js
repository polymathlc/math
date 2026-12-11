// =====================================================================
// 🧪 QUESTION CHECKER — the engine (v1.125.0)
//
// Pure functions, no DOM, no Firebase, no AI: everything here can be run in
// node and is (tools/question-checker-tests.mjs). index.html's
// `🧪 QUESTION CHECKER` block hands each question to `qckRules` after turning
// it into a plain INPUT (`qckInputShape` below), runs the AI layers itself,
// and asks `qckVerdict` to fold the three layers into the one status the
// table shows.
//
// THREE LAYERS, each answering a different question:
//
//   📏 RULES      (this file) — instant, free, deterministic. Does the
//                 question hang together on paper? A wording that refers to a
//                 diagram it does not have, an MCQ whose key points at no
//                 option, two identical options, a "how many children" whose
//                 answer is 3.5, a part (c) with no part (b), and — the one a
//                 teacher most wants — every sum written in the WORKING is
//                 re-worked here (`qckArithmetic`): "36 ÷ 4 = 8" is caught
//                 without asking any model.
//   🚦 MAKES SENSE  (index.html, `aicRunCheck`) — the vetting card's own
//                 check: one model re-solves the question and judges the
//                 scenario, working and answer.
//   🧮 WORKED OUT  (index.html, `akcCheckQuestion`) — ChatGPT and Gemini each
//                 solve it from scratch, at the same time, never shown each
//                 other's work, and `akcCompare` sets them beside the key.
//
// A RULE IS A PROMPT TO LOOK, NEVER A VERDICT ON ITS OWN: the arithmetic
// check only ever evaluates a piece of working it can read COMPLETELY (digits,
// operators, brackets and known units) and stays silent on anything else —
// "4 units = 120" or "1 h 30 min" are not sums, and a checker that guessed at
// them would cry wolf on every model-method answer in the bank. A false alarm
// costs the teacher's trust in every other line of the table, so every rule
// errs towards silence.
// =====================================================================

export const QCK_VERSION = 1;

// Severity of one finding. `bad` turns the row red, `warn` amber, `info` is
// shown in the details but never changes the status.
export const QCK_SEV = { bad: 3, warn: 2, info: 1 };

// The parts of a question a finding can be about — the column headings of
// the details panel, in the order a teacher reads a question.
export const QCK_PARTS = [
  { id: "wording", label: "Wording" },
  { id: "diagram", label: "Diagram" },
  { id: "options", label: "Options" },
  { id: "answer", label: "Answer key" },
  { id: "working", label: "Working" },
  { id: "filing", label: "Filing" }
];

// The statuses a row can be in. `tone` is the ONLY thing that colours a row,
// tallies it and sorts it — the same rule as the answer-key cross-check.
export const QCK_STATUS = {
  wrong:   { id: "wrong",   dot: "🔴", label: "Something's wrong", tone: "bad",  rank: 0 },
  look:    { id: "look",    dot: "🟠", label: "Worth a look",      tone: "warn", rank: 1 },
  failed:  { id: "failed",  dot: "⚪", label: "Couldn't check",    tone: "idle", rank: 2 },
  stale:   { id: "stale",   dot: "🔘", label: "Changed since",     tone: "idle", rank: 3 },
  pending: { id: "pending", dot: "⏳", label: "Waiting",           tone: "idle", rank: 4 },
  running: { id: "running", dot: "⏳", label: "Checking…",         tone: "idle", rank: 4 },
  rules:   { id: "rules",   dot: "🟢", label: "Rules pass",        tone: "good", rank: 5 },
  ok:      { id: "ok",      dot: "🟢", label: "Looks right",       tone: "good", rank: 6 }
};

// ---------------------------------------------------------------------
// The input. index.html builds this from a bank / vetting question so this
// file never needs to know what a block is. Every field is optional.
// ---------------------------------------------------------------------
export function qckInputShape(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const arr = v => (Array.isArray(v) ? v : []);
  const str = v => (v == null ? "" : String(v));
  const options = Array.isArray(r.options) ? r.options.map(o => str(o)) : null;
  const co = Number(r.correctOption);
  return {
    id: str(r.id),
    title: str(r.title).trim(),
    text: str(r.text).replace(/\r\n?/g, "\n"),
    images: Math.max(0, Number(r.images) || 0),
    emptyImages: Math.max(0, Number(r.emptyImages) || 0),
    tables: Math.max(0, Number(r.tables) || 0),
    options,
    correctOption: Number.isInteger(co) ? co : null,
    expected: str(r.expected).trim(),
    markingGuide: str(r.markingGuide).replace(/\r\n?/g, "\n").trim(),
    answerKeyImage: !!r.answerKeyImage,
    level: str(r.level).trim(),
    los: arr(r.los).map(str).filter(Boolean),
    topics: arr(r.topics).map(str).filter(Boolean),
    annotation: !!r.annotation,
    answerParts: Number.isInteger(Number(r.answerParts)) ? Number(r.answerParts) : null
  };
}

export function qckIsMcq(q) { return Array.isArray(q && q.options) && q.options.length >= 1; }

// ---------------------------------------------------------------------
// Small text helpers
// ---------------------------------------------------------------------
const lc = s => String(s == null ? "" : s).toLowerCase();
const squash = s => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

// The numbers in a string, as numbers. Thousands written either way —
// "1,200" or the Singapore "1 200" — are one number; "3 1/2" is 3.5; "3/4"
// is 0.75. Used to compare answers, never to evaluate working.
export function qckNumbersIn(s) {
  let t = String(s == null ? "" : s)
    .replace(/[−–—]/g, "-")
    .replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
  t = qckJoinSpacedThousands(t);
  const out = [];
  const re = /(-?\d+(?:\.\d+)?)(?:\s+(\d+)\s*\/\s*(\d+))?(?:\s*\/\s*(\d+))?/g;
  let m;
  while ((m = re.exec(t))) {
    const whole = Number(m[1]);
    if (m[2] && m[3] && Number(m[3]) > 0 && Number(m[2]) < Number(m[3])) {
      out.push(whole + (whole < 0 ? -1 : 1) * Number(m[2]) / Number(m[3]));
    } else if (m[4] && Number(m[4]) > 0) {
      out.push(whole / Number(m[4]));
    } else if (Number.isFinite(whole)) {
      out.push(whole);
    }
  }
  return out;
}

// "1 200 000" → "1200000", but only where every group after the first is
// exactly three digits and the first is one to three — so "2 30" (two
// numbers) and "12 345 6" are left alone.
export function qckJoinSpacedThousands(s) {
  return String(s == null ? "" : s).replace(/(^|[^\d.,])(\d{1,3})((?:[    ]\d{3})+)(?![\d.]|\s*\/\s*\d)/g,
    (all, pre, head, groups) => pre + head + groups.replace(/[    ]/g, ""));
}

const nearlyEqual = (a, b, tol) => Math.abs(a - b) <= (tol == null ? Math.max(1e-9, Math.abs(b) * 1e-9) : tol);

function decimalsOf(numText) {
  const m = String(numText).match(/\.(\d+)/);
  return m ? m[1].length : 0;
}
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; }

// ---------------------------------------------------------------------
// UNITS. One spelling per unit, so "3 metres" and "3 m" agree and "3 m" and
// "3 cm" do not. `family` says what the unit measures: an answer in "kg" to
// a question that asks for "cm" is a different kind of thing altogether.
// ---------------------------------------------------------------------
export const QCK_UNITS = {
  mm: { canon: "mm", family: "length" }, millimetre: { canon: "mm", family: "length" }, millimetres: { canon: "mm", family: "length" }, millimeter: { canon: "mm", family: "length" }, millimeters: { canon: "mm", family: "length" },
  cm: { canon: "cm", family: "length" }, centimetre: { canon: "cm", family: "length" }, centimetres: { canon: "cm", family: "length" }, centimeter: { canon: "cm", family: "length" }, centimeters: { canon: "cm", family: "length" },
  m: { canon: "m", family: "length" }, metre: { canon: "m", family: "length" }, metres: { canon: "m", family: "length" }, meter: { canon: "m", family: "length" }, meters: { canon: "m", family: "length" },
  km: { canon: "km", family: "length" }, kilometre: { canon: "km", family: "length" }, kilometres: { canon: "km", family: "length" }, kilometer: { canon: "km", family: "length" }, kilometers: { canon: "km", family: "length" },
  "cm²": { canon: "cm²", family: "area" }, "cm2": { canon: "cm²", family: "area" }, "m²": { canon: "m²", family: "area" }, "m2": { canon: "m²", family: "area" }, "km²": { canon: "km²", family: "area" }, "mm²": { canon: "mm²", family: "area" },
  "cm³": { canon: "cm³", family: "volume" }, "cm3": { canon: "cm³", family: "volume" }, "m³": { canon: "m³", family: "volume" }, "m3": { canon: "m³", family: "volume" },
  ml: { canon: "ml", family: "volume" }, "mℓ": { canon: "ml", family: "volume" }, millilitre: { canon: "ml", family: "volume" }, millilitres: { canon: "ml", family: "volume" }, milliliter: { canon: "ml", family: "volume" }, milliliters: { canon: "ml", family: "volume" },
  l: { canon: "l", family: "volume" }, "ℓ": { canon: "l", family: "volume" }, litre: { canon: "l", family: "volume" }, litres: { canon: "l", family: "volume" }, liter: { canon: "l", family: "volume" }, liters: { canon: "l", family: "volume" },
  g: { canon: "g", family: "mass" }, gram: { canon: "g", family: "mass" }, grams: { canon: "g", family: "mass" },
  kg: { canon: "kg", family: "mass" }, kilogram: { canon: "kg", family: "mass" }, kilograms: { canon: "kg", family: "mass" },
  s: { canon: "s", family: "time" }, sec: { canon: "s", family: "time" }, secs: { canon: "s", family: "time" }, second: { canon: "s", family: "time" }, seconds: { canon: "s", family: "time" },
  min: { canon: "min", family: "time" }, mins: { canon: "min", family: "time" }, minute: { canon: "min", family: "time" }, minutes: { canon: "min", family: "time" },
  h: { canon: "h", family: "time" }, hr: { canon: "h", family: "time" }, hrs: { canon: "h", family: "time" }, hour: { canon: "h", family: "time" }, hours: { canon: "h", family: "time" },
  "$": { canon: "$", family: "money" }, dollar: { canon: "$", family: "money" }, dollars: { canon: "$", family: "money" },
  "¢": { canon: "¢", family: "money" }, cent: { canon: "¢", family: "money" }, cents: { canon: "¢", family: "money" },
  "%": { canon: "%", family: "percent" }, percent: { canon: "%", family: "percent" },
  "°": { canon: "°", family: "angle" }, degree: { canon: "°", family: "angle" }, degrees: { canon: "°", family: "angle" }
};
// Compound units, removed before the slash is read as a division.
const COMPOUND_UNIT_RE = /\b(?:km|m|cm|mm)\s*\/\s*(?:h|hr|min|s)\b|\$\s*\/\s*(?:kg|g|l|ℓ|m|h)\b|\b(?:km|m|cm)\s*per\s*(?:h|hour|min|minute|s|second)\b/gi;

// The units an answer is written in, canonical, in order of appearance.
export function qckUnitsIn(s) {
  const t = " " + lc(s).replace(COMPOUND_UNIT_RE, " ") + " ";
  const out = [];
  if (/\$\s*\d|\d\s*\$/.test(t) || /\bdollars?\b/.test(t)) out.push("$");
  const re = /(\d)\s*(cm²|cm³|m²|m³|km²|mm²|cm2|cm3|m2|m3|mℓ|ℓ|%|°|¢)|\b(millimetres?|millimeters?|centimetres?|centimeters?|kilometres?|kilometers?|metres?|meters?|millilitres?|milliliters?|litres?|liters?|kilograms?|grams?|seconds?|minutes?|hours?|cents?|percent|degrees?|mm|cm|km|kg|ml|min|mins|hrs?|secs?)\b|(\d)\s*(m|g|l|s|h)\b/g;
  let m;
  while ((m = re.exec(t))) {
    const word = m[2] || m[3] || m[5];
    const u = QCK_UNITS[word];
    if (u && !out.includes(u.canon)) out.push(u.canon);
  }
  return out;
}
export function qckUnitFamily(canon) {
  const hit = Object.values(QCK_UNITS).find(u => u.canon === canon);
  return hit ? hit.family : "";
}

// The unit the WORDING asks the answer to be in, or "" when it does not say.
// Only explicit asks count: "Give your answer in cm", "Express … in metres",
// "(in kg)", "How many millilitres…", "Find … in m²". A unit merely
// MENTIONED in the story ("a 3 m rope") is not an ask.
export function qckAskedUnit(text) {
  const t = lc(text).replace(/\s+/g, " ");
  const unitAlt = "cm²|cm³|m²|m³|km²|mm²|cm2|cm3|m2|m3|millimetres?|millimeters?|centimetres?|centimeters?|kilometres?|kilometers?|metres?|meters?|millilitres?|milliliters?|litres?|liters?|kilograms?|grams?|seconds?|minutes?|hours?|cents?|dollars?|degrees?|mm|cm|km|kg|ml|mℓ|ℓ|min|h|g|m|l|\\$";
  const pats = [
    new RegExp(`(?:answer|express(?:ed)?|give|leave|write|round(?:ed)?)[^.?!]{0,60}?\\bin\\s+(${unitAlt})(?![a-z0-9²³])`),
    new RegExp(`\\(\\s*in\\s+(${unitAlt})\\s*\\)`),
    new RegExp(`\\bhow many\\s+(${unitAlt})(?![a-z0-9²³])`),
    new RegExp(`\\b(?:find|what is|calculate|work out)[^.?!]{0,80}?\\bin\\s+(${unitAlt})\\s*[.?!]?\\s*$`, "m")
  ];
  for (const re of pats) {
    const m = t.match(re);
    if (m) {
      const u = QCK_UNITS[m[1]] || (m[1] === "\\$" ? QCK_UNITS.$ : null);
      if (u) return u.canon;
    }
  }
  return "";
}

// ---------------------------------------------------------------------
// THE ARITHMETIC CHECK — every sum in the working, re-worked.
//
// The working is cut into lines, each line into the pieces between its "="
// signs, and two NEIGHBOURING pieces are compared only when BOTH can be read
// completely as arithmetic. A piece holding any word that is not a unit
// ("1 unit", "Total", "x", "r 1") is not arithmetic, and it also breaks the
// chain: "12 = 3 units = 36" must never compare 12 with 36.
// ---------------------------------------------------------------------
const UNIT_STRIP_RE = /(?:cm²|cm³|m²|m³|km²|mm²|cm2|cm3|m2|m3|mℓ|ℓ|°|¢)|\b(?:millimetres?|millimeters?|centimetres?|centimeters?|kilometres?|kilometers?|metres?|meters?|millilitres?|milliliters?|litres?|liters?|kilograms?|grams?|seconds?|minutes?|hours?|cents?|dollars?|degrees?|mm|cm|km|kg|ml|min|mins|hrs?|secs?|m|g|l|s|h)\b/g;

// Turn one piece of working into an expression the parser can read, or null.
// Returns { expr, decimals, percent } — `decimals` is how many places the
// piece was written to (an answer rounded to 2 places is allowed to be off by
// half a hundredth), `percent` marks a bare "40%" so it is only compared with
// another percentage.
export function qckNormaliseExpr(piece) {
  let s = String(piece == null ? "" : piece).trim();
  if (!s) return null;
  // Things that mean the line is not an exact equation.
  if (/[≈≅~≠<>≤≥:∴∵→⇒]|\bapprox|\brounded\b|\bnearest\b|\br\s*\d|\brem(?:ainder)?\b|\.{3}|…/i.test(s)) return null;
  s = s.replace(/[−–—]/g, "-")
    .replace(/[×✕✖⋅·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[   ]/g, " ")
    .replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
  // Compound units first, or km/h would be read as km ÷ h.
  // Two different units in one piece ("3.2 m + 80 cm") need a conversion
  // this reader does not do — leave it alone rather than add metres to cm.
  if (qckUnitsIn(s).filter(u => u !== "$").length > 1) return null;
  s = s.replace(COMPOUND_UNIT_RE, " ");
  s = s.replace(/\$/g, " ");
  // "a% of b" → (a/100)*b ; "3/4 of 20" → 3/4*20.
  let percent = false;
  s = s.replace(/(\d+(?:\.\d+)?)\s*%\s*of\b/gi, "($1/100)*");
  if (/%/.test(s)) {
    // A bare percentage — only a whole piece that IS a percentage counts.
    if (/^\s*-?\d+(?:\.\d+)?\s*%\s*$/.test(s)) { percent = true; s = s.replace(/%/g, ""); }
    else return null;
  }
  s = s.replace(/\bof\b/gi, "*");
  s = s.replace(UNIT_STRIP_RE, " ");
  // x / X between numbers (or brackets) is a times sign.
  s = s.replace(/([\d)])\s*[xX]\s*(?=[\d(])/g, "$1*");
  // Powers written as ² ³.
  s = s.replace(/([\d)])\s*²/g, "$1^2").replace(/([\d)])\s*³/g, "$1^3");
  // Mixed numbers "2 1/2" → (2+1/2), only when proper.
  s = s.replace(/(^|[^\d.])(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.])/g, (all, pre, w, n, d) =>
    Number(n) < Number(d) && Number(d) > 0 ? `${pre}(${w}+${n}/${d})` : all);
  s = qckJoinSpacedThousands(s);
  s = s.replace(/[\[{]/g, "(").replace(/[\]}]/g, ")");
  s = s.replace(/\s+/g, " ").trim();
  // Anything left that is not arithmetic means we cannot read it completely.
  if (!s || /[^\d+\-*/^(). ]/.test(s)) return null;
  if (!/\d/.test(s)) return null;
  // Two numbers side by side ("2 30" from "2 h 30 min") is not a sum.
  if (/\d\s+[\d(]|\)\s*[\d(]/.test(s)) return null;
  const nums = s.match(/\d+(?:\.\d+)?/g) || [];
  const decimals = nums.length === 1 ? decimalsOf(nums[0]) : null;
  return { expr: s, decimals, percent, single: nums.length === 1 && !/[+*/^]|\d\s*-/.test(s) };
}

// A tiny recursive-descent evaluator: + - * / ^, brackets, unary minus.
// Returns a number, or NaN for anything it cannot read. Never eval().
export function qckEvaluate(expr) {
  const src = String(expr == null ? "" : expr).replace(/\s+/g, "");
  let i = 0;
  const peek = () => src[i];
  function num() {
    const m = src.slice(i).match(/^\d+(?:\.\d+)?|^\.\d+/);
    if (!m) throw new Error("number expected");
    i += m[0].length;
    return Number(m[0]);
  }
  function atom() {
    if (peek() === "(") {
      i++;
      const v = sum();
      if (peek() !== ")") throw new Error("missing )");
      i++;
      return v;
    }
    if (peek() === "-") { i++; return -atom(); }
    if (peek() === "+") { i++; return atom(); }
    return num();
  }
  function power() {
    let v = atom();
    if (peek() === "^") { i++; v = Math.pow(v, power()); }
    return v;
  }
  function product() {
    let v = power();
    while (peek() === "*" || peek() === "/") {
      const op = src[i++];
      const r = power();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  function sum() {
    let v = product();
    while (peek() === "+" || peek() === "-") {
      const op = src[i++];
      const r = product();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  try {
    if (!src) return NaN;
    const v = sum();
    if (i !== src.length) return NaN;
    return Number.isFinite(v) ? v : NaN;
  } catch (_) { return NaN; }
}

function fmt(n) {
  if (!Number.isFinite(n)) return String(n);
  const r = Math.round(n * 1e6) / 1e6;
  return String(r);
}

// Every arithmetic slip in a piece of working: [{ line, left, right, got,
// wrote }]. `checked` counts the comparisons it could make, so the table can
// say "4 sums re-worked, all correct" rather than just staying silent.
export function qckArithmetic(working) {
  const out = { checked: 0, slips: [] };
  const lines = String(working == null ? "" : working)
    .replace(/<br\s*\/?>/gi, "\n")
    .split(/\n|;|(?<=[a-z\d)])\.\s+(?=[A-Z])/);
  for (const rawLine of lines) {
    const line = squash(rawLine);
    if (!line || !/=/.test(line) || /==/.test(line)) continue;
    // Remainders, estimates and roundings are not exact equations.
    if (/≈|≅|\bapprox|\bestimat|\babout\b|\bnearest\b|\brounded\b|\bcorrect to\b|\br\s*\d|\brem(?:ainder)?\b/i.test(line)) continue;
    // A leading step label ("Step 1:", "(a)", "1.") is not part of the sum.
    const body = line.replace(/^\s*(?:step\s*\d+\s*[:.)-]\s*|\(?[a-h]\)\s+|\(?[ivx]+\)\s+|\d+[.)](?!\d)\s+)/i, "");
    const pieces = body.split("=");
    if (pieces.length < 2) continue;
    // Take only the arithmetic tail of the first piece: "Area = 6 × 4" is
    // ["Area ", " 6 × 4"], but "so the total is 6 × 4 = 24" puts words and a
    // sum in one piece — keep the longest arithmetic-looking suffix.
    const parsed = pieces.map((p, k) => {
      let n = qckNormaliseExpr(p);
      if (!n && k === 0) {
        const tail = p.match(/(?:[\d$(][\d\s.,+\-−×x*÷/()%$²³]*)$/);
        if (tail && /[+\-−×x*÷/]/.test(tail[0])) n = qckNormaliseExpr(tail[0]);
      }
      if (!n && k === pieces.length - 1) {
        // The last piece may carry trailing prose: "= 24 cm, so …". Only the
        // NUMBER at its front is compared (its unit does not change its value).
        const head = p.match(/^\s*\$?\s*(-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?(?:[  ]\d{3})*(?:\s+\d+\s*\/\s*\d+|\s*\/\s*\d+)?)(?=\s*(?:[a-zA-Z²³°¢ℓ$]+\b|\s|,|\.(?!\d)|$))/);
        if (head && !/^\s*\$?\s*[\d,.\s/]+\s*%/.test(p)) {
          // "2 h 30 min", "3 m 20 cm": a compound quantity is not one number.
          const rest = p.slice(head[0].length).replace(/^\s*[a-zA-Z²³°¢ℓ$]+\.?/, "");
          if (!/^\s*\d/.test(rest)) n = qckNormaliseExpr(head[1]);
        }
      }
      return n;
    });
    for (let k = 0; k + 1 < parsed.length; k++) {
      const a = parsed[k], b = parsed[k + 1];
      if (!a || !b) continue;
      if (a.percent !== b.percent) continue;
      // Two bare numbers ("2 = 2") prove nothing and are often a label.
      if (a.single && b.single) continue;
      const va = qckEvaluate(a.expr), vb = qckEvaluate(b.expr);
      if (!Number.isFinite(va) || !Number.isFinite(vb)) continue;
      out.checked++;
      // The side written as a single rounded number sets the tolerance:
      // "10 ÷ 3 = 3.33" is right to two places.
      const rounded = b.single ? b.decimals : a.single ? a.decimals : null;
      const tol = rounded != null && rounded > 0
        ? 0.5 * Math.pow(10, -rounded) + 1e-9
        : Math.max(1e-6, Math.abs(vb) * 1e-6);
      if (!nearlyEqual(va, vb, tol)) {
        out.slips.push({
          line: line.slice(0, 160),
          left: squash(pieces[k]).slice(-80),
          right: squash(pieces[k + 1]).slice(0, 80),
          got: fmt(b.single ? va : vb),
          wrote: fmt(b.single ? vb : va),
          value: b.single ? va : vb
        });
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------
// Wording helpers
// ---------------------------------------------------------------------
// The lettered parts of a question, in the order they appear: "(a)…(b)…".
// A marker counts at the start of a line or after a sentence end / colon,
// so "f(a)" and "the area (a) in cm²" mid-sentence are not parts.
export function qckPartLetters(text) {
  const t = String(text == null ? "" : text);
  const out = [];
  const re = /(?:^|\n|[.?!:;]\s*|\s{2,})\(?([a-h])\)\s+(?=\S)/g;
  let m;
  while ((m = re.exec(t))) {
    const letter = m[1];
    // A lone "(a)" opening a sentence is too common to call a part by itself;
    // only count it once the next letter follows.
    if (!out.includes(letter)) out.push(letter);
  }
  return out.length >= 2 ? out : (out.length === 1 && out[0] !== "a" ? out : []);
}
// How many parts an answer gives: "(a) 12 (b) 30" → 2.
export function qckAnswerPartCount(expected) {
  const t = String(expected == null ? "" : expected);
  const letters = new Set();
  const re = /(?:^|[\s,;/|]|\b)\(?([a-h])\)\s*[:=]?\s*(?=[\S])/g;
  let m;
  while ((m = re.exec(t))) letters.add(m[1]);
  if (letters.size >= 2) return letters.size;
  // "12, 30" or "12; 30" with no labels — count the separated values.
  const pieces = t.split(/\s*[;|]\s*|\n/).filter(x => /\d/.test(x));
  return Math.max(letters.size, pieces.length, t.trim() ? 1 : 0);
}

// Words that turn a sentence into a task. A question with none of these and
// no question mark asks the pupil nothing.
const ASK_RE = /\?|\b(find|what|which|who|whom|whose|when|where|why|how|calculate|work out|express|give|write|show|complete|fill|shade|draw|name|list|state|estimate|round|measure|explain|circle|tick|arrange|order|convert|simplify|solve|determine|identify|compare|choose|select|match|label|mark|plot|construct|sketch|colour|color|count|divide|multiply|add|subtract|evaluate|prove|use|tell|is it|are there|can|does|do)\b/i;

// The diagram the wording points at. Only phrases that cannot be about
// anything BUT a picture: "the figure", "shown below", "the shaded part".
const DIAGRAM_REF_RE = /\b(?:the |this |each |following )?(?:diagram|figure|picture|graph|bar graph|line graph|pie chart|chart|grid|number line|net)s?\b(?=[^.?!]{0,60}\b(?:below|above|shows?|shown|represents?|is made|is drawn|on the right|on the left)\b)|\b(?:shown|drawn|given) (?:below|above|on the (?:right|left))\b|\b(?:in|from) the (?:diagram|figure|picture|graph|chart|table|grid)\b|\bthe shaded (?:part|region|area|figure|triangle|square|rectangle|portion)\b|\bthe (?:diagram|figure|picture|graph|chart) (?:below|above)\b|\bstudy the (?:diagram|figure|picture|graph|chart|table)\b|\b(?:look at|refer to) the (?:diagram|figure|picture|graph|chart|table)\b/i;
const TABLE_REF_RE = /\b(?:the )?table (?:below|above|shows?|shown)\b|\b(?:in|from) the table\b/i;

// Countable things: an answer to "how many <these>" must be a whole number.
const COUNT_NOUN_RE = /\bhow many (?:more |fewer |less |extra |different |whole |full |complete |boxes of |packets of |bags of )?(people|persons?|children|child|pupils?|students?|boys?|girls?|men|man|women|woman|adults?|teachers?|players?|members?|friends?|visitors?|passengers?|workers?|customers?|books?|pens?|pencils?|erasers?|marbles?|stickers?|sweets?|cards?|stamps?|coins?|notes?|beads?|buttons?|balls?|eggs?|apples?|oranges?|pears?|bananas?|cookies?|biscuits?|cakes?|cupcakes?|buns?|muffins?|tarts?|chairs?|tables?|desks?|cars?|buses?|vans?|lorries|lorry|trucks?|bicycles?|bikes?|boxes?|bags?|packets?|bottles?|cans?|cups?|jars?|plates?|bowls?|trays?|baskets?|crates?|tiles?|cubes?|blocks?|pieces?|slices?|squares?|triangles?|rectangles?|sides?|faces?|edges?|vertices|corners?|animals?|dogs?|cats?|birds?|chickens?|ducks?|cows?|goats?|sheep|fish|rabbits?|ants?|spiders?|insects?|legs?|wheels?|flowers?|trees?|plants?|seeds?|shirts?|dresses?|toys?|dolls?|robots?|tickets?|stalls?|rooms?|floors?|houses?|pages?|questions?|groups?|teams?|rows?|columns?|days?|weeks?|trips?|times?|ribbons?|sticks?|candles?|bulbs?|lights?)\b/i;

// ---------------------------------------------------------------------
// THE RULES
// ---------------------------------------------------------------------
function finding(code, sev, part, msg, extra) {
  return Object.assign({ code, sev, part, msg }, extra || {});
}

export function qckRules(input) {
  const q = qckInputShape(input);
  const f = [];
  const text = q.text;
  const words = squash(text);
  const hasVisual = q.images > 0 || q.tables > 0;
  const mcq = qckIsMcq(q);
  const options = q.options || [];

  // ---- WORDING -------------------------------------------------------
  if (!words && !hasVisual) {
    f.push(finding("W_EMPTY", "bad", "wording", "The question has no wording and no picture — there is nothing for a pupil to answer."));
  } else if (words && words.length < 12 && !hasVisual) {
    f.push(finding("W_SHORT", "warn", "wording", `The wording is only “${words}” — it looks cut off or unfinished.`));
  }
  if (words && !ASK_RE.test(words + " " + q.title) && !mcq && !q.annotation) {
    f.push(finding("W_NO_ASK", "warn", "wording", "Nothing in the wording asks the pupil to do anything — there is no question mark and no “Find…”, “What…”, “How many…”."));
  }
  if (/�|�|â€|Ã[\x80-\xBF]/.test(text) || /\?{3,}/.test(text)) {
    f.push(finding("W_GARBLED", "warn", "wording", "The wording has garbled characters (�, â€™, ???) — a symbol was lost when it was read in. Compare with the original paper."));
  }
  if (/\b(?:todo|tbc|tbd|lorem ipsum|insert (?:diagram|picture|number|answer)|xx+)\b|\[(?:insert|diagram|image|picture)[^\]]*\]/i.test(text)) {
    f.push(finding("W_PLACEHOLDER", "bad", "wording", "The wording still has a placeholder in it (TODO / [insert…] / xxx)."));
  }
  const rep = words.match(/\b([a-z]{2,})\s+\1\b/i);
  if (rep && !/^(that|had|is|very|bye|no|so|ha|really|far|many|more|again)$/i.test(rep[1])) {
    f.push(finding("W_REPEAT", "info", "wording", `A word is doubled: “${rep[0]}”.`));
  }
  const open = (text.match(/\(/g) || []).length, close = (text.match(/\)/g) || []).length;
  // Part markers "a)" have no opening bracket, so only flag a SURPLUS of "(".
  if (open > close) {
    f.push(finding("W_BRACKETS", "warn", "wording", `There ${open - close === 1 ? "is an opening bracket" : `are ${open - close} opening brackets`} “(” with no closing “)”.`));
  }
  if (words && !hasVisual && /(?:,|\b(?:and|the|of|a|an|to|is|are|with|by|for|from|in|on|at|than|then))\s*$/i.test(words)) {
    f.push(finding("W_CUT", "warn", "wording", "The wording ends mid-sentence — the end of the question looks lost."));
  }
  const parts = qckPartLetters(text);
  if (parts.length) {
    const want = "abcdefgh".slice(0, parts.length).split("");
    const ordered = parts.every((p, i) => p === want[i]);
    if (!ordered) {
      f.push(finding("W_PARTS", "warn", "wording", `The parts run ${parts.map(p => `(${p})`).join(" ")} — a part is missing or out of order.`));
    }
  }

  // ---- DIAGRAM -------------------------------------------------------
  if (q.emptyImages > 0) {
    f.push(finding("D_EMPTY", "bad", "diagram", `${q.emptyImages === 1 ? "A picture slot is" : `${q.emptyImages} picture slots are`} empty — the diagram was never added.`));
  }
  if (!q.images && DIAGRAM_REF_RE.test(text)) {
    const m = text.match(DIAGRAM_REF_RE);
    f.push(finding("D_MISSING", "bad", "diagram", `The wording points at a picture (“${squash(m[0])}”) but the question has no diagram.`));
  } else if (!q.images && !q.tables && TABLE_REF_RE.test(text)) {
    f.push(finding("D_TABLE", "bad", "diagram", "The wording points at a table, but the question has no table or picture."));
  }

  // ---- OPTIONS (MCQ) -------------------------------------------------
  if (mcq) {
    const filled = options.map(o => squash(o));
    if (options.length < 2) {
      f.push(finding("O_FEW", "bad", "options", "A multiple-choice question needs at least two options."));
    }
    const blanks = filled.map((o, i) => (o ? -1 : i)).filter(i => i >= 0);
    if (blanks.length) {
      f.push(finding("O_BLANK", "bad", "options", `Option ${blanks.map(i => i + 1).join(", ")} ${blanks.length === 1 ? "is" : "are"} empty.`));
    }
    const seen = new Map();
    filled.forEach((o, i) => {
      if (!o) return;
      const k = lc(o).replace(/\s+/g, "").replace(/^\(?\d\)\s*/, "");
      if (seen.has(k)) f.push(finding("O_DUP", "bad", "options", `Options ${seen.get(k) + 1} and ${i + 1} are the same (“${o}”) — a pupil cannot choose between them.`));
      else seen.set(k, i);
    });
    // Same VALUE written two ways ("0.5" and "1/2", "$3" and "300¢" excluded).
    const vals = filled.map(o => {
      const nums = qckNumbersIn(o);
      return nums.length === 1 && /^[\s$\d.,/\-−]+[a-zA-Z%²³ℓ°]*\s*$/.test(o) ? nums[0] + "|" + qckUnitsIn(o).join(",") : null;
    });
    const vseen = new Map();
    vals.forEach((v, i) => {
      if (v == null) return;
      if (vseen.has(v) && lc(filled[vseen.get(v)]).replace(/\s+/g, "") !== lc(filled[i]).replace(/\s+/g, "")) {
        f.push(finding("O_SAMEVALUE", "bad", "options", `Options ${vseen.get(v) + 1} (“${filled[vseen.get(v)]}”) and ${i + 1} (“${filled[i]}”) are the same number written two ways — both would be right.`));
      } else if (!vseen.has(v)) vseen.set(v, i);
    });
    if (q.correctOption == null) {
      f.push(finding("O_NOKEY", "bad", "answer", "No option is marked as the correct answer."));
    } else if (q.correctOption < 0 || q.correctOption >= options.length) {
      f.push(finding("O_KEYRANGE", "bad", "answer", `The key says option ${q.correctOption + 1}, but there ${options.length === 1 ? "is only 1 option" : `are only ${options.length} options`}.`));
    } else if (!filled[q.correctOption]) {
      f.push(finding("O_KEYBLANK", "bad", "answer", `The key points at option ${q.correctOption + 1}, which is empty.`));
    }
    if (options.length >= 2 && options.length !== 4) {
      f.push(finding("O_COUNT", "info", "options", `It has ${options.length} options — PSLE multiple-choice questions have 4.`));
    }
    // The typed answer and the marked option should say the same thing.
    if (q.expected && q.correctOption != null && filled[q.correctOption]) {
      const keyText = filled[q.correctOption];
      const exp = q.expected;
      const optRef = exp.match(/^\s*(?:option\s*|\()?\s*([1-9])\s*\)?\s*$/i) || exp.match(/^\s*option\s*([1-9])\b/i);
      if (optRef) {
        if (Number(optRef[1]) !== q.correctOption + 1) {
          f.push(finding("O_KEYMISMATCH", "bad", "answer", `The typed answer says option ${optRef[1]} but the key marks option ${q.correctOption + 1}.`));
        }
      } else {
        const en = qckNumbersIn(exp), kn = qckNumbersIn(keyText);
        if (en.length && kn.length && !en.some(a => kn.some(b => nearlyEqual(a, b, 1e-6)))) {
          // Does the typed answer match a DIFFERENT option?
          const other = filled.findIndex((o, i) => i !== q.correctOption && qckNumbersIn(o).some(b => en.some(a => nearlyEqual(a, b, 1e-6))));
          f.push(finding("O_KEYMISMATCH", "bad", "answer",
            other >= 0
              ? `The typed answer (“${exp}”) is option ${other + 1}, but the key marks option ${q.correctOption + 1} (“${keyText}”).`
              : `The typed answer (“${exp}”) does not match the marked option ${q.correctOption + 1} (“${keyText}”).`));
        }
      }
    }
  }

  // ---- ANSWER ---------------------------------------------------------
  const exp = q.expected;
  if (!mcq && !exp) {
    if (q.answerKeyImage) f.push(finding("A_IMAGEONLY", "info", "answer", "The answer is only in the answer-key picture — no typed answer, so it cannot be compared automatically."));
    else if (!q.annotation) f.push(finding("A_MISSING", "bad", "answer", "There is no answer key."));
  }
  const ansText = exp || (mcq && q.correctOption != null ? squash(options[q.correctOption] || "") : "");
  const ansNums = qckNumbersIn(ansText);
  if (ansText && !mcq && parts.length >= 2 && !(q.answerParts === 1)) {
    const got = qckAnswerPartCount(exp);
    if (got < parts.length) {
      f.push(finding("A_PARTS", "warn", "answer", `The question has ${parts.length} parts (${parts.map(p => `(${p})`).join(" ")}) but the answer gives ${got === 1 ? "only one" : got}.`));
    }
  }
  const countHit = words.match(COUNT_NOUN_RE);
  if (countHit && ansNums.length && parts.length < 2) {
    const n = ansNums[0];
    if (Number.isFinite(n) && Math.abs(n - Math.round(n)) > 1e-9 && !/\bfraction|\bdecimal|\bhalf|\bquarter/i.test(words)) {
      f.push(finding("A_WHOLE", "bad", "answer", `The question asks how many ${countHit[1]}, but the answer is ${fmt(n)} — you cannot have part of one.`));
    }
    if (Number.isFinite(n) && n < 0) {
      f.push(finding("A_NEGCOUNT", "bad", "answer", `The question asks how many ${countHit[1]}, but the answer is negative (${fmt(n)}).`));
    }
  }
  if (ansNums.some(n => n < 0) && !/\bnegative|below zero|minus|temperature|°c|loss|decrease|debt|overdraw/i.test(words + " " + ansText) && !(countHit)) {
    f.push(finding("A_NEGATIVE", "warn", "answer", "The answer is negative, which is unusual in a primary-school question — check the subtraction order."));
  }
  const ansUnits = qckUnitsIn(ansText);
  const asked = qckAskedUnit(text);
  if (asked && ansUnits.length && !ansUnits.includes(asked) && parts.length < 2) {
    const sameFamily = ansUnits.some(u => qckUnitFamily(u) === qckUnitFamily(asked));
    f.push(finding("A_UNIT", sameFamily ? "bad" : "warn", "answer",
      `The question asks for the answer in ${asked}, but the answer is in ${ansUnits.join(", ")}${sameFamily ? " — a conversion was missed" : ""}.`));
  }
  if (ansText && /\$/.test(text + ansText)) {
    const money = String(ansText).match(/\$\s*\d+\.\d{3,}/);
    if (money) f.push(finding("A_MONEY", "warn", "answer", `“${money[0]}” has more than 2 decimal places — money is written to the cent.`));
  }
  const longDec = String(ansText).match(/\d+\.\d{4,}/);
  if (longDec && !/\bdecimal places?|\bnearest|\bround|\bcorrect to\b|\bsignificant/i.test(words)) {
    f.push(finding("A_UGLY", "warn", "answer", `The answer ${longDec[0]} is an awkward decimal — a primary question normally comes out clean. A number in the question may be wrong, or it should say what to round to.`));
  }
  if (/\bsimplest form\b|\bsimplest fraction\b|\bsimplify\b|\bsimplest ratio\b/i.test(words) && ansText) {
    const fr = String(ansText).match(/(?<![\d.])(\d+)\s*\/\s*(\d+)(?![\d.])/);
    if (fr && gcd(Number(fr[1]), Number(fr[2])) > 1) {
      f.push(finding("A_SIMPLEST", "bad", "answer", `The question asks for the simplest form but the answer ${fr[0]} can still be simplified (÷ ${gcd(Number(fr[1]), Number(fr[2]))}).`));
    }
    const ra = String(ansText).match(/(\d+)\s*:\s*(\d+)(?:\s*:\s*(\d+))?/);
    if (ra) {
      const g = [ra[1], ra[2], ra[3]].filter(Boolean).map(Number).reduce((a, b) => gcd(a, b));
      if (g > 1) f.push(finding("A_SIMPLEST", "bad", "answer", `The question asks for the simplest form but the ratio ${ra[0]} can still be divided by ${g}.`));
    }
  }
  if (/\bmixed number\b/i.test(words) && /(?<![\d.]\s?)(\d+)\s*\/\s*(\d+)/.test(ansText)) {
    const fr = String(ansText).match(/(?<![\d.]\s?)(\d+)\s*\/\s*(\d+)/);
    if (fr && Number(fr[1]) > Number(fr[2]) && !/\d\s+\d+\s*\/\s*\d+/.test(ansText)) {
      f.push(finding("A_MIXED", "warn", "answer", `The question asks for a mixed number but the answer ${fr[0]} is an improper fraction.`));
    }
  }
  if (/\bpercent|%/i.test(words) && /what (?:percentage|percent)/i.test(words) && ansUnits.length && !ansUnits.includes("%") && !mcq) {
    f.push(finding("A_PCTUNIT", "info", "answer", "The question asks for a percentage but the answer has no % sign."));
  }

  // ---- WORKING ----------------------------------------------------------
  const guide = q.markingGuide;
  if (!guide) {
    f.push(finding("G_MISSING", mcq ? "info" : "warn", "working", "There is no worked solution / marking guide."));
  } else {
    const ar = qckArithmetic(guide);
    ar.slips.slice(0, 6).forEach(s => {
      f.push(finding("G_ARITH", "bad", "working", `A sum in the working is wrong: “${s.left} = ${s.right}” — it works out to ${s.got}, not ${s.wrote}.`, { line: s.line }));
    });
    if (ar.slips.length > 6) f.push(finding("G_ARITH", "bad", "working", `…and ${ar.slips.length - 6} more wrong sums in the working.`));
    if (ar.checked && !ar.slips.length) {
      f.push(finding("G_ARITH_OK", "info", "working", `${ar.checked} sum${ar.checked === 1 ? "" : "s"} in the working re-worked — all correct.`));
    }
    // The working should arrive at the answer it claims.
    if (ansNums.length && !mcq) {
      const gNums = qckNumbersIn(guide);
      const main = ansNums.filter(n => Number.isFinite(n));
      const reached = main.every(a => gNums.some(b => nearlyEqual(a, b, Math.max(1e-6, Math.abs(a) * 1e-6)) || nearlyEqual(a * 100, b, 1e-6) || nearlyEqual(a / 100, b, 1e-9)));
      if (main.length && !reached && gNums.length) {
        f.push(finding("G_NOTREACHED", "warn", "working", `The working never arrives at ${main.length === 1 ? "the answer, " + fmt(main[0]) : "every number in the answer"} — the answer and the working may disagree.`));
      }
    }
    if (mcq && q.correctOption != null && options[q.correctOption]) {
      const kn = qckNumbersIn(options[q.correctOption]);
      const gNums = qckNumbersIn(guide);
      if (kn.length === 1 && gNums.length && !gNums.some(b => nearlyEqual(kn[0], b, Math.max(1e-6, Math.abs(kn[0]) * 1e-6)))) {
        // Does the working reach ANOTHER option's value instead?
        const otherIdx = options.findIndex((o, i) => i !== q.correctOption && (() => { const on = qckNumbersIn(o); return on.length === 1 && gNums.some(b => nearlyEqual(on[0], b, 1e-6)); })());
        if (otherIdx >= 0 && gNums.length && nearlyEqual(qckNumbersIn(options[otherIdx])[0], gNums[gNums.length - 1], 1e-6)) {
          f.push(finding("G_OTHEROPTION", "bad", "working", `The working ends at ${fmt(gNums[gNums.length - 1])}, which is option ${otherIdx + 1} — but the key marks option ${q.correctOption + 1}.`));
        } else {
          f.push(finding("G_NOTREACHED", "warn", "working", `The working never arrives at the marked option's value (${fmt(kn[0])}).`));
        }
      }
    }
  }

  // ---- FILING ---------------------------------------------------------
  if (!q.level) f.push(finding("F_LEVEL", "info", "filing", "No level is set (P1–P6), so the games cannot tell who it suits."));
  if (!q.los.length) f.push(finding("F_LOS", "info", "filing", "It is not filed under any syllabus objective."));
  const lv = q.level.match(/^P([1-6])$/i);
  if (lv && q.los.length) {
    const higher = q.los.map(id => (id.match(/^P([1-6])\./) || [])[1]).filter(Boolean).map(Number).filter(n => n > Number(lv[1]));
    if (higher.length) {
      f.push(finding("F_LEVELLOS", "warn", "filing", `It is labelled ${q.level.toUpperCase()} but filed under a P${Math.max(...higher)} objective, so the games treat it as P${Math.max(...higher)}.`));
    }
  }

  return f;
}

// The worst severity in a list of findings: "bad" | "warn" | "info" | "".
export function qckWorst(findings) {
  let best = "", rank = 0;
  (findings || []).forEach(x => { const r = QCK_SEV[x && x.sev] || 0; if (r > rank) { rank = r; best = x.sev; } });
  return best;
}
export function qckCounts(findings) {
  const c = { bad: 0, warn: 0, info: 0 };
  (findings || []).forEach(x => { if (x && c[x.sev] != null) c[x.sev]++; });
  return c;
}

// ---------------------------------------------------------------------
// THE VERDICT — three layers, one status.
//
//   rules     : findings from qckRules
//   sense     : { verdict: "green"|"amber"|"red", stale? } | { error } | null
//   solve     : { tone: "good"|"warn"|"bad"|"idle", status } | { error } | null
//   wanted    : { sense: bool, solve: bool } — which AI layers this run asked
//               for, so a layer nobody asked for is not counted as a failure.
//
// RED if anything is red. AMBER if anything is amber. GREEN needs every layer
// that was asked for to have answered. "Couldn't check" only when the AI was
// asked and NOTHING answered, and the rules found nothing worse than info —
// a rule that found a real fault is still worth showing in red.
// ---------------------------------------------------------------------
export function qckVerdict({ rules, sense, solve, wanted, state, stale } = {}) {
  if (state === "running") return QCK_STATUS.running;
  if (state === "pending") return QCK_STATUS.pending;
  const worst = qckWorst(rules);
  const senseV = sense && !sense.error ? sense.verdict : null;
  const solveT = solve && !solve.error ? solve.tone : null;
  const want = wanted || { sense: !!sense, solve: !!solve };
  if (worst === "bad" || senseV === "red" || solveT === "bad") return QCK_STATUS.wrong;
  if (stale) return QCK_STATUS.stale;
  if (worst === "warn" || senseV === "amber" || solveT === "warn") return QCK_STATUS.look;
  const askedAi = want.sense || want.solve;
  if (!askedAi) return QCK_STATUS.rules;
  const senseOk = !want.sense || senseV === "green";
  const solveOk = !want.solve || solveT === "good";
  const anyAnswered = senseV != null || (solveT != null && solveT !== "idle");
  if (!anyAnswered) return QCK_STATUS.failed;
  if (senseOk && solveOk) return QCK_STATUS.ok;
  // One layer answered green and the other could not run: still worth a look,
  // because only half the check happened.
  return QCK_STATUS.look;
}

// Why a row has its status, in one line — the table's "reason" text.
export function qckReason({ rules, sense, solve }) {
  const bad = (rules || []).filter(x => x.sev === "bad");
  const warn = (rules || []).filter(x => x.sev === "warn");
  if (solve && solve.tone === "bad" && solve.label) return solve.label;
  if (sense && sense.verdict === "red" && sense.summary) return sense.summary;
  if (bad.length) return bad[0].msg;
  if (solve && solve.tone === "warn" && solve.label) return solve.label;
  if (sense && sense.verdict === "amber" && sense.summary) return sense.summary;
  if (warn.length) return warn[0].msg;
  if (sense && sense.summary) return sense.summary;
  if (solve && solve.label) return solve.label;
  return "";
}

// ---------------------------------------------------------------------
// The table's sort, filter and search — pure so the tests can pin them.
// ---------------------------------------------------------------------
export const QCK_FILTERS = [
  { id: "all", label: "All" },
  { id: "attention", label: "Needs a look" },
  { id: "wrong", label: "🔴 Wrong" },
  { id: "look", label: "🟠 Worth a look" },
  { id: "ok", label: "🟢 Right" },
  { id: "failed", label: "⚪ Couldn't check" },
  { id: "unchecked", label: "Not AI-checked" },
  { id: "stale", label: "🔘 Changed since" }
];
export function qckFilterMatch(filter, row) {
  const s = row && row.status ? row.status.id : "";
  switch (filter) {
    case "attention": return s === "wrong" || s === "look" || s === "failed" || s === "stale";
    case "wrong": return s === "wrong";
    case "look": return s === "look";
    case "ok": return s === "ok" || s === "rules";
    case "failed": return s === "failed";
    case "unchecked": return !row.aiAt;
    case "stale": return s === "stale";
    default: return true;
  }
}
export const QCK_SORTS = [
  { id: "worst", label: "Worst first" },
  { id: "order", label: "Bank order" },
  { id: "recent", label: "Newest question first" },
  { id: "checked", label: "Most recently checked" },
  { id: "title", label: "Title A–Z" }
];
export function qckSortRows(rows, sort) {
  const list = (rows || []).slice();
  const st = r => (r.status ? r.status.rank : 9);
  const ruleWeight = r => { const c = qckCounts(r.rules); return -(c.bad * 100 + c.warn * 10 + c.info); };
  const by = {
    worst: (a, b) => st(a) - st(b) || ruleWeight(a) - ruleWeight(b) || (a.order - b.order),
    order: (a, b) => a.order - b.order,
    recent: (a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")) || a.order - b.order,
    checked: (a, b) => String(b.aiAt || "").localeCompare(String(a.aiAt || "")) || a.order - b.order,
    title: (a, b) => String(a.title || "").localeCompare(String(b.title || ""), undefined, { sensitivity: "base", numeric: true }) || a.order - b.order
  }[sort] || ((a, b) => a.order - b.order);
  return list.sort(by);
}
export function qckTally(rows) {
  const t = { total: 0, wrong: 0, look: 0, ok: 0, failed: 0, stale: 0, unchecked: 0, aiChecked: 0, running: 0, pending: 0 };
  (rows || []).forEach(r => {
    t.total++;
    const s = r.status ? r.status.id : "";
    if (s === "wrong") t.wrong++;
    else if (s === "look") t.look++;
    else if (s === "ok" || s === "rules") t.ok++;
    else if (s === "failed") t.failed++;
    else if (s === "stale") t.stale++;
    else if (s === "running") t.running++;
    else if (s === "pending") t.pending++;
    if (r.aiAt) t.aiChecked++; else t.unchecked++;
  });
  return t;
}

// ---------------------------------------------------------------------
// The report, as CSV. Every field is quoted, and a cell starting with = + -
// @ is prefixed with ' so a spreadsheet never runs it as a formula.
// ---------------------------------------------------------------------
export function qckCsvCell(v) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
export function qckCsv(rows) {
  const head = ["#", "Question", "Where", "Level", "Status", "Reason", "Rule problems", "Makes sense", "Your key", "ChatGPT", "Gemini", "Checked at", "Id"];
  const lines = [head.map(qckCsvCell).join(",")];
  (rows || []).forEach((r, i) => {
    const solve = r.solve || {};
    const eng = id => { const x = (solve.results || []).find(e => e && e.engine === id); return x ? (x.ok ? x.answer || (x.optionNumber ? `option ${x.optionNumber}` : "") : `failed: ${x.error || ""}`) : ""; };
    lines.push([
      i + 1, r.title, r.where, r.level, r.status ? r.status.label : "", r.reason || "",
      (r.rules || []).filter(x => x.sev !== "info").map(x => x.msg).join(" | "),
      r.sense && r.sense.verdict ? `${r.sense.verdict}${r.sense.summary ? ": " + r.sense.summary : ""}` : "",
      r.key || "", eng("openai"), eng("gemini"), r.aiAt || "", r.id
    ].map(qckCsvCell).join(","));
  });
  return lines.join("\r\n");
}

// ---------------------------------------------------------------------
// The device-local store of AI results. A sense check is also written onto
// the question itself (q.aiChecks) when the teacher asks; the two-engine
// work-out has nowhere in the bank to live, so it is kept here — keyed by
// question id and signed with what it read, so an edit shows as "changed".
// ---------------------------------------------------------------------
export const QCK_STORE_KEY = "mq_question_checker_v1";
export const QCK_STORE_MAX = 600;
export function qckStoreClean(raw) {
  const out = { v: 1, rows: {} };
  const rows = raw && typeof raw === "object" && raw.rows && typeof raw.rows === "object" ? raw.rows : {};
  const list = Object.keys(rows).map(id => [id, rows[id]]).filter(([id, r]) => id && r && typeof r === "object" && r.at);
  list.sort((a, b) => String(b[1].at).localeCompare(String(a[1].at)));
  list.slice(0, QCK_STORE_MAX).forEach(([id, r]) => { out.rows[id] = r; });
  return out;
}
// A result trimmed for storage: long workings cut, nothing the table does not
// read. Keeps the store well inside localStorage's few megabytes.
export function qckStoreEntry({ sig, at, wanted, sense, solve, error }) {
  const cut = (s, n) => String(s == null ? "" : s).slice(0, n);
  const e = { sig: cut(sig, 200), at: at || new Date().toISOString(), wanted: { sense: !!(wanted && wanted.sense), solve: !!(wanted && wanted.solve) } };
  if (sense) {
    e.sense = sense.error ? { error: cut(sense.error, 300) } : {
      verdict: sense.verdict, summary: cut(sense.summary, 400),
      issues: (sense.issues || []).slice(0, 8).map(x => cut(x, 300)),
      checks: sense.checks || {}, at: sense.at || e.at
    };
  }
  if (solve) {
    e.solve = solve.error ? { error: cut(solve.error, 300) } : {
      status: solve.status, tone: solve.tone, label: cut(solve.label, 120), rec: cut(solve.rec, 900),
      results: (solve.results || []).slice(0, 3).map(r => r.ok ? {
        engine: r.engine, label: r.label, model: r.model, ok: true,
        answer: cut(r.answer, 200), optionNumber: r.optionNumber || null,
        working: cut(r.working, 700), stated: r.stated, guide: r.guide,
        issues: (r.issues || []).slice(0, 6).map(x => cut(x, 260)), confidence: r.confidence
      } : { engine: r.engine, label: r.label, model: r.model, ok: false, error: cut(r.error, 300) }),
      agreeKey: solve.agreeKey || {},
      consensus: solve.consensus || null
    };
  }
  if (error) e.error = cut(error, 300);
  return e;
}

// What both engines agree the answer is, when they agree with each other and
// NOT with the key — the one case where "✍️ Use this answer" is offered. For
// an MCQ it is the option number they both chose.
export function qckConsensus(results, agreeFn) {
  const good = (results || []).filter(r => r && r.ok && (r.answer || r.optionNumber));
  if (good.length < 2) return null;
  const [a, b] = good;
  if (a.optionNumber && b.optionNumber) return a.optionNumber === b.optionNumber ? { optionNumber: a.optionNumber, answer: a.answer } : null;
  return typeof agreeFn === "function" && agreeFn(a.answer, b.answer) ? { answer: a.answer.length <= b.answer.length ? a.answer : b.answer } : null;
}
