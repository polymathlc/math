// =====================================================================
// 🗺️ SYLLABUS WORKSHEETS — the MOE syllabus, in the order schools teach it,
// one worksheet per topic: 📘 notes + 🧪 app QR, ⚡ drill, 🧠 problem sums.
//
// Zhi Kai (2026-12-13): "i want my worksheets to 1) follow the moe syllabus in
// chronological order 2) have a notes section with app and QR code on the
// worksheet to scan and access the app to learn about the concepts using an
// interactive app 3) a drill section for math 4) problem sums for math …
// start from P5, then P6, then P4."
//
// This file is a PURE ES MODULE: no DOM, no Firebase, no network. Three
// readers share it, so they can never disagree about a topic:
//   • index.html — the 🗺️ Syllabus Worksheets page (teachers): the timeline,
//                  problem sums picked from the question bank by syllabus
//                  objective, the print through the worksheet printer.
//   • tools/syllabus-worksheets-tests.mjs — every topic module validated,
//                  every drill re-worked, every built-in answer re-checked.
//   • tools/syllabus-worksheets-browser.mjs — the real page, printed.
//
// THE TIMELINE (SW_LEVELS) is the MOE Primary Mathematics Syllabus (2021) —
// the same content as MOE_SYLLABUS in index.html, by objective id — put in
// the order the schools' schemes of work teach it (2025–2026 SOW outlines of
// Tampines North Primary and Henry Park Primary, which agree for P5). Where a
// school teaches a topic in another year from the syllabus (Ratio and Average
// are P5 content, often taught at the start of P6), the SYLLABUS decides the
// level and the school calendar decides the position.
//
// Speed is out of the syllabus (v1.123.0): it has no topic here, and nothing
// in a topic module may say "speed" or use km/h, m/s, m/min or cm/s.
//
// EACH TOPIC has, in the repo:
//   concept-apps/<level>/<nn>-<slug>.html  — the interactive concept app the
//       worksheet's QR opens (a static page on GitHub Pages, no sign-in).
//   syllabus-topics/<level>/<nn>-<slug>.js — the notes, the drill generator
//       and four built-in problem sums (a top-up when the bank is thin).
// Ids (`p5-04-mixed-numbers`, `sw27_p5_04_q1`) are PERMANENT: a built-in sum
// becomes a bank doc id when it is filed into Vetting. Append, never renumber.
// =====================================================================

export const SW_VERSION = "2027.1";
export const SW_SOURCE = "syllabusWorksheets";
export const SW_CREATED_BY = "Syllabus Worksheets";
export const SW_SPEED_RE = /\bspeeds?\b|\b(?:km|m|cm)\s*\/\s*(?:h|min|s)\b|\bkm\s*per\s*h(?:our)?\b|\bmetres?\s+per\s+(?:second|minute)\b/i;

// The order of the levels on the page is the order Zhi Kai asked for them in.
export const SW_LEVEL_ORDER = ["P5", "P6", "P4"];

const t = (level, n, slug, term, weeks, title, los, extra = {}) => {
  const nn = String(n).padStart(2, "0");
  const lv = level.toLowerCase();
  return {
    id: `${lv}-${nn}-${slug}`, n, nn, slug, level, term, weeks, title, los,
    app: `concept-apps/${lv}/${nn}-${slug}.html`,
    module: `syllabus-topics/${lv}/${nn}-${slug}.js`,
    ...extra,
  };
};

export const SW_LEVELS = [
  {
    level: "P5", name: "Primary 5", ready: true,
    blurb: "Big numbers and the four operations, fractions as division and fraction operations, area of triangle and volume, decimals, rate, percentage, angles and shapes. (Ratio and Average are P6 topics in the 2021 syllabus.)",
    topics: [
      t("P5", 1, "numbers-to-10-million", 1, "1", "Numbers to 10 Million", ["P5.WN.1.1"]),
      t("P5", 2, "whole-number-operations", 1, "2–5", "Four Operations of Whole Numbers", ["P5.WN.2.1", "P5.WN.2.2", "P5.WN.2.3", "P5.WN.2.4"]),
      t("P5", 3, "fraction-and-division", 1, "6–7", "Fraction and Division", ["P5.FR.1.1", "P5.FR.1.2"]),
      t("P5", 4, "mixed-numbers", 1, "8–10", "Adding and Subtracting Mixed Numbers", ["P5.FR.2.1", "P5.FR.2.6"]),
      t("P5", 5, "multiplying-fractions", 2, "1–2", "Multiplying Fractions", ["P5.FR.2.2", "P5.FR.2.3", "P5.FR.2.4", "P5.FR.2.5", "P5.FR.2.6"]),
      t("P5", 6, "area-of-triangle", 2, "3–4", "Area of Triangle", ["P5.AV.1.1", "P5.AV.1.2", "P5.AV.1.3"]),
      t("P5", 7, "volume", 2, "4–7", "Volume of Cube and Cuboid", ["P5.AV.2.1", "P5.AV.2.2", "P5.AV.2.3", "P5.AV.2.4", "P5.AV.2.5", "P5.AV.2.6"]),
      t("P5", 8, "decimals", 2, "8–10", "Decimals: × and ÷ by 10, 100, 1000 and Measurement", ["P5.DEC.1.1", "P5.DEC.1.2", "P5.DEC.1.3"]),
      t("P5", 9, "rate", 3, "1–2", "Rate", ["P5.RS.1.1", "P5.RS.1.2", "P5.RS.1.3"]),
      t("P5", 10, "percentage", 3, "3–5", "Percentage", ["P5.PCT.1.1", "P5.PCT.1.2", "P5.PCT.1.3", "P5.PCT.1.4", "P5.PCT.1.5"]),
      t("P5", 11, "angles", 3, "5–7", "Angles", ["P5.GEO.1.1", "P5.GEO.1.2", "P5.GEO.1.3", "P5.GEO.1.4"]),
      t("P5", 12, "triangles", 3, "8–10", "Properties of Triangles", ["P5.GEO.2.1", "P5.GEO.2.2", "P5.GEO.2.3"]),
      t("P5", 13, "quadrilaterals", 4, "2–4", "Parallelogram, Rhombus and Trapezium", ["P5.GEO.3.1", "P5.GEO.3.2"]),
    ],
  },
  {
    level: "P6", name: "Primary 6", ready: true,
    blurb: "Fraction division, ratio, percentage change, angles in composite figures, circles, volume, average and algebra — before the PSLE revision months.",
    topics: [
      t("P6", 1, "dividing-fractions", 1, "1–4", "Dividing Fractions", ["P6.FR.1.1", "P6.FR.1.2", "P6.FR.1.3"]),
      t("P6", 10, "ratio", 1, "4–6", "Ratio", ["P6.RAT.1.3", "P6.RAT.1.4", "P6.RAT.1.5", "P6.RAT.1.6", "P6.RAT.1.7", "P6.RAT.1.8", "P6.RAT.1.1", "P6.RAT.1.9"],
        { alsoLos: ["P5.RAT.1.1", "P5.RAT.1.2", "P5.RAT.1.3", "P5.RAT.1.4", "P5.RAT.1.5", "P5.RAT.1.6", "P5.RAT.1.7", "P6.RAT.1.2"] }),
      t("P6", 3, "percentage", 1, "7–9", "Percentage: the Whole and Percentage Change", ["P6.PCT.1.1", "P6.PCT.1.2", "P6.PCT.1.3"]),
      t("P6", 4, "angles-in-figures", 1, "9–10", "Angles in Geometrical Figures", ["P6.GEO.1.1"]),
      t("P6", 5, "circles", 2, "2–5", "Circles", ["P6.AV.1.1", "P6.AV.1.2", "P6.AV.1.3"]),
      t("P6", 6, "volume", 2, "5–8", "Volume: Finding the Missing Dimension", ["P6.AV.2.1", "P6.AV.2.2", "P6.AV.2.3", "P6.AV.2.4", "P6.AV.2.5"]),
      t("P6", 11, "average", 2, "9–10", "Average", ["P6.DA.1.1", "P6.DA.1.2"], { alsoLos: ["P5.DA.1.1", "P5.DA.1.2"] }),
      t("P6", 9, "algebra", 3, "1–2", "Algebra", ["P6.ALG.1.1", "P6.ALG.1.2", "P6.ALG.1.3", "P6.ALG.1.4", "P6.ALG.1.5"]),
    ],
  },
  {
    level: "P4", name: "Primary 4", ready: true,
    blurb: "Numbers to 100 000, factors and multiples, the four operations, tables and line graphs, fractions, angles and shapes, decimals, pie charts, area and perimeter, nets and symmetry.",
    topics: [
      t("P4", 1, "numbers-to-100000", 1, "1–3", "Numbers to 100 000", ["P4.WN.1.1", "P4.WN.1.2", "P4.WN.1.3", "P4.WN.1.4", "P4.WN.1.5", "P4.WN.1.6"]),
      t("P4", 2, "factors-and-multiples", 1, "3–5", "Factors and Multiples", ["P4.WN.2.1", "P4.WN.2.2", "P4.WN.2.3", "P4.WN.2.4", "P4.WN.2.5"]),
      t("P4", 3, "whole-number-operations", 1, "6–8", "Four Operations of Whole Numbers", ["P4.WN.3.1", "P4.WN.3.2", "P4.WN.3.3"]),
      t("P4", 4, "tables-and-line-graphs", 1, "9–10", "Tables and Line Graphs", ["P4.DRI.1.1", "P4.DRI.1.2", "P4.DRI.1.3"]),
      t("P4", 5, "mixed-numbers", 2, "1–2", "Mixed Numbers and Improper Fractions", ["P4.FR.1.1"]),
      t("P4", 6, "fraction-of-a-set", 2, "2–3", "Fraction of a Set", ["P4.FR.2.1"]),
      t("P4", 7, "adding-subtracting-fractions", 2, "3–5", "Adding and Subtracting Fractions", ["P4.FR.3.1", "P4.FR.3.2"]),
      t("P4", 8, "angles", 2, "6–7", "Angles", ["P4.GEO.1.1", "P4.GEO.1.2", "P4.GEO.1.3"]),
      t("P4", 9, "rectangles-and-squares", 2, "7–8", "Rectangles and Squares", ["P4.GEO.2.1", "P4.GEO.2.2"]),
      t("P4", 10, "decimals", 3, "1–2", "Decimals up to 3 Decimal Places", ["P4.DEC.1.1", "P4.DEC.1.2", "P4.DEC.1.3", "P4.DEC.1.4", "P4.DEC.1.5", "P4.DEC.1.6"]),
      t("P4", 11, "decimal-operations", 3, "2–5", "Four Operations of Decimals", ["P4.DEC.2.1", "P4.DEC.3.1", "P4.DEC.3.2", "P4.DEC.3.3"]),
      t("P4", 15, "pie-charts", 3, "6–7", "Pie Charts", ["P4.DRI.1.4", "P4.DRI.1.5"], { alsoLos: ["P6.DRI.1.1", "P6.DRI.1.2"] }),
      t("P4", 12, "area-and-perimeter", 3, "8–10", "Area and Perimeter", ["P4.AV.1.1", "P4.AV.1.2", "P4.AV.1.3"]),
      t("P4", 16, "nets", 4, "1–2", "Nets", ["P4.GEO.4.1", "P4.GEO.4.2", "P4.GEO.4.3", "P4.GEO.4.4"], { alsoLos: ["P6.GEO.2.1", "P6.GEO.2.2", "P6.GEO.2.3"] }),
      t("P4", 14, "line-symmetry", 4, "2–4", "Line Symmetry", ["P4.GEO.3.1", "P4.GEO.3.2", "P4.GEO.3.3"]),
    ],
  },
];

// Each topic's place in its level's teaching order (1, 2, 3 …). The id's
// number is permanent and only ever appended, so after the 2021 re-levelling
// it no longer says where a topic is taught: "p6-10-ratio" is P6's 2nd topic.
SW_LEVELS.forEach(L => L.topics.forEach((x, i) => { x.pos = i + 1; }));

// Topics taken OFF the timeline when it was checked against MOE's 2021 Primary
// Mathematics syllabus (CPDD, Primary One to Six, updated 2023), the syllabus
// P4–P6 are taught and examined on now. Their files stay in the repo so a QR
// on a sheet that was already printed still opens its app; ids are never
// reused. `now` names the topic that replaces it, when there is one.
export const SW_RETIRED = [
  { id: "p5-14-ratio", reason: "Ratio is a P6 topic in the 2021 syllabus", now: "p6-10-ratio" },
  { id: "p5-15-average", reason: "Average is a P6 topic in the 2021 syllabus", now: "p6-11-average" },
  { id: "p6-02-ratio", reason: "P6 Ratio is one topic in the 2021 syllabus (a:b, equivalent ratios, dividing in a ratio, fraction and ratio)", now: "p6-10-ratio" },
  { id: "p6-07-pie-charts", reason: "Pie Charts is a P4 topic in the 2021 syllabus", now: "p4-15-pie-charts" },
  { id: "p6-08-nets", reason: "Nets is a P4 topic in the 2021 syllabus", now: "p4-16-nets" },
  { id: "p4-13-time", reason: "Seconds and the 24-hour clock are taught in P3 in the 2021 syllabus", now: "" },
];

// Objectives the app's MOE_SYLLABUS tree still lists at their OLD level, and
// that the 2021 syllabus no longer teaches there. They are not on the
// timeline; the value says where the content went ("" = not at P4–P6 now).
// The ids stay valid on bank questions — a topic's `alsoLos` still matches them.
export const SW_OLD_SYLLABUS_LOS = {
  "P5.RAT.1.1": "P6.RAT.1.3", "P5.RAT.1.2": "P6.RAT.1.4", "P5.RAT.1.3": "P6.RAT.1.5", "P5.RAT.1.4": "P6.RAT.1.6",
  "P5.RAT.1.5": "P6.RAT.1.7", "P5.RAT.1.6": "P6.RAT.1.8", "P5.RAT.1.7": "P6.RAT.1.9",
  "P6.RAT.1.2": "P6.RAT.1.9",
  "P5.DA.1.1": "P6.DA.1.1", "P5.DA.1.2": "P6.DA.1.2",
  "P6.DRI.1.1": "P4.DRI.1.4", "P6.DRI.1.2": "P4.DRI.1.5",
  "P6.GEO.2.1": "P4.GEO.4.1", "P6.GEO.2.2": "P4.GEO.4.3", "P6.GEO.2.3": "P4.GEO.4.4",
  "P4.GEO.1.4": "", "P4.GEO.1.5": "",
  "P4.MEA.1.1": "", "P4.MEA.1.2": "", "P4.MEA.1.3": "",
};

export const SW_TERM_NAMES = { 1: "Term 1", 2: "Term 2", 3: "Term 3", 4: "Term 4" };

export function swLevel(level) {
  return SW_LEVELS.find(L => L.level === String(level || "").toUpperCase()) || null;
}
export function swAllTopics() {
  return SW_LEVELS.flatMap(L => L.topics);
}
export function swTopicById(id) {
  return swAllTopics().find(x => x.id === id) || null;
}
// The topics of a level grouped by term, in teaching order.
export function swTerms(level) {
  const L = swLevel(level);
  if (!L) return [];
  const out = [];
  L.topics.forEach(x => {
    let g = out.find(o => o.term === x.term);
    if (!g) { g = { term: x.term, name: SW_TERM_NAMES[x.term] || `Term ${x.term}`, topics: [] }; out.push(g); }
    g.topics.push(x);
  });
  return out;
}
// "P5 · Topic 4 · Adding and Subtracting Mixed Numbers"
export function swSheetTitle(meta) {
  return `${meta.level} · Topic ${meta.pos || meta.n} · ${meta.title}`;
}
export function swWhenText(meta) {
  return `${SW_TERM_NAMES[meta.term] || "Term " + meta.term} · Week${/[–-]/.test(meta.weeks) ? "s" : ""} ${meta.weeks}`;
}
// The app's address, resolved against the page that prints the sheet, so a
// sheet printed from polymathlc.github.io/math/ and one printed from
// polymathlc.com.sg/math/ each point at their own copy.
export function swAppUrl(meta, base) {
  try { return new URL(meta.app, base).href; } catch (e) { return meta.app; }
}

// ---------------------------------------------------------------------
// VALIDATING A TOPIC MODULE — the contract every syllabus-topics file keeps.
// Returns a list of problems (empty = good). The tests run it on every
// topic; the page runs it too and refuses to print a broken module.
// ---------------------------------------------------------------------
export const SW_DRILL_COUNT = 20;
export const SW_BUILTIN_COUNT = 4;
function swText(x) { return typeof x === "string" && x.trim().length > 0; }
export function swValidateTopic(meta, mod) {
  const problems = [];
  const say = m => problems.push(`${meta && meta.id}: ${m}`);
  if (!meta) return ["no timeline entry"];
  if (!mod || typeof mod !== "object") return [`${meta.id}: module has no default export`];
  if (mod.id !== meta.id) say(`id "${mod.id}" should be "${meta.id}"`);
  const n = mod.notes || {};
  if (!swText(n.big)) say("notes.big is missing");
  if (!Array.isArray(n.learn) || n.learn.length < 2 || !n.learn.every(swText)) say("notes.learn needs 2+ lines");
  if (!Array.isArray(n.keyIdeas) || n.keyIdeas.length < 2 || n.keyIdeas.length > 6 || !n.keyIdeas.every(k => k && swText(k.title) && swText(k.text))) say("notes.keyIdeas needs 2–6 {title, text}");
  const ex = n.example || {};
  if (!swText(ex.question) || !Array.isArray(ex.steps) || ex.steps.length < 2 || !ex.steps.every(swText) || !swText(ex.answer)) say("notes.example needs question, 2+ steps, answer");
  if (!Array.isArray(n.vocab) || !n.vocab.every(v => v && swText(v.term) && swText(v.meaning))) say("notes.vocab must be [{term, meaning}]");
  if (n.watchOut && (!Array.isArray(n.watchOut) || !n.watchOut.every(swText))) say("notes.watchOut must be strings");
  const d = mod.drill || {};
  if (!swText(d.title)) say("drill.title is missing");
  if (typeof d.make !== "function") say("drill.make(seed) is missing");
  else {
    for (const seed of [1, 2, 20271, 987654]) {
      let items;
      try { items = d.make(seed); } catch (e) { say(`drill.make(${seed}) threw ${e && e.message}`); continue; }
      if (!Array.isArray(items) || items.length < SW_DRILL_COUNT) { say(`drill.make(${seed}) gave ${items && items.length} items, needs ${SW_DRILL_COUNT}`); continue; }
      if (!items.every(it => it && swText(it.q) && swText(String(it.a == null ? "" : it.a)))) say(`drill.make(${seed}) has an item without q or a`);
      const again = d.make(seed);
      if (JSON.stringify(again) !== JSON.stringify(items)) say(`drill.make(${seed}) is not repeatable`);
      const qs = new Set(items.slice(0, SW_DRILL_COUNT).map(it => it.q));
      if (qs.size < SW_DRILL_COUNT - 2) say(`drill.make(${seed}) repeats itself (${qs.size} different)`);
      if (items.some(it => SW_SPEED_RE.test(it.q + " " + it.a + " " + (it.w || "")))) say("a drill item mentions speed");
      // `w` (optional): one line of working shown by the drill app after an answer.
      if (items.some(it => it.w != null && (typeof it.w !== "string" || !it.w.trim() || it.w.length > 140))) say(`drill.make(${seed}) has a working line (w) that is not 1–140 characters`);
    }
  }
  const ps = mod.problemSums;
  if (!Array.isArray(ps) || ps.length < SW_BUILTIN_COUNT) say(`problemSums needs ${SW_BUILTIN_COUNT}`);
  else {
    const prefix = `sw27_${meta.level.toLowerCase()}_${meta.nn}_q`;
    const levelLo = new RegExp(`^${meta.level}\\.`);
    ps.forEach((q, i) => {
      const where = `problemSums[${i}]`;
      if (q.id !== prefix + (i + 1)) say(`${where}.id should be ${prefix + (i + 1)}`);
      if (!swText(q.title)) say(`${where}.title missing`);
      if (!swText(q.text)) say(`${where}.text missing`);
      if (/[_^]/.test(q.text || "")) say(`${where}.text uses _ or ^ (write ² ³ instead)`);
      if (!Number.isInteger(q.marks) || q.marks < 2 || q.marks > 5) say(`${where}.marks should be 2–5`);
      if (!swText(q.expected)) say(`${where}.expected missing`);
      if (!Array.isArray(q.working) || q.working.length < 2 || !q.working.every(swText)) say(`${where}.working needs 2+ lines`);
      if (!Array.isArray(q.los) || !q.los.length || !q.los.every(id => levelLo.test(id))) say(`${where}.los must be ${meta.level} objective ids`);
      if (SW_SPEED_RE.test([q.title, q.text, q.expected].concat(q.working || []).join(" "))) say(`${where} mentions speed`);
    });
  }
  const allText = JSON.stringify({ notes: n, title: d.title, instructions: d.instructions });
  if (SW_SPEED_RE.test(allText)) say("the notes mention speed");
  return problems;
}

// The drill for a sheet: the module's own generator, cut to the count.
export function swDrillItems(mod, seed, count = SW_DRILL_COUNT) {
  if (!mod || !mod.drill || typeof mod.drill.make !== "function") return [];
  return mod.drill.make(Number(seed) >>> 0).slice(0, count).map((it, i) => {
    const out = { n: i + 1, q: String(it.q), a: String(it.a) };
    if (it.w != null && String(it.w).trim()) out.w = String(it.w);
    return out;
  });
}
// A sheet's seed: the same topic printed twice the same day is the same
// sheet; ↻ New drill moves it on.
export function swDaySeed(meta, date = new Date()) {
  const key = `${meta.id}|${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 900000 + 100000;
}

// ---------------------------------------------------------------------
// PROBLEM SUMS FROM THE BANK — matched by syllabus objective first.
//   score 3 per objective the question is filed under that belongs to the
//   topic; +1 when its topic / concept label names the topic; −2 when it is
//   filed at another level. A question with no matching objective and no
//   matching label is not a match at all. MCQs are drills, not problem sums,
//   so they are left out, and so is anything with no wording.
// ---------------------------------------------------------------------
const SW_STOP = new Set(["and", "of", "the", "a", "by", "to", "up", "in", "on", "numbers", "number", "four", "operations"]);
export function swTopicWords(meta) {
  return meta.title.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(w => w.length > 2 && !SW_STOP.has(w));
}
export function swIsMcq(q) {
  return !!(q && Array.isArray(q.options) && q.options.filter(o => String(o || "").trim()).length >= 2);
}
export function swQuestionText(q) {
  return (q && Array.isArray(q.blocks) ? q.blocks : [])
    .filter(b => b && (b.type === "text" || b.type === "table"))
    .map(b => String(b.content || b.text || ""))
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export function swLevelOf(q) {
  const m = String((q && q.level) || "").toUpperCase().match(/P[1-6]/);
  return m ? m[0] : "";
}
export function swMatchScore(q, meta) {
  if (!q || !meta) return 0;
  const los = Array.isArray(q.los) ? q.los : [];
  const hits = los.filter(id => meta.los.includes(id)).length;
  // `alsoLos`: the same content filed under its OLD level's objective ids
  // (a ratio question tagged P5.RAT before Ratio moved to P6). Such a hit
  // counts like a real one and the level it was filed at is not held
  // against it — the question did not move, the syllabus did.
  const moved = Array.isArray(meta.alsoLos) ? los.filter(id => meta.alsoLos.includes(id)).length : 0;
  const label = [q.topic].concat(Array.isArray(q.topics) ? q.topics : [], q.concept || "").join(" ").toLowerCase();
  const words = swTopicWords(meta);
  const labelHit = words.length > 0 && words.every(w => label.includes(w.replace(/s$/, "")));
  if (!hits && !moved && !labelHit) return 0;
  let score = (hits + moved) * 3 + (labelHit ? 1 : 0);
  const lv = swLevelOf(q);
  if (lv && lv !== meta.level && !moved) score -= 2;
  return Math.max(score, 0);
}
// `opts.visible(q)` — the app's syllabus rule (Speed hidden); `opts.exclude`
// — a Set of ids to leave out. Easy first: fewer marks, then shorter wording.
export function swMatchBank(bank, meta, opts = {}) {
  const visible = typeof opts.visible === "function" ? opts.visible : () => true;
  const exclude = opts.exclude || new Set();
  return (bank || [])
    .filter(q => q && q.id && !exclude.has(q.id) && !swIsMcq(q) && swQuestionText(q).length >= 25 && visible(q))
    .map(q => ({ q, score: swMatchScore(q, meta) }))
    .filter(x => x.score > 0)
    .sort((a, b) => (b.score - a.score)
      || ((Number(a.q.marks) || 3) - (Number(b.q.marks) || 3))
      || (swQuestionText(a.q).length - swQuestionText(b.q).length)
      || String(a.q.id).localeCompare(String(b.q.id)));
}
// The default pick: `count` sums, easy → hard, bank first; the built-in
// sums top up whatever the bank could not fill.
export const SW_DEFAULT_SUMS = 6;
export function swDefaultPick(matches, builtIns, count = SW_DEFAULT_SUMS) {
  const bank = matches.slice(0, count).map(x => x.q);
  const top = (builtIns || []).filter(b => !bank.some(q => q.id === b.id)).slice(0, Math.max(0, count - bank.length));
  const list = bank.concat(top);
  return list.sort((a, b) => (Number(a.marks) || 3) - (Number(b.marks) || 3)).map(q => q.id);
}

// A built-in sum as a bank-shaped question (the worksheet printer's and the
// Vetting button's shape). The working is the marking guide.
export function swBuiltInDoc(ps, meta, opts = {}) {
  const now = opts.now || new Date().toISOString();
  return {
    id: ps.id,
    title: ps.title,
    level: meta.level,
    topic: meta.title,
    topics: [meta.title],
    concept: meta.title,
    los: (ps.los || []).slice(),
    blocks: [{ id: ps.id + "_b1", type: "text", content: ps.text }],
    expected: ps.expected,
    markingGuide: (ps.working || []).concat([`Answer: ${ps.expected}`]).join("\n"),
    marks: ps.marks,
    source: SW_SOURCE,
    syllabusWorksheet: { pack: SW_VERSION, topic: meta.id },
    createdAt: opts.createdAt || now,
    createdBy: SW_CREATED_BY,
  };
}

// ---------------------------------------------------------------------
// PRINTING — the notes page, the drill page and the drill answers, as page
// sections for the worksheet printer (wsBuildDocumentHtml's preSections /
// postSections). Everything here is escaped through `esc`.
// ---------------------------------------------------------------------
export function swEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
// Plain text with "\n" → lines, and "a/b" fractions drawn stacked.
export function swRich(s) {
  return swEsc(s)
    .replace(/(^|[^\d/])(\d+)\/(\d+)(?![\d/])/g, (m, pre, a, b) => `${pre}<span class="sw-fr"><span>${a}</span><span>${b}</span></span>`)
    // A ratio never breaks across lines: "12 : 21" stays together.
    .replace(/(\d|\?) : (?=\d|\?)/g, "$1&nbsp;:&nbsp;")
    .replace(/\n/g, "<br>");
}
export function swShortUrl(url) {
  return String(url || "").replace(/^https?:\/\//, "").replace(/\.html$/, "");
}
export function swNotesSectionHtml(meta, mod, opts = {}) {
  const n = mod.notes;
  const qr = opts.qrSvg
    ? `<div class="sw-qrcard"><div class="sw-qr">${opts.qrSvg}</div><div class="sw-qrtext"><b>🧪 Scan me!</b><span>Explore this topic in the interactive app${mod.appTitle ? `: <i>${swEsc(mod.appTitle)}</i>` : ""}.</span><small>${swEsc(swShortUrl(opts.appUrl))}</small></div></div>`
    : "";
  const learn = n.learn.map(x => `<li>${swRich(x)}</li>`).join("");
  const ideas = n.keyIdeas.map((k, i) => `<div class="sw-idea"><div class="sw-idea-n">${i + 1}</div><div><b>${swRich(k.title)}</b><p>${swRich(k.text)}</p></div></div>`).join("");
  const ex = n.example;
  const steps = ex.steps.map(s => `<li>${swRich(s)}</li>`).join("");
  const vocab = (n.vocab || []).length
    ? `<div class="sw-box sw-vocab"><h3>📖 Words to know</h3><dl>${n.vocab.map(v => `<dt>${swRich(v.term)}</dt><dd>${swRich(v.meaning)}</dd>`).join("")}</dl></div>` : "";
  const watch = (n.watchOut || []).length
    ? `<div class="sw-box sw-watch"><h3>⚠️ Watch out</h3><ul>${n.watchOut.map(w => `<li>${swRich(w)}</li>`).join("")}</ul></div>` : "";
  return `<section class="ws-page sw-notes">
    <div class="sw-band"><span class="sw-band-tag">📘 Notes</span><span>${swEsc(meta.level)} · ${swEsc(swWhenText(meta))}</span></div>
    <div class="sw-notes-top">
      <div class="sw-notes-head"><h2>${swEsc(meta.title)}</h2><p class="sw-big">${swRich(n.big)}</p><h3>🎯 I will learn to…</h3><ul class="sw-learn">${learn}</ul></div>
      ${qr}
    </div>
    <h3 class="sw-h">💡 Key ideas</h3>
    <div class="sw-ideas">${ideas}</div>
    <div class="sw-box sw-example"><h3>✍️ Worked example</h3><p class="sw-exq">${swRich(ex.question)}</p><ol>${steps}</ol><p class="sw-exa"><b>Answer:</b> ${swRich(ex.answer)}</p></div>
    <div class="sw-pair">${vocab}${watch}</div>
  </section>`;
}
// Rough height (mm) of notes page 1 at the normal size, used to pick a
// roomier type size for light topics so page 1 is not left a third empty.
function swLinesOf(text, perLine) {
  return String(text || "").split("\n").reduce((t, part) => {
    const fr = /(^|[^\d/])\d+\/\d+(?![\d/])/.test(part);
    const n = Math.max(1, Math.ceil(part.replace(/(\d+)\/(\d+)/g, "ff").length / perLine));
    return t + n + (fr ? 0.5 * Math.min(n, 2) : 0);
  }, 0);
}
export function swNotesPage1Mm(notes) {
  const n = notes || {};
  const head = 9 + 5.5 * swLinesOf(n.big, 66) + 7 + (n.learn || []).reduce((t, x) => t + 5.1 * swLinesOf(x, 70) + 0.8, 0);
  const top = Math.max(head, 66);
  const ideas = n.keyIdeas || [];
  const card = (k, wide) => 7.5 + 4.8 * swLinesOf(k.title, wide ? 80 : 38) + 5.1 * swLinesOf(k.text, wide ? 92 : 43);
  let grid = 0;
  for (let i = 0; i < ideas.length; i += 2) {
    const wide = i + 1 >= ideas.length;
    grid += (wide ? card(ideas[i], true) : Math.max(card(ideas[i]), card(ideas[i + 1]))) + 3.5;
  }
  return 11 + top + 4 + 7 + grid;
}
// 0 = normal type, 1 = roomy, 2 = roomier (see .sw-r1 / .sw-r2).
export function swNotesRoomLevel(notes) {
  const spare = SW_PAGE_H_MM - swNotesPage1Mm(notes);
  return spare >= 66 ? 2 : spare >= 42 ? 1 : 0;
}
// The notes as a deliberate TWO-page spread (every P5 topic's notes ran past
// one A4 page, leaving a half-empty second sheet): page 1 is the big idea,
// the objectives, the app QR and the key ideas; page 2 is the worked example,
// the words to know, the watch-outs and a ruled "My notes" box that takes up
// the rest of the sheet for the pupil's own notes from the app.
export function swNotesPagesHtml(meta, mod, opts = {}) {
  const whole = swNotesSectionHtml(meta, mod, opts);
  const cut = whole.indexOf('<div class="sw-box sw-example">');
  const end = whole.lastIndexOf("</section>");
  if (cut < 0 || end < 0) return [whole];
  const room = swNotesRoomLevel(mod.notes);
  let page1 = whole.slice(0, cut) + "</section>";
  if (room) page1 = page1.replace('<section class="ws-page sw-notes">', `<section class="ws-page sw-notes sw-r${room}">`);
  const rest = whole.slice(cut, end);
  // The ruled box FILLS whatever is left of the sheet (the page is a fixed-
  // height flex column, see swPrintCss): more lines than any page can hold are
  // drawn and the box clips the surplus, so a light topic gets a generous
  // writing space and a heavy one never spills. The box always keeps at least
  // two lines (swMyNotesLines(notes) still estimates how many a sheet holds).
  const floor = Math.min(2, swMyNotesLines(mod.notes));
  const lines = Array.from({ length: SW_MY_NOTES_MAX_LINES }, () => '<div class="sw-line"></div>').join("");
  const page2 = `<section class="ws-page sw-notes sw-notes-2">
    <div class="sw-band"><span class="sw-band-tag">📘 Notes · continued</span><span>${swEsc(meta.level)} · ${swEsc(meta.title)}</span></div>
    ${rest}
    <div class="sw-box sw-mynotes"><h3>📝 My notes from the app</h3><p>Scan the QR code on the first notes page, try the app, then write down one thing you learnt and one question you still have.</p><div class="sw-lines" style="min-height:${floor * 9}mm">${lines}</div></div>
  </section>`;
  return [page1, page2];
}
export const SW_MY_NOTES_LINES = 6;
export const SW_MY_NOTES_MAX_LINES = 24;
// How many ruled lines still fit under the example, words and watch-outs.
// A stacked fraction makes its line about twice as tall, so it weighs more
// than a letter. Tuned on the 15 P5 topics' real prints (the heaviest,
// Mixed Numbers, gets 2 lines; plain-text topics keep all 6).
export function swMyNotesLines(notes) {
  const s = JSON.stringify([notes && notes.example, notes && notes.vocab, notes && notes.watchOut]);
  const fractions = (s.match(/(^|[^\d/])\d+\/\d+(?![\d/])/g) || []).length;
  const weight = s.length + 25 * fractions;
  return Math.max(2, SW_MY_NOTES_LINES - Math.ceil(Math.max(0, weight - 1800) / 250));
}
// Plain length of an answer as written by hand (a stacked fraction is about
// as wide as two characters).
export function swDrillAnswerIsLong(a) {
  const plain = String(a == null ? "" : a).replace(/(\d+)\/(\d+)/g, "fr");
  return plain.length > 13;
}
// Rough height (mm) of the drill grid at the normal size: a boxed question
// wraps at ~29 characters, a wide one (answer on a line beneath) at ~43; a
// line with a stacked fraction is taller. Used only to pick how compact the
// drill page must be so 20 questions always fit on ONE sheet.
export function swDrillGridMm(items) {
  const cell = it => {
    const wide = swDrillAnswerIsLong(it.a);
    const q = String(it.q || "");
    const fr = /(^|[^\d/])\d+\/\d+(?![\d/])/.test(q);
    const plain = q.replace(/(\d+)\/(\d+)/g, "ff");
    const lines = Math.max(1, Math.ceil(plain.length / (wide ? 43 : 29)));
    const text = lines * 5 + (fr ? 2.5 * Math.min(lines, 2) : 0);
    return Math.max(text, wide ? 0 : 10.5) + (wide ? 8 : 0) + 3.4;
  };
  let mm = 0;
  for (let i = 0; i < items.length; i += 2) mm += Math.max(cell(items[i]), items[i + 1] ? cell(items[i + 1]) : 0);
  return mm;
}
// How compact the drill page must be (0 normal … 3 tightest) so the 20
// questions always fit on ONE sheet. The room for the grid is the sheet less
// the band, the title and instructions (wrapping estimated) and the drill
// code; each level shrinks the grid by about its SW_DRILL_SHRINK factor.
export const SW_DRILL_SHRINK = [1, 0.9, 0.79, 0.7];
export function swDrillRoomMm(drill) {
  const title = String((drill && drill.title) || "");
  const instr = String((drill && drill.instructions) || "Work these out quickly and neatly. Write each answer in the box.");
  const head = 11 + 7.6 * Math.max(1, Math.ceil(title.length / 33)) + 5.1 * Math.max(1, Math.ceil(instr.length / 62)) + 6;
  return SW_PAGE_H_MM - head - 8;
}
export function swDrillDensity(items, drill) {
  const need = swDrillGridMm(items), room = swDrillRoomMm(drill);
  for (let i = 0; i < SW_DRILL_SHRINK.length; i++) if (need * SW_DRILL_SHRINK[i] <= room) return i;
  return SW_DRILL_SHRINK.length - 1;
}
// ---------------------------------------------------------------------
// THE DRILL WITH WORKING SPACE (2021 redo). Zhi Kai: "the drills don't cramp
// them — give them some working space". Every drill question gets its own
// box with room to work it out and an answer box at its foot, two columns,
// over as many sheets as it takes (6 on the first sheet under the title,
// the drill-app QR and the time/score boxes; 8 on every sheet after). A
// short last sheet fills its spare row with the "check it in the app" card.
// ---------------------------------------------------------------------
export const SW_DRILL_ROWS_FIRST = 3;
export const SW_DRILL_ROWS = 4;
// The drill's own app: the SAME 20 questions (topic + seed in the address),
// typed in and marked on a phone. See concept-apps/drill.html.
export const SW_DRILL_APP = "concept-apps/drill.html";
export function swDrillAppUrl(meta, seed, base) {
  const rel = `${SW_DRILL_APP}?t=${encodeURIComponent(meta.id)}&s=${encodeURIComponent(String(Number(seed) >>> 0))}`;
  try { return new URL(rel, base).href; } catch (e) { return rel; }
}
// The items split into sheets: [[1..6], [7..14], [15..20]].
export function swDrillPageSplit(items) {
  const out = [];
  let i = 0, first = true;
  while (i < items.length) {
    const take = (first ? SW_DRILL_ROWS_FIRST : SW_DRILL_ROWS) * 2;
    out.push(items.slice(i, i + take));
    i += take; first = false;
  }
  return out.length ? out : [[]];
}
function swDrillCellHtml(it) {
  const long = swDrillAnswerIsLong(it.a);
  return `<div class="sw-wq"${long ? ' data-wide="1"' : ""}>
      <div class="sw-wq-top"><span class="sw-dn">${it.n}</span><span class="sw-dt">${swRich(it.q)}</span></div>
      <div class="sw-work" aria-label="working space"></div>
      <div class="sw-wans"><span>Ans:</span><span class="sw-da${long ? " sw-da-line" : ""}"></span></div>
    </div>`;
}
export function swDrillPagesHtml(meta, mod, items, seed, opts = {}) {
  const d = mod.drill;
  const pages = swDrillPageSplit(items);
  const qr = opts.qrSvg
    ? `<div class="sw-dqr"><div class="sw-qr">${opts.qrSvg}</div><div class="sw-qrtext"><b>📱 Drill app</b><span>Scan to type in your answers and get them marked — with a hint for each one.</span></div></div>`
    : "";
  const instr = d.instructions || "Work out each question in its box. Write your answer in the answer box.";
  return pages.map((chunk, p) => {
    const first = p === 0, last = p === pages.length - 1;
    const rows = first ? SW_DRILL_ROWS_FIRST : SW_DRILL_ROWS;
    const used = Math.ceil(chunk.length / 2);
    const spare = last && used < rows
      ? `<div class="sw-wspare" style="grid-row:span ${rows - used}"><b>✅ Finished?</b><span>${opts.qrSvg ? "Scan the drill app QR on the first drill page" : "Ask your teacher for the drill answers"} to check every answer, then write your time and score in the boxes.</span></div>`
      : "";
    const head = first
      ? `<div class="sw-drill-head"><div class="sw-drill-title"><h2>${swEsc(d.title)}</h2><p>${swRich(instr)}</p>
          <div class="sw-timer"><div><span>Time taken</span><b>_____ min</b></div><div><span>Score</span><b>_____ / ${items.length}</b></div></div></div>${qr}</div>`
      : "";
    return `<section class="ws-page sw-drill sw-wdrill${first ? "" : " sw-drill-more"}">
    <div class="sw-band"><span class="sw-band-tag">⚡ Drill${first ? "" : " · continued"}</span><span>${swEsc(meta.level)} · ${swEsc(meta.title)} · sheet ${p + 1} of ${pages.length}</span></div>
    ${head}
    <div class="sw-wgrid" style="grid-template-rows:repeat(${rows},minmax(0,1fr))">${chunk.map(swDrillCellHtml).join("")}${spare}</div>
    <p class="sw-code">Drill code ${swEsc(meta.id)} · ${swEsc(seed)}</p>
  </section>`;
  });
}
// The old one-sheet drill, kept for any caller that still asks for ONE string.
export function swDrillSectionHtml(meta, mod, items, seed, opts = {}) {
  return swDrillPagesHtml(meta, mod, items, seed, opts).join("");
}
export function swDrillAnswersHtml(meta, mod, items, seed) {
  return `<section class="ws-page sw-dans"><h2>🔑 Drill answers — ${swEsc(meta.title)}</h2><p class="ws-ak-warn">Teacher's copy · drill code ${swEsc(meta.id)} · ${swEsc(seed)}</p>
    <div class="sw-agrid${items.some(it => it.w) ? " sw-agrid-w" : ""}">${items.map(it => `<div><b>${it.n}.</b> ${swRich(it.a)}${it.w ? `<small>${swRich(it.w)}</small>` : ""}</div>`).join("")}</div></section>`;
}
// The intro line printed above problem sum 1 (rides in the header section).
export function swSumsIntroHtml(meta, count) {
  return `<div class="sw-band sw-band-sums"><span class="sw-band-tag">🧠 Problem sums</span><span>${count} question${count === 1 ? "" : "s"} · show all your working</span></div>`;
}
// The notes and drill sheets are fixed-height flex columns, one A4 sheet each
// (269 mm inside the printer's 14 mm margins, less the copyright footer's
// ~12 mm band), so the footer sits at the foot of every sheet like it does on
// the problem-sum pages, and the drill grid and the "My notes" box can grow
// into the space that would otherwise be left blank.
export const SW_PAGE_H_MM = 250;
export function swPrintCss() {
  return `
  .sw-notes,.sw-drill{min-height:${SW_PAGE_H_MM}mm;display:flex;flex-direction:column}
  .sw-band{display:flex;justify-content:space-between;align-items:baseline;gap:4mm;border-bottom:2px solid #4a7c59;padding:0 0 2.2mm;margin:0 0 5mm;font-size:9pt;color:#5d655f;letter-spacing:.04em;flex:0 0 auto}
  .sw-band-tag{font-weight:700;color:#2f5d3c;font-size:10.5pt;letter-spacing:.08em;text-transform:uppercase}
  .sw-band-sums{margin-top:1mm}
  .sw-notes h2,.sw-drill h2{font-size:18pt;line-height:1.2;margin:0 0 2mm;color:#1f2a22;letter-spacing:.01em}
  .sw-notes h3,.sw-drill h3{font-size:11pt;margin:0 0 1.6mm;color:#2f5d3c}
  .sw-notes-top{display:flex;gap:7mm;align-items:flex-start;margin-bottom:4mm}
  .sw-notes-head{flex:1;min-width:0}
  .sw-big{font-size:11.5pt;line-height:1.5;margin:0 0 3.5mm;color:#2c2a27}
  .sw-learn{margin:0 0 1mm 5mm;padding:0;font-size:10.4pt;line-height:1.45}
  .sw-learn li{margin-bottom:.8mm}
  .sw-qrcard{width:44mm;flex:0 0 44mm;border:1.2pt solid #4a7c59;border-radius:4mm;padding:3.5mm 3mm 3mm;text-align:center;background:#F1F8E9;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sw-qr{background:#fff;padding:1.5mm;border-radius:2mm;width:max-content;margin:0 auto 2mm}
  .sw-qr svg{width:33mm;height:33mm;display:block}
  .sw-qrtext b{display:block;font-size:12pt;color:#2f5d3c}
  .sw-qrtext span{display:block;font-size:8.6pt;line-height:1.35;color:#2c2a27;margin:1mm 0}
  .sw-qrtext small{display:block;font-size:6.8pt;color:#5d655f;word-break:break-all;line-height:1.3}
  .sw-h{margin-top:1mm!important}
  .sw-ideas{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm;margin:0 0 3mm}
  .sw-idea{display:flex;gap:2.6mm;border:.9pt solid #b9c4b6;border-radius:3mm;padding:3mm 3.2mm;break-inside:avoid}
  .sw-idea:last-child:nth-child(odd){grid-column:1 / -1}
  .sw-idea-n{flex:0 0 6.5mm;height:6.5mm;border-radius:50%;background:#C8E6C9;border:.8pt solid #4a7c59;color:#1B5E20;font-weight:700;font-size:10pt;display:flex;align-items:center;justify-content:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sw-idea b{font-size:10.8pt;line-height:1.3}
  .sw-idea p{margin:1.2mm 0 0;font-size:10pt;line-height:1.45}
  .sw-r1 .sw-big{font-size:12pt}.sw-r1 .sw-learn{font-size:11pt}.sw-r1 .sw-learn li{margin-bottom:1.2mm}.sw-r1 .sw-idea b{font-size:11.4pt}.sw-r1 .sw-idea p{font-size:10.8pt;line-height:1.5}.sw-r1 .sw-idea{padding:3.8mm 3.8mm}.sw-r1 .sw-ideas{gap:4.5mm}.sw-r1 .sw-notes-top{margin-bottom:6mm}
  .sw-r2 .sw-big{font-size:12.5pt;line-height:1.55}.sw-r2 .sw-learn{font-size:11.5pt;line-height:1.5}.sw-r2 .sw-learn li{margin-bottom:1.6mm}.sw-r2 .sw-idea b{font-size:12pt}.sw-r2 .sw-idea p{font-size:11.5pt;line-height:1.55}.sw-r2 .sw-idea{padding:4.5mm 4.5mm}.sw-r2 .sw-ideas{gap:5.5mm}.sw-r2 .sw-notes-top{margin-bottom:8mm}.sw-r2 .sw-h{margin-top:3mm!important}
  .sw-box{border:.9pt solid #b9c4b6;border-radius:3mm;padding:3mm 4mm;margin:0 0 3.5mm;break-inside:avoid}
  .sw-example{border:1.1pt solid #4a7c59;background:#FAFDF7;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sw-exq{font-weight:600;margin:0 0 2mm;font-size:10.6pt;line-height:1.5}
  .sw-example ol{margin:0 0 2mm 5mm;padding:0;font-size:10pt;line-height:1.5}
  .sw-exa{margin:0;font-size:10.6pt;line-height:1.5}
  .sw-pair{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm}
  .sw-pair>.sw-box:only-child{grid-column:1 / -1}
  .sw-vocab dl{margin:0;font-size:9.6pt;line-height:1.38;display:grid;grid-template-columns:minmax(16mm,max-content) 1fr;gap:1.2mm 3mm}
  .sw-vocab dt{font-weight:700;margin:0;max-width:28mm}
  .sw-vocab dd{margin:0}
  .sw-watch ul{margin:0 0 0 4mm;padding:0;font-size:9.6pt;line-height:1.42}
  .sw-watch li{margin-bottom:1mm}
  .sw-notes-2 .sw-example{margin-top:0}
  .sw-mynotes{flex:1 1 0;display:flex;flex-direction:column;min-height:0;margin-bottom:0;break-inside:auto}
  .sw-mynotes p{margin:0 0 1mm;font-size:9.6pt;color:#514d47;line-height:1.45}
  .sw-lines{flex:1 1 0;height:0;overflow:hidden}
  .sw-line{height:9mm;border-bottom:.7pt solid #9aa69a}
  .sw-drill-head{display:flex;justify-content:space-between;gap:6mm;align-items:flex-start;margin-bottom:3mm;flex:0 0 auto}
  .sw-drill-head p{margin:0;font-size:10pt;color:#514d47;line-height:1.45}
  .sw-timer{display:flex;gap:3mm;flex:0 0 auto}
  .sw-timer div{border:1pt solid #4a7c59;border-radius:3mm;padding:2mm 3mm;text-align:center;min-width:30mm}
  .sw-timer span{display:block;font-size:8pt;color:#514d47;text-transform:uppercase;letter-spacing:.06em}
  .sw-timer b{display:block;font-size:11pt;margin-top:1.5mm}
  .sw-dgrid{flex:1 1 auto;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:auto;align-content:stretch;min-height:0;gap:0 6mm;border-top:.6pt solid #b9c4b6}
  .sw-dq{display:flex;flex-wrap:wrap;align-items:center;align-content:center;gap:1mm 2.5mm;padding:1.6mm 0;border-bottom:.6pt dashed #9aa69a;break-inside:avoid}
  .sw-dn{flex:0 0 7mm;height:7mm;border-radius:50%;border:1pt solid #4a7c59;color:#1B5E20;font-weight:700;font-size:9.5pt;display:flex;align-items:center;justify-content:center}
  .sw-dt{flex:1 1 0;min-width:0;font-size:10.4pt;line-height:1.36}
  .sw-da{flex:0 0 25mm;height:10.5mm;border:1pt solid #7d8a7d;border-radius:2mm}
  .sw-dq[data-wide] .sw-da-line{flex:0 0 calc(100% - 9.8mm);margin-left:9.8mm;height:7mm;border:0;border-bottom:1pt solid #7d8a7d;border-radius:0}
  .sw-d1 .sw-dt{font-size:9.9pt;line-height:1.32}.sw-d1 .sw-dq{padding:1.1mm 0}.sw-d1 .sw-da{height:9.5mm}.sw-d1 .sw-dq[data-wide] .sw-da-line{height:6.5mm}
  .sw-d2 .sw-dt{font-size:9.4pt;line-height:1.28}.sw-d2 .sw-dq{padding:.8mm 0;gap:.6mm 2.2mm}.sw-d2 .sw-da{height:8.5mm;flex-basis:23mm}.sw-d2 .sw-dq[data-wide] .sw-da-line{height:6mm}.sw-d2 .sw-drill-head{margin-bottom:2mm}
  .sw-d3 .sw-dt{font-size:9pt;line-height:1.24}.sw-d3 .sw-dq{padding:.5mm 0;gap:.4mm 2mm}.sw-d3 .sw-da{height:8mm;flex-basis:22mm}.sw-d3 .sw-dn{flex-basis:6mm;height:6mm;font-size:8.5pt}.sw-d3 .sw-dq[data-wide] .sw-da-line{height:5.5mm;margin-left:8.6mm;flex-basis:calc(100% - 8.6mm)}.sw-d3 .sw-drill-head{margin-bottom:2mm}.sw-d3 h2{font-size:16pt}
  .sw-wdrill .sw-drill-head{display:flex;gap:6mm;align-items:stretch;margin-bottom:3.5mm}
  .sw-drill-title{flex:1;min-width:0;display:flex;flex-direction:column;gap:2.5mm}
  .sw-drill-title .sw-timer{margin-top:auto}
  .sw-dqr{width:58mm;flex:0 0 58mm;display:flex;gap:2.5mm;align-items:center;border:1.2pt solid #4a7c59;border-radius:4mm;padding:2.5mm;background:#F1F8E9;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sw-dqr .sw-qr{margin:0;padding:1mm}
  .sw-dqr .sw-qr svg{width:24mm;height:24mm}
  .sw-dqr .sw-qrtext b{font-size:11pt}
  .sw-dqr .sw-qrtext span{font-size:8.2pt}
  .sw-wgrid{flex:1 1 auto;display:grid;grid-template-columns:1fr 1fr;gap:3.5mm 4.5mm;min-height:0}
  .sw-wq{display:flex;flex-direction:column;border:.9pt solid #b9c4b6;border-radius:3mm;padding:2.4mm 3mm 2.4mm;min-height:0;overflow:hidden;break-inside:avoid}
  .sw-wq-top{display:flex;gap:2.5mm;align-items:flex-start;flex:0 0 auto}
  .sw-wq .sw-dt{font-size:10.6pt;line-height:1.38}
  .sw-work{flex:1 1 auto;min-height:12mm;margin:2mm 0 1.6mm;border-radius:2mm;background-image:radial-gradient(circle,#c3cbc1 .45mm,transparent .5mm);background-size:5mm 5mm;background-position:2.5mm 2.5mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sw-wans{display:flex;align-items:center;justify-content:flex-end;gap:2mm;flex:0 0 auto;font-size:9.5pt;font-weight:700;color:#2f5d3c}
  .sw-wans .sw-da{flex:0 0 30mm;height:9.5mm}
  .sw-wq[data-wide] .sw-wans .sw-da-line{flex:1 1 auto;margin:0;height:8mm;border:0;border-bottom:1pt solid #7d8a7d;border-radius:0}
  .sw-wspare{grid-column:1 / -1;border:1.1pt dashed #4a7c59;border-radius:4mm;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2mm;text-align:center;padding:4mm;color:#2c2a27;font-size:10.5pt}
  .sw-wspare b{font-size:13pt;color:#2f5d3c}
  .sw-agrid-w{grid-template-columns:1fr 1fr;font-size:10.5pt}
  .sw-agrid small{display:block;font-size:8.6pt;color:#5d655f;line-height:1.35}
  .sw-code{margin:2.5mm 0 0;font-size:7.5pt;color:#8d887f;text-align:right;flex:0 0 auto}
  .sw-agrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:2.5mm 6mm;font-size:11pt;line-height:1.5;margin-top:4mm}
  .sw-dans h2{font-size:16pt;margin:0 0 1mm}
  .sw-fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.9em;line-height:1.08;margin:0 .14em}
  .sw-fr>span:first-child{border-bottom:.8pt solid currentColor;padding:0 .18em}
  .sw-fr>span:last-child{padding:0 .18em}
  `;
}

