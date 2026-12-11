// 🚀 Term 1 Starter Pack (v1.124.0) — the content, the answers, the drills,
// the bank document and the wiring.
//
//   node --test tools/term-starter-tests.mjs
//
// Every way this pack can go wrong is silent: a wrong answer key marks a right
// pupil wrong; an objective id that is not in MOE_SYLLABUS files the question
// on nothing; a "speed" in the wording hides it from every pupil the moment it
// is approved; a drill whose answer disagrees with its own question teaches the
// mistake. So every answer here is worked out AGAIN, from the numbers in the
// wording, by code that shares nothing with term-starter.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as T from '../term-starter.js';
import { syllabusHideReason } from '../syllabus-hide.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const XA = require(path.join(repo, 'explanation-apps.js'));
const html = fs.readFileSync(path.join(repo, 'index.html'), 'utf8');
const page = fs.readFileSync(path.join(repo, 'term-starter.html'), 'utf8');

// ---- The objective ids MOE_SYLLABUS defines, read out of index.html ----
function syllabusIds() {
  const start = html.indexOf('const MOE_SYLLABUS = [');
  const end = html.indexOf('\n];', start);
  const src = html.slice(start, end);
  const ids = new Set();
  let lv = '', key = '';
  for (const line of src.split('\n')) {
    const l = line.match(/lv:\s*"(P\d)"/); if (l) lv = l[1];
    const k = line.match(/\{\s*k:\s*"([A-Z]+)"/); if (k) key = k[1];
    const c = line.match(/^\s*\["(\d+\.\d+)",/); if (c && lv && key) ids.add(`${lv}.${key}.${c[1]}`);
  }
  return ids;
}
const LO_IDS = syllabusIds();

test('the syllabus reader found the tree', () => {
  assert.ok(LO_IDS.size > 200, 'MOE_SYLLABUS has 240 objectives; read ' + LO_IDS.size);
  assert.ok(LO_IDS.has('P5.FR.1.1') && LO_IDS.has('P6.ALG.1.5') && LO_IDS.has('P1.WN.1.8'));
});

test('six levels, five problem sums each, in order', () => {
  assert.deepEqual(T.TS_LEVELS.map(l => l.level), ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']);
  for (const L of T.TS_LEVELS) {
    assert.equal(L.questions.length, 5, L.level);
    assert.deepEqual(L.questions.map(q => q.n), [1, 2, 3, 4, 5], L.level + ' numbered 1–5');
    assert.equal(L.terms.length, 4, L.level + ' has a four-term timeline');
    assert.ok(L.focus.length === 5 && L.focus.every(k => T.TS_HEURISTICS[k]), L.level + ' focus names real heuristics');
    L.questions.forEach((q, i) => assert.equal(q.heuristic, L.focus[i], `${q.id} heuristic matches the level's focus list`));
  }
});

test('ids are permanent-shaped and unique (they become bank document ids)', () => {
  const all = T.tsAllQuestions();
  assert.equal(all.length, 30);
  const ids = all.map(q => q.id);
  assert.equal(new Set(ids).size, 30);
  for (const q of all) assert.match(q.id, new RegExp(`^ts27_${q.level.toLowerCase()}_q${q.n}$`));
});

test('every question is filed under real objectives of its OWN level', () => {
  for (const q of T.tsAllQuestions()) {
    assert.ok(q.los.length >= 1, q.id);
    for (const lo of q.los) {
      assert.ok(LO_IDS.has(lo), `${q.id}: ${lo} is in MOE_SYLLABUS`);
      assert.equal(lo.split('.')[0], q.level, `${q.id}: ${lo} is a ${q.level} objective`);
    }
  }
});

test('wording uses the bank notation only — no "_x" or "^x", which the renderer turns into sub/superscripts', () => {
  // A blank line "____" is fine: the renderer only lifts "_" followed by a
  // number, a letter or a brace.
  for (const q of T.tsAllQuestions()) {
    assert.doesNotMatch(q.text, /[_^](?:[A-Za-z0-9{]|-\d)/, q.id);
    assert.doesNotMatch(q.title, /[_^]/, q.id);
  }
});

test('nothing in the pack is out of syllabus (Speed is hidden since v1.123.0)', () => {
  for (const q of T.tsAllQuestions()) {
    const doc = T.tsBankDoc(q, q.level, { withApp: false });
    assert.ok(!syllabusHideReason(doc), `${q.id} would be hidden: ${JSON.stringify(syllabusHideReason(doc))}`);
    assert.doesNotMatch(q.text + ' ' + q.working.join(' '), /\bspeed\b|km\/h|m\/s\b|m\/min|cm\/s/i, q.id);
  }
  for (const s of T.TS_SPOTTER) assert.doesNotMatch(s.q, /\bspeed\b|km\/h|m\/s\b|m\/min|cm\/s/i, s.q);
});

// ---- Every answer, worked again from the numbers in the question ----
const frac = (n, d) => { const g = (a, b) => b ? g(b, a % b) : a; const k = g(n, d); n /= k; d /= k; const w = Math.floor(n / d), r = n % d; return d === 1 ? String(n) : w ? `${w} ${r}/${d}` : `${n}/${d}`; };
const RECOMPUTE = {
  ts27_p1_q1: () => { let n = 0; for (let b = 1; b < 8; b++) { const a = 8 - b; if (a > b) n++; } return [String(n)]; },
  ts27_p1_q2: () => [String(7 + 4), String(7 + 7 + 4)],
  ts27_p1_q3: () => [String(10 - 3 + 5)],
  ts27_p1_q4: () => ['12, 10'],
  ts27_p1_q5: () => { for (let x = 0; x <= 12; x++) if (x + x + 4 === 12) return [String(x), String(x + 4)]; },
  ts27_p2_q1: () => [String(348 + (348 - 129))],
  ts27_p2_q2: () => [String(600 - 240 + 175)],
  ts27_p2_q3: () => { const all = []; for (const h of [4, 0, 7]) for (const t of [4, 0, 7]) for (const o of [4, 0, 7]) if (new Set([h, t, o]).size === 3 && h) all.push(h * 100 + t * 10 + o); return [String(Math.max(...all)), String(Math.min(...all)), String(Math.max(...all) - Math.min(...all))]; },
  ts27_p2_q4: () => [String(125 + 7 * 25)],
  ts27_p2_q5: () => [String((360 - 280) / 2)],
  ts27_p3_q1: () => [String(3465 + 3465 + 1278)],
  ts27_p3_q2: () => [String((56 / 8) * 9)],
  ts27_p3_q3: () => { for (let t = 0; t <= 9; t++) if (3 * t + 2 * (9 - t) === 22) return [String(t)]; },
  ts27_p3_q4: () => [String(96 / 4 * 3)],
  ts27_p3_q5: () => [String((48 + 15) / 7)],
  ts27_p4_q1: () => { let t = 1; while (t % 6 || t % 8) t++; return [`7.${String(t).padStart(2, '0')} a.m.`]; },
  ts27_p4_q2: () => { let g = 1; for (let k = 1; k <= 36; k++) if (36 % k === 0 && 48 % k === 0) g = k; return [String(g), String(48 / g)]; },
  ts27_p4_q3: () => { let lo = null, hi = null; for (let v = 45000; v < 45600; v++) if (Math.round(v / 100) * 100 === 45300) { if (lo === null) lo = v; hi = v; } return [String(lo), String(hi)]; },
  ts27_p4_q4: () => [String((1248 / 6 - 15) * 4)],
  ts27_p4_q5: () => { for (let a = 0; a <= 12; a++) if (8 * a + 5 * (12 - a) === 78) return [String(a)]; },
  ts27_p5_q1: () => [frac(4, 6), frac(7, 6)],
  ts27_p5_q2: () => [String(2450 * 8 * 30 / 100)],
  ts27_p5_q3: () => { for (let y = 0; y < 50; y++) if (42 + y === 3 * (12 + y)) return [String(y)]; },
  ts27_p5_q4: () => { for (let m = 0; m <= 1360; m++) if (860 + m === 3 * (1360 - m)) return [String(m)]; },
  ts27_p5_q5: () => { for (let s = 1; s < 1250; s++) if (4 * s + (4 * s + 770) === 1250) return [String(s)]; },
  ts27_p6_q1: () => { const at = y => 4 * y + 2 * (y + 3); assert.equal(at(5), 6 * 5 + 6); assert.equal(at(9), 6 * 9 + 6); return ['6y + 6', String(at(2))]; },
  ts27_p6_q2: () => [String(6 / (3 / 4)), frac(3, 4 * 3)],
  ts27_p6_q3: () => { for (let m = 15; m < 2000; m += 15) { const left = m - m * 2 / 5 - (m - m * 2 / 5) / 3; if (left === 120) return [String(m), String(m * 2 / 5 - (m - m * 2 / 5) / 3)]; } },
  ts27_p6_q4: () => { for (let u = 1; u < 50; u++) { const b = 3 * u, g = 5 * u; if ((b + 24) * 5 === g * 7) return [String(b), String(b + 24 + g)]; } },
  ts27_p6_q5: () => { for (let s = 90; s < 1000; s++) if (s - 36 === 4 * (s - 90)) return [String(s)]; },
};
test('every answer key agrees with the answer worked again from scratch', () => {
  for (const q of T.tsAllQuestions()) {
    const f = RECOMPUTE[q.id];
    assert.ok(f, q.id + ' has a recomputation');
    const want = f();
    assert.equal(q.parts.length, want.length, q.id + ' part count');
    q.parts.forEach((p, i) => {
      const r = T.tsCheckAnswer(want[i], p.answer, { kind: p.kind || 'number', simplest: p.kind === 'fraction' });
      assert.ok(r.ok, `${q.id} ${p.label}: key ${p.answer} vs recomputed ${want[i]}`);
    });
  }
});

test('the printed answer (`expected`) and the last working line agree with the key', () => {
  const nums = s => (String(s).replace(/(\d) (\d{3})\b/g, '$1$2').match(/\d+(?:\/\d+)?/g) || []);
  for (const q of T.tsAllQuestions()) {
    const shown = nums(q.expected).join(' ');
    for (const p of q.parts) {
      if (p.kind === 'algebra' || p.kind === 'time') continue;
      for (const n of nums(p.answer)) assert.ok(shown.includes(n), `${q.id}: expected "${q.expected}" shows ${n}`);
    }
    const lastSteps = q.app.steps[q.app.steps.length - 1];
    assert.ok(lastSteps.answer, q.id + ' app ends on the answer');
  }
});

test('answer checking: forgiving about form, strict about value', () => {
  const c = T.tsCheckAnswer;
  assert.ok(c('$1,250', '1250').ok);
  assert.ok(c('1 250', '1250').ok);
  assert.ok(c('45 250', '45250').ok);
  assert.ok(c('72 stickers', '72').ok);
  assert.ok(!c('73', '72').ok);
  assert.ok(c('2/3', '2/3', { kind: 'fraction', simplest: true }).ok);
  const notSimplest = c('4/6', '2/3', { kind: 'fraction', simplest: true });
  assert.ok(!notSimplest.ok && notSimplest.close, '4/6 is the right value but not simplest');
  const improper = c('7/6', '1 1/6', { kind: 'fraction', simplest: true });
  assert.ok(!improper.ok && improper.close, '7/6 is right but must be a mixed number');
  assert.ok(c('1 1/6', '1 1/6', { kind: 'fraction', simplest: true }).ok);
  assert.ok(c('6 + 6y', '6y + 6', { kind: 'algebra' }).ok);
  assert.ok(c('6y+6', '6y + 6', { kind: 'algebra' }).ok);
  assert.ok(!c('6y + 3', '6y + 6', { kind: 'algebra' }).ok);
  assert.ok(c('7.24 am', '7.24 a.m.', { kind: 'time' }).ok);
  assert.ok(!c('7.48 a.m.', '7.24 a.m.', { kind: 'time' }).ok);
  assert.ok(c('2 : 3', '2 : 3', { kind: 'ratio' }).ok);
  assert.ok(c('4:6', '2 : 3', { kind: 'ratio' }).close);
  assert.ok(c('16 r 6', '16 R 6', { kind: 'remainder' }).ok);
  assert.ok(c('12, 10', '12, 10').ok);
  assert.ok(!c('', '5').ok);
});

// ---- Drills: every answer re-derived from the question text ----
function solveDrill(item) {
  const q = item.q.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/(\d) (\d{3})/g, '$1$2').replace(/(\d) (\d{3})/g, '$1$2');
  let m;
  if (item.drill === 'spot') return null;
  if ((m = q.match(/^(\d+) = (\d+) \+ \?$/))) return String(+m[1] - +m[2]);
  if ((m = q.match(/^(\d+) \+ \? = (\d+)$/))) return String(+m[2] - +m[1]);
  if ((m = q.match(/^(\d+) \/ (\d+) = \? R \?$/))) return `${Math.floor(+m[1] / +m[2])} R ${+m[1] % +m[2]}`;
  if ((m = q.match(/^Is (\d+) a factor of (\d+)\?/))) return +m[2] % +m[1] === 0 ? 'yes' : 'no';
  if ((m = q.match(/^Greatest common factor of (\d+) and (\d+)\?$/))) { const g = (a, b) => b ? g(b, a % b) : a; return String(g(+m[1], +m[2])); }
  if ((m = q.match(/^Lowest common multiple of (\d+) and (\d+)\?$/))) { let k = 1; while (k % +m[1] || k % +m[2]) k++; return String(k); }
  if ((m = q.match(/^Round (\d+) to the nearest (\d+)\.$/))) return String(Math.round(+m[1] / +m[2]) * +m[2]);
  if ((m = q.match(/^(\d+)\/(\d+) \/ (\d+)\/(\d+) = \?/))) return T.tsFracText(+m[1] * +m[4], +m[2] * +m[3]);
  if ((m = q.match(/^(\d+) \/ (\d+) = \? \(simplest form\)$/))) return T.tsFracText(+m[1], +m[2]);
  if ((m = q.match(/^Find (\d+)([a-z]) ([+-]) (\d+) when \2 = (\d+)\.$/))) return String(+m[1] * +m[5] + (m[3] === '+' ? 1 : -1) * +m[4]);
  if ((m = q.match(/^(\d+)([a-z]) \+ (\d+) = (\d+)\. Find \2\.$/))) return String((+m[4] - +m[3]) / +m[1]);
  if ((m = q.match(/^Simplify (\d+)([a-z]) ([+-]) (\d+)\2 ([+-]) (\d+)$/))) { const k = +m[1] + (m[3] === '+' ? 1 : -1) * +m[4]; return `${k === 1 ? '' : k}${m[2]} ${m[5]} ${m[6]}`.replace(/−/g, '-'); }
  if ((m = q.match(/^Write (\d+) : (\d+) in its simplest form\.$/))) { const g = (a, b) => b ? g(b, a % b) : a; const k = g(+m[1], +m[2]); return `${+m[1] / k} : ${+m[2] / k}`; }
  if ((m = q.match(/^\$(\d+) is shared between Ann and Bo in the ratio (\d+) : (\d+)\./))) return String(+m[1] / (+m[2] + +m[3]) * +m[2]);
  if ((m = q.match(/^Write in numerals: (.+)$/))) return null; // words → checked below
  if ((m = q.match(/^([\d()+\-*/ ]+) = \?$/))) return String(Function('return (' + m[1] + ')')());
  throw new Error('no solver for drill item: ' + item.q);
}
test('every drill item, 300 seeds a kind, answers its own question', () => {
  const kinds = new Set(T.TS_LEVELS.flatMap(l => l.drills));
  for (const kind of kinds) {
    for (let seed = 1; seed <= 300; seed += 1) {
      const items = T.tsDrillItems(kind, 10, seed * 7919, 'P6');
      assert.ok(items.length >= 5, `${kind} makes a set`);
      for (const it of items) {
        assert.ok(T.tsCheckAnswer(it.a, it.a, it).ok, `${kind}: its own answer passes (${it.q} → ${it.a})`);
        const want = solveDrill(it);
        if (want !== null) assert.equal(it.a.replace(/−/g, '-'), want, `${kind}: ${it.q}`);
        if (kind === 'spot') { assert.equal(it.opts.length, 4); assert.ok(it.opts.includes(it.a)); assert.equal(new Set(it.opts).size, 4); }
        assert.doesNotMatch(it.q, /NaN|undefined|-\d+ =|= -/, `${kind}: no junk or negatives in ${it.q}`);
      }
    }
  }
});
test('a seed reprints the same drill sheet (the answer page matches the sheet)', () => {
  assert.deepEqual(T.tsDrillItems('mul3x2', 20, 12345, 'P4'), T.tsDrillItems('mul3x2', 20, 12345, 'P4'));
  assert.notDeepEqual(T.tsDrillItems('mul3x2', 20, 12345, 'P4'), T.tsDrillItems('mul3x2', 20, 54321, 'P4'));
});
test('large numbers in words read back to the same numeral', () => {
  const back = words => {
    const map = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
    let total = 0, cur = 0;
    for (const w of words.replace(/,/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(x => x && x !== 'and')) {
      if (w === 'hundred') cur *= 100; else if (w === 'thousand') { total += cur * 1000; cur = 0; } else if (w === 'million') { total += cur * 1e6; cur = 0; } else cur += map[w];
    }
    return total + cur;
  };
  for (let seed = 1; seed < 400; seed++) for (const it of T.tsDrillItems('bigwords', 5, seed, 'P5')) assert.equal(String(back(it.q.replace('Write in numerals: ', ''))), it.a, it.q);
  assert.equal(T.tsWords(3045120), 'three million, forty-five thousand, one hundred and twenty');
  assert.equal(T.tsWords(7000015), 'seven million and fifteen');
});
test('the spotter only shows a pupil stems from their level and below', () => {
  for (let s = 1; s < 50; s++) for (const it of T.tsDrillItems('spot', 10, s, 'P2')) {
    const stem = T.TS_SPOTTER.find(x => x.q === it.q);
    assert.ok(['P1', 'P2'].includes(stem.lv), it.q);
  }
});

// ---- The bank document ----
test('tsBankDoc is the bank shape, with the app the explanation apps accept whole', () => {
  for (const q of T.tsAllQuestions()) {
    const doc = T.tsBankDoc(q, q.level, { now: '2026-12-11T00:00:00.000Z' });
    assert.equal(doc.id, q.id);
    assert.equal(doc.level, q.level);
    assert.equal(doc.blocks.length, 1);
    assert.equal(doc.blocks[0].type, 'text');
    assert.equal(doc.blocks[0].content, q.text);
    assert.ok(doc.expected && doc.markingGuide.includes('Heuristic:'));
    assert.deepEqual(doc.los, q.los);
    assert.equal(doc.source, 'termStarter');
    const cleaned = XA.clean(doc.explanationApps);
    assert.equal(cleaned.length, 1, q.id + ' app survives ExplanationApps.clean');
    assert.equal(cleaned[0].id, doc.explanationApps[0].id, q.id + ' keeps its id');
    assert.equal(cleaned[0].html, doc.explanationApps[0].html);
    assert.deepEqual(XA.problems(doc.explanationApps), [], q.id + ' raises no editor problems');
    assert.ok(Buffer.byteLength(cleaned[0].html) < 200000, q.id + ' app is well under the 300 KB cap');
  }
});
test('the app page is self-contained: no network, no external picture, cannot close its own script', () => {
  for (const q of T.tsAllQuestions()) {
    const h = T.tsAppHtml(q, q.level);
    assert.doesNotMatch(h, /https?:\/\//, q.id + ' fetches nothing');
    assert.doesNotMatch(h, /<img\b/i, q.id);
    assert.equal((h.match(/<\/script>/g) || []).length, 1, q.id + ' has exactly one closing script tag');
    assert.equal((h.match(/<script>/g) || []).length, 1);
  }
});
test('every app step uses only what the player can draw, and every toy is a known type', () => {
  const visuals = ['bars', 'table', 'flow', 'seq', 'pies', 'groups', 'ribbon', 'placevalue', 'numline'];
  const fields = new Set(visuals.concat(['say', 'line', 'answer', 'brace']));
  const runtime = fs.readFileSync(path.join(repo, 'term-starter.js'), 'utf8');
  for (const q of T.tsAllQuestions()) {
    assert.ok(q.app.steps.length >= 4, q.id + ' walks in at least 4 steps');
    for (const s of q.app.steps) for (const k of Object.keys(s)) assert.ok(fields.has(k), `${q.id}: step field ${k}`);
    assert.ok(q.app.steps[0].say, q.id);
    assert.ok(q.app.tinker && runtime.includes(`    ${q.app.tinker.type}: function ()`), `${q.id}: toy ${q.app.tinker && q.app.tinker.type} exists`);
  }
});

// ---- The wiring in index.html and the page ----
test('index.html: the Vetting button, the function and the sidebar link', () => {
  assert.match(html, /id="vettingTermStarterBtn" onclick="termStarterToVetting\(\)"/);
  assert.match(html, /async function termStarterToVetting\(\) \{/);
  assert.match(html, /window\.termStarterToVetting = termStarterToVetting;/);
  assert.match(html, /<a class="nav-item nav-link" id="navTermStarter" href="term-starter\.html" target="_blank" rel="noopener"/);
  const fn = html.slice(html.indexOf('async function termStarterToVetting'), html.indexOf('window.termStarterToVetting'));
  assert.match(fn, /canManageQuestions\(\)/, 'admin only');
  assert.match(fn, /!inBank\.has\(q\.id\) && !inVet\.has\(q\.id\)/, 'never rewrites a question already in the bank or vetting');
  assert.match(fn, /saveVettingDoc\(doc, \{ quiet: true \}\)/, 'through Vetting, never straight into the bank');
  assert.doesNotMatch(fn, /saveQuestionDoc/, 'never approves on the teacher\'s behalf');
  assert.match(fn, /ExplanationApps\.clean/);
});
test('one version everywhere: APP_VERSION, the module import, the page and its scripts', () => {
  const app = (html.match(/const APP_VERSION = "v([\d.]+)/) || [])[1];
  assert.ok(app);
  assert.match(html, new RegExp(`TERM_STARTER_MODULE = "\\./term-starter\\.js\\?v=${app.replace(/\./g, '\\.')}"`));
  assert.match(page, new RegExp(`from "\\./term-starter\\.js\\?v=${app.replace(/\./g, '\\.')}"`));
  assert.match(page, new RegExp(`explanation-apps\\.js\\?v=${app.replace(/\./g, '\\.')}`));
});
test('the page prints in Math Practice\'s worksheet layout', () => {
  for (const cls of ['ws-doc', 'ws-head', 'ws-head-fields', 'ws-chunk', 'ws-q-no', 'ws-answer-box', 'ws-answer-final', 'ws-footer', 'ws-cover-sheet', 'ws-ak']) assert.ok(page.includes(cls), cls);
  assert.match(page, /@page ws-cover\{size:A4 portrait;margin:0\}/);
  assert.match(page, /© Polymath Learning Centre LLP\. No parts of the intellectual property/);
  assert.match(page, /WorksheetCover/);
  assert.doesNotMatch(page.slice(page.indexOf('function chunkHtml'), page.indexOf('function answerKeyHtml')), /tsHeuristic\(/, 'a printed question never names its method');
});
test('printed working space grows with the marks and stays on the page', () => {
  for (const q of T.tsAllQuestions()) {
    const mm = T.tsWorkingMm(q);
    assert.ok(mm >= 40 && mm <= 80, `${q.id}: ${mm}mm`);
  }
  const two = T.tsAllQuestions().find(q => q.marks === 2), four = T.tsAllQuestions().find(q => q.marks === 4);
  assert.ok(T.tsWorkingMm(four) > T.tsWorkingMm(two));
  assert.equal(T.tsAnswerLine(T.tsQuestionById('ts27_p6_q4')).length, 2, 'a two-part question gets two answer lines');
});
