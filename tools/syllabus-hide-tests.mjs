// 🚫 OUT OF SYLLABUS — Speed is hidden everywhere (v1.123.0).
// Run: node --test tools/syllabus-hide-tests.mjs
//
// Pins the ONE rule in syllabus-hide.js (what counts as a speed question and
// what must never be caught by it), the pruned syllabus tree, the built-in
// card-game set, and the wiring in index.html / game.html that applies it at
// every door a question comes in through.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import {
  SYLLABUS_HIDDEN_TOPICS, SYLLABUS_SHOW_FIELD, syllabusHideReason, syllabusHidden, syllabusPartition,
  syllabusPlain, syllabusQuestionText, syllabusQuestionLabels, syllabusQuestionLos, syllabusPruneTree,
  syllabusReasonText, syllabusCountByTopic, syllabusActiveTopics, syllabusPromptRule, syllabusSnippet
} from '../syllabus-hide.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HTML = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const GAME = readFileSync(path.join(ROOT, 'game.html'), 'utf8');

const textQ = (content, extra = {}) => Object.assign({ id: 'q' + Math.random().toString(36).slice(2), title: 'Untitled', blocks: [{ id: 'b1', type: 'text', content }] }, extra);

// ---------------------------------------------------------------------
// The table
// ---------------------------------------------------------------------
test('Speed is the one hidden topic and Secondary 1 the one hidden level, both switched on', () => {
  const active = syllabusActiveTopics();
  assert.deepEqual(active.map(t => t.key), ['speed', 'sec1']);
  assert.equal(active[1].isLevel, true);
  assert.equal(active[0].key, 'speed');
  assert.equal(active[0].label, 'Speed');
  assert.ok(Object.isFrozen(SYLLABUS_HIDDEN_TOPICS));
  assert.equal(SYLLABUS_SHOW_FIELD, 'syllabusShow');
});

test('turning the row off brings everything back (reversible)', () => {
  const off = SYLLABUS_HIDDEN_TOPICS.map(t => Object.assign({}, t, { enabled: false }));
  const q = textQ('A car travels at 60 km/h for 3 hours. Find the distance.', { los: ['P6.RS.1.2'], topics: ['Speed'] });
  assert.equal(syllabusHidden(q), true);
  assert.equal(syllabusHidden(q, { topics: off }), false);
  assert.equal(syllabusPromptRule({ topics: off }), '');
});

// ---------------------------------------------------------------------
// 🚫 Secondary 1 (v1.134.0): a level, by its label or its objective
// ---------------------------------------------------------------------
test('a Secondary 1 question is hidden whichever way the level is written', () => {
  for (const level of ['S1', 's1', 'Sec 1', 'sec1', 'Sec. 1', 'SEC-1', 'Secondary 1', 'Secondary', 'Lower Secondary', 'P6 / Sec 1', 'P6/S1', ['P6', 'Sec 1'], 'S 1']) {
    const r = syllabusHideReason(textQ('Solve 3x + 4 = 19.', { level }));
    assert.equal(r && r.key, 'sec1', JSON.stringify(level));
    assert.equal(r.by, 'level');
  }
  assert.equal(syllabusHideReason({ id: 'x', title: 'Algebra', los: ['S1.N.1.1'] }).by, 'objective');
  assert.equal(syllabusHideReason({ id: 'x', title: 'Algebra', topics: ['Sec 1 Algebra'] }).by, 'topic');
  assert.match(syllabusReasonText(syllabusHideReason({ id: 'x', level: 'Sec 1' })), /Sec 1/);
});

test('no primary question is hidden by the Secondary 1 rule', () => {
  for (const level of ['P3', 'P4', 'P5', 'P6', 'Primary 6', 'PSLE', 'P5/P6', 'P5 - P6', '', null, undefined, '6', 'P6 Standard', 'P6 Section 1', 'P6 Set 1']) {
    assert.equal(syllabusHidden(textQ('A baker sold 3/5 of his buns.', { level, topics: ['Fractions'] })), false, JSON.stringify(level));
  }
  // the WORDS never decide a level
  assert.equal(syllabusHidden(textQ('There are 1200 pupils in Secondary 1 and 900 in Secondary 2. Find the ratio.', { level: 'P6', topics: ['Ratio'] })), false);
  assert.equal(syllabusHidden(textQ('Each hall seats 1 s1 group.', { level: 'P5', topics: ['Secondary colours'] })), false);
});

test('Secondary 1 is one switch, and one question can be brought back', () => {
  const back = SYLLABUS_HIDDEN_TOPICS.map(t => (t.key === 'sec1' ? Object.assign({}, t, { enabled: false }) : t));
  const q = textQ('Solve 3x + 4 = 19.', { level: 'Sec 1' });
  const before = JSON.stringify(q);
  assert.equal(syllabusHidden(q), true);
  assert.equal(JSON.stringify(q), before, 'the question itself is never changed');
  assert.equal(syllabusHidden(q, { topics: back }), false);
  assert.equal(syllabusHidden(Object.assign({}, q, { [SYLLABUS_SHOW_FIELD]: true })), false);
  assert.match(syllabusPromptRule(), /Speed/);
  assert.match(syllabusPromptRule(), /Never write a Secondary 1 question/);
  assert.doesNotMatch(syllabusPromptRule({ topics: back }), /Secondary/);
  // both pages load the rule that has this row, and neither suggests the level
  for (const page of [HTML, GAME]) {
    assert.match(page, /syllabus-hide\.js\?v=2"/);
    assert.doesNotMatch(page, /e\.g\. P5 or Sec 1/);
  }
});

// ---------------------------------------------------------------------
// Rule 1 — objectives
// ---------------------------------------------------------------------
test('a P6.RS objective hides the question; P5.RS (Rate) never does', () => {
  const speed = { id: 'a', title: 'x', los: ['P6.FR.1.1', 'P6.RS.1.4'] };
  const r = syllabusHideReason(speed);
  assert.equal(r.by, 'objective');
  assert.equal(r.detail, 'P6.RS.1.4');
  assert.equal(syllabusHidden({ id: 'b', title: 'Rate of pay', los: ['P5.RS.1.2'], topics: ['Rate'] }), false);
  assert.equal(syllabusHidden({ id: 'c', lo: 'P6.RS.1.1', q: 'Which formula…' }), true);
  assert.equal(syllabusHidden({ id: 'd', lo: 'P5.RS.1.3', q: 'A printer prints 40 pages per minute. How many pages in 6 minutes?' }), false);
});

// ---------------------------------------------------------------------
// Rule 2 — labels
// ---------------------------------------------------------------------
test('a Speed topic / concept / PSLE topic label hides the question', () => {
  assert.equal(syllabusHideReason(textQ('Find x.', { topics: ['Speed'] })).by, 'topic');
  assert.equal(syllabusHideReason(textQ('Find x.', { topic: 'Ratio, Average Speed' })).detail, 'Average Speed');
  assert.equal(syllabusHidden(textQ('Find x.', { topic: 'Distance, Time and Speed' })), true);
  assert.equal(syllabusHidden(textQ('Find x.', { topics: ['Distance and time'] })), true);
  assert.equal(syllabusHidden(textQ('Find x.', { concept: 'D-T-S triangle' })), true);
  assert.equal(syllabusHidden(textQ('Find x.', { psle: { year: 2019, paper: 'P2', n: 14, topic: 'Speed' } })), true);
  assert.equal(syllabusHidden(textQ('Find x.', { generatedForWeakness: 'Speed · average speed' })), true);
});

test('other topic labels never hide anything', () => {
  ['Rate', 'Time', 'Ratio', 'Fractions', 'Measurement', 'Data Analysis', 'Area', 'Volume', 'Money', 'Percentage', 'Algebra', 'Time (24-hour clock)']
    .forEach(t => assert.equal(syllabusHidden(textQ('Find the value of 3 + 4.', { topics: [t] })), false, t));
});

// ---------------------------------------------------------------------
// Rule 3 — the question's own words
// ---------------------------------------------------------------------
test('speed wording is caught with no tag at all (Rapid add, hand-typed, PDF page)', () => {
  const hits = [
    'A car travels 240 km in 4 hours. What is its average speed?',
    'Find the speed of the train.',
    'A van travels at 75 km/h. How far does it go in 3 hours?',
    'A cyclist rides at 12km/h for 2 hours.',
    'A runner covers 400 m in 50 s at 8 m/s.',
    'A walker travels at 60 m/min.',
    'A snail crawls at 5 cm/s.',
    'A lift moves at 1.5 m / s.',
    'Give your answer in km/h.',
    'Express the answer in m/min.',
    'He drove at 50 kilometres per hour.',
    'She jogged at 150 metres a minute.',
    'The ant moves 3 centimetres per second.',
    'A plane flies at 800 kmh.',
    'Their speeds were in the ratio 2 : 3.',
    '<p>A bus left at <b>60</b>&nbsp;km/h.</p>'
  ];
  hits.forEach(t => assert.equal(syllabusHideReason(textQ(t)) && syllabusHideReason(textQ(t)).by, 'wording', t));
});

test('the title counts as wording, and so does a table block', () => {
  assert.equal(syllabusHidden({ id: 'x', title: 'Average speed of a journey', blocks: [] }), true);
  const table = { id: 't', title: 'Journey', blocks: [{ id: 'b', type: 'table', header: ['Leg', 'Speed'], rows: [['A', '40']], caption: '' }] };
  assert.equal(syllabusHidden(table), true);
});

test('ordinary questions — including rate, time and distance on their own — are never caught', () => {
  const safe = [
    'Jamie ate 2/5 of a pizza and Sam ate 1/4 of it. What fraction is left?',
    'A tap fills a tank at 12 litres per minute. How long to fill 96 litres?',
    'A worker is paid $15 per hour. How much does she earn in 6 hours?',
    'A printer prints 40 pages a minute. How many pages in 5 minutes?',
    'The distance between two towns is 45 km on a map. Find the actual distance.',
    'A movie started at 2.45 p.m. and ended at 4.10 p.m. How long was it?',
    'Wei Ming ran 100 m in 15.42 seconds and Kumar ran it in 15.24 seconds. Who ran faster?',
    'A rectangle is 12 m by 5 m. Find its area in m².',
    'The tank holds 30 m³ of water.',
    'He bought a speedboat model for $45. How much change from $100?',
    'Convert 3 km to m.',
    'Find 25% of 480 m.',
    'A ribbon 4 m long is cut into 8 equal pieces.'
  ];
  safe.forEach(t => assert.equal(syllabusHidden(textQ(t)), false, t));
});

test('MCQ options are not read — a distractor about speed is not a speed question', () => {
  const q = textQ('Wei Ming ran 100 m in 15.42 s and Kumar in 15.24 s. Who ran faster?',
    { options: ['Wei Ming', 'Kumar', 'They ran at the same speed', 'Cannot be determined'] });
  assert.equal(syllabusHidden(q), false);
});

// ---------------------------------------------------------------------
// The teacher's override
// ---------------------------------------------------------------------
test('syllabusShow: true always wins, and ignoreOverride reads past it', () => {
  const q = textQ('A boat travels at 20 km/h.', { [SYLLABUS_SHOW_FIELD]: true });
  assert.equal(syllabusHidden(q), false);
  assert.equal(syllabusHideReason(q, { ignoreOverride: true }).key, 'speed');
  assert.equal(syllabusHidden(textQ('A boat travels at 20 km/h.', { [SYLLABUS_SHOW_FIELD]: 'yes' })), true, 'only a real true counts');
});

// ---------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------
test('plain-text helpers read markup, entities and every shape of question', () => {
  assert.equal(syllabusPlain('<p>3&nbsp;&times;&nbsp;4 &amp; <i>more</i></p>'), '3 × 4 & more');
  assert.equal(syllabusPlain('&#8364;5 &#x41;'), '€5 A');
  assert.match(syllabusQuestionText({ title: 'T', q: 'built-in stem', blocks: [{ type: 'image', url: 'x' }] }), /T[\s\S]*built-in stem/);
  assert.deepEqual(syllabusQuestionLabels({ topic: 'A, B', topics: ['C'], concept: 'D', psle: { topic: 'E' } }).sort(), ['A', 'B', 'C', 'D', 'E']);
  assert.deepEqual(syllabusQuestionLos({ los: ['P6.RS.1.1', ''], lo: 'P5.RS.1.1' }), ['P6.RS.1.1', 'P5.RS.1.1']);
  assert.equal(syllabusHideReason(null), null);
  assert.equal(syllabusHideReason('text'), null);
});

test('partition keeps order; counts and reason text read well', () => {
  const a = textQ('3 + 4'), b = textQ('A car at 60 km/h.'), c = textQ('5 × 6'), d = { id: 'd', los: ['P6.RS.1.3'] };
  const { shown, hidden } = syllabusPartition([a, b, null, c, d]);
  assert.deepEqual(shown, [a, null, c], 'order kept; a gap is passed through, never hidden');
  assert.deepEqual(hidden, [b, d]);
  assert.deepEqual(syllabusCountByTopic([a, b, c, d]), { speed: 2 });
  assert.match(syllabusReasonText(syllabusHideReason(d)), /objective P6\.RS\.1\.3/);
  assert.match(syllabusReasonText(syllabusHideReason(textQ('Find x', { topics: ['Speed'] }))), /Topic “Speed”/);
  assert.match(syllabusReasonText(syllabusHideReason(b)), /Wording: “.*60 km\/h/);
  assert.equal(syllabusSnippet('abcdefghij', 4, 2, 2), '…cdefgh…');
  assert.match(syllabusPromptRule(), /Out of syllabus: Speed/);
});

// ---------------------------------------------------------------------
// The syllabus tree (the real MOE_SYLLABUS out of index.html)
// ---------------------------------------------------------------------
function sliceLiteral(src, start, endMarker = '\n];') {
  const a = src.indexOf(start);
  assert.ok(a >= 0, 'missing ' + start);
  const b = src.indexOf(endMarker, a);
  return src.slice(a + start.length - 1, b + 2);
}
function loadMoe() { return vm.runInNewContext('(' + sliceLiteral(HTML, 'const MOE_SYLLABUS = [') + ')'); }
const loIds = tree => { const ids = []; tree.forEach(L => L.strands.forEach(s => s.subs.forEach(sb => sb.topics.forEach(t => t.los.forEach(r => ids.push(L.lv + '.' + sb.k + '.' + r[0])))))); return ids; };

test('pruning takes Distance, Time and Speed off the map and keeps Rate', () => {
  const tree = loadMoe();
  const before = loIds(tree);
  assert.ok(before.includes('P6.RS.1.1') && before.includes('P5.RS.1.1'));
  const removed = syllabusPruneTree(tree);
  assert.deepEqual(removed.sort(), ['P6.RS.1.1', 'P6.RS.1.2', 'P6.RS.1.3', 'P6.RS.1.4']);
  const after = loIds(tree);
  assert.equal(after.length, before.length - 4);
  assert.ok(!after.some(id => /^P6\.RS\./.test(id)));
  assert.ok(after.includes('P5.RS.1.3'), 'Rate is still taught');
  const p5 = tree.find(L => L.lv === 'P5');
  const rs = p5.strands.flatMap(s => s.subs).find(sb => sb.k === 'RS');
  assert.equal(rs.n, 'Rate', 'P5 sub-strand is renamed');
  const p6 = tree.find(L => L.lv === 'P6');
  assert.ok(!p6.strands.flatMap(s => s.subs).some(sb => sb.k === 'RS'), 'the empty P6 sub-strand is gone');
  assert.ok(!JSON.stringify(tree).match(/speed/i), 'no word of speed left on the map');
});

test('pruning does nothing when the topic is switched off', () => {
  const tree = loadMoe();
  const off = SYLLABUS_HIDDEN_TOPICS.map(t => Object.assign({}, t, { enabled: false }));
  assert.deepEqual(syllabusPruneTree(tree, { topics: off }), []);
  assert.ok(loIds(tree).includes('P6.RS.1.4'));
});

// ---------------------------------------------------------------------
// The built-in card-game set
// ---------------------------------------------------------------------
test('every P6.RS built-in row is hidden, P5 Rate rows are not, and ids stay positional', () => {
  const rows = vm.runInNewContext('(' + sliceLiteral(HTML, 'const TCG_QUIZ_ALL = [') + ')');
  assert.ok(rows.length >= 1600);
  const hidden = rows.filter(x => syllabusHidden(x));
  const rsP6 = rows.filter(x => /^P6\.RS\./.test(x.lo));
  assert.ok(rsP6.length > 20);
  rsP6.forEach(x => assert.equal(syllabusHidden(x), true, x.q));
  rows.filter(x => /^P5\.RS\./.test(x.lo) && !/speed|km\/h|m\/s|m\/min/i.test(x.q)).forEach(x => assert.equal(syllabusHidden(x), false, x.q));
  // a speed question wearing another objective (a graph of a train) is caught by its wording
  assert.ok(hidden.some(x => x.lo === 'P6.DRI.1.2'));
  // and a decimals question that only mentions "faster" is not
  assert.ok(!hidden.some(x => /Who ran faster\?$/.test(x.q)));
  assert.ok(hidden.length < rows.length * 0.08, 'only the speed rows go: ' + hidden.length);
});

// ---------------------------------------------------------------------
// The wiring — every door a question comes in through
// ---------------------------------------------------------------------
test('index.html imports the rule and sweeps at every door', () => {
  assert.match(HTML, /from "\.\/syllabus-hide\.js\?v=\d+"/);
  const must = [
    ['loadBank sweeps', /syllabusSweepAfterLoad\(\);\s+\/\/ 🚫 Speed is out of the syllabus/],
    ['pupil load drops before the release gate', /if \(!canManageQuestions\(\) && syllabusHideQ\(q\)\) \{ _syllabusHiddenBank\.set/],
    ['vetting load sweeps', /syllabusSweepAfterLoad\(\);\s+\/\/ 🚫 a Speed draft/],
    ['vetting badge sweeps', /function updateVettingBadge\(\) \{[\s\S]{0,400}syllabusSweep\(\);/],
    ['bank render sweeps', /function renderBank\(\) \{[\s\S]{0,200}syllabusSweep\(\);/],
    ['navigateTo sweeps', /function navigateTo\(page\) \{[\s\S]{0,200}grandLinePortal\.close\(\);\s+syllabusSweep\(\);/],
    ['pupil feed filters', /function _studentFeedCandidates\(candidates, options = \{\}\) \{[\s\S]{0,300}syllabusHideQ\(q\)/],
    ['worksheets drop hidden ids', /return q && syllabusHideQ\(q\) \? null : q;/],
    ['PSLE pool filters', /const bank = syllabusVisible\(questionBank \|\| \[\]\);/],
    ['games filter', /_studentGameRows\(syllabusVisible\(_tcgBankQuestions\(\)\.concat\(_tcgBuiltInQuestions\(\)\)\)\)/],
    ['Grand Line bank filters', /getBank:\(\)=>syllabusVisible\(questionBank\)/],
    ['Hades bank filters', /getBank: \(\) => syllabusVisible\(questionBank\)/],
    ['built-in set filtered after stamping', /TCG_QUIZ_ALL\.forEach\(\(x, i\) => \{ x\.qid = 'tcgq:' \+ i; \}\);\s+const TCG_QUIZ = TCG_QUIZ_ALL\.filter\(x => !syllabusHidden\(x\)\);/],
    ['import keeps positional ids', /TCG_QUIZ\.map\(x => \{ const i = _tcgQuizIndex\(x\);/],
    ['syllabus tree pruned before indexing', /const SYL_HIDDEN_LO_IDS = syllabusPruneTree\(MOE_SYLLABUS\);\s+const SYL_LOS = \[\];/],
    ['generated questions filtered', /studentGeneratedQuestions = syllabusVisible\(studentGeneratedQuestions\);/],
    ['AI weakness question refused', /if \(syllabusHideQ\(q\)\) throw new Error\("The AI wrote a "/],
    ['override carried through an edit', /if \(showCarry\) q\[SYLLABUS_SHOW_FIELD\] = true;/],
    ['hidden list overlay', /id="syllabusHiddenOverlay"/],
    ['bank note', /id="bankHiddenNote"/],
    ['vetting note', /id="vetHiddenNote"/]
  ];
  must.forEach(([name, re]) => assert.match(HTML, re, name));
  // nothing anywhere DELETES a hidden question
  const block = HTML.slice(HTML.indexOf('// 🚫 OUT OF SYLLABUS — Speed is hidden everywhere'), HTML.indexOf('// 🚫 END OUT OF SYLLABUS'));
  assert.ok(block.length > 2000);
  assert.ok(!/deleteDoc|deleteVettingDoc|binMove|removeQuestion/.test(block), 'the block never deletes');
});

test('the old TCG_QUIZ literal is gone (one written set, one filtered view)', () => {
  assert.equal((HTML.match(/const TCG_QUIZ = \[/g) || []).length, 0);
  assert.equal((HTML.match(/const TCG_QUIZ_ALL = \[/g) || []).length, 1);
});

test('game.html applies the same rule', () => {
  assert.match(GAME, /import \{ syllabusHidden \} from "\.\/syllabus-hide\.js\?v=\d+";/);
  assert.match(GAME, /if \(syllabusHidden\(q\)\) return;\s+questionBank\.push\(q\);/);
});

test('APP_VERSION is bumped', () => {
  const m = /const APP_VERSION = "v(\d+)\.(\d+)\.(\d+)/.exec(HTML);
  assert.ok(m);
  assert.ok(+m[1] > 1 || +m[2] >= 123);
});
