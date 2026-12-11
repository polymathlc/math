// 🧪 Question Checker — the engine (question-checker.js) and its wiring into
// index.html. Run: node --test tools/question-checker-tests.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as Q from '../question-checker.js';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const codes = input => Q.qckRules(input).map(f => f.code);
const has = (input, code) => codes(input).includes(code);
const sevOf = (input, code) => (Q.qckRules(input).find(f => f.code === code) || {}).sev;

// A question with nothing wrong with it — every rule must stay silent.
const GOOD = {
  id: 'g1', title: 'Sharing sweets', level: 'P3', los: ['P3.WN.1.1'], topics: ['Whole Numbers'],
  text: 'Ali has 36 sweets. He shares them equally among 4 friends. How many sweets does each friend get?',
  expected: '9', markingGuide: '36 ÷ 4 = 9\nEach friend gets 9 sweets.'
};

// ---- the arithmetic re-work ------------------------------------------------
test('a wrong sum in the working is caught, a right one is not', () => {
  assert.equal(Q.qckArithmetic('36 ÷ 4 = 8').slips.length, 1);
  assert.equal(Q.qckArithmetic('36 ÷ 4 = 9').slips.length, 0);
  const s = Q.qckArithmetic('3 units = 3 × 30 = 80').slips[0];
  assert.equal(s.got, '90');
  assert.equal(s.wrote, '80');
});
test('every way of writing times, divide and minus is read', () => {
  for (const ok of ['6 x 4 = 24', '6 X 4 = 24', '6 × 4 = 24', '6 * 4 = 24', '24 ÷ 4 = 6', '24 / 4 = 6', '10 − 4 = 6', '10 – 4 = 6', '(2 + 3) × 4 = 20', '7² = 49', '2³ = 8'])
    assert.deepEqual([Q.qckArithmetic(ok).checked, Q.qckArithmetic(ok).slips.length], [1, 0], ok);
  assert.equal(Q.qckArithmetic('6 x 4 = 25').slips.length, 1);
});
test('units, money, thousands and fractions are read the way a teacher writes them', () => {
  for (const ok of ['120 km ÷ 4 h = 30 km/h', '$4.50 x 3 = $13.50', 'Area = 6 × 4 = 24 cm²', '1 200 + 300 = 1 500', '1,200 + 300 = 1,500',
    '3/4 × 20 = 15', '2 1/2 + 1 = 3 1/2', '25% of 80 = 20', '3/4 of 20 = 15', 'Total = 3 + 4 = 7 m', '45 min × 2 = 90 min'])
    assert.equal(Q.qckArithmetic(ok).slips.length, 0, ok);
  assert.equal(Q.qckArithmetic('$4.50 x 3 = $13.00').slips.length, 1);
  assert.equal(Q.qckArithmetic('1 200 + 300 = 1 400').slips.length, 1);
});
test('a rounded answer is allowed its rounding, and no more', () => {
  assert.equal(Q.qckArithmetic('10 ÷ 3 = 3.33').slips.length, 0);
  assert.equal(Q.qckArithmetic('10 ÷ 3 = 3.3').slips.length, 0);
  assert.equal(Q.qckArithmetic('10 ÷ 3 = 3.4').slips.length, 1);
  assert.equal(Q.qckArithmetic('22 ÷ 7 = 3.14').slips.length, 0);
});
test('anything that is not a complete sum is left alone — never a false alarm', () => {
  for (const skip of ['12 = 3 units = 36', '4 units = 120', '40% = 120', '2 h 30 min = 150 min', '150 ÷ 60 = 2 h 30 min',
    '100 ÷ 3 = 33 r 1', '100 ÷ 3 ≈ 33', '3.2 m + 80 cm = 4 m', 'Ratio = 2 : 3 = 4 : 6', 'x = 5', 'Ali = 3 × Ben',
    'π × 7 = 22', '1 unit → 30', 'about 3 × 4 = 13'])
    assert.equal(Q.qckArithmetic(skip).slips.length, 0, skip);
});
test('words before a sum and prose after it do not hide a slip', () => {
  assert.equal(Q.qckArithmetic('so the total is 6 × 4 = 25, then').slips.length, 1);
  assert.equal(Q.qckArithmetic('Step 1: 5 + 5 = 10. Step 2: 10 x 2 = 21').slips.length, 1);
  assert.equal(Q.qckArithmetic('Step 1: 5 + 5 = 10\nStep 2: 10 x 2 = 20').slips.length, 0);
  assert.equal(Q.qckArithmetic('1. 6 + 6 = 12\n2. 12 × 3 = 36').slips.length, 0);
});
test('the evaluator is a parser, not eval', () => {
  assert.equal(Q.qckEvaluate('2+3*4'), 14);
  assert.equal(Q.qckEvaluate('(2+3)*4'), 20);
  assert.equal(Q.qckEvaluate('-3+5'), 2);
  assert.equal(Q.qckEvaluate('2^3^2'), 512);
  assert.ok(Number.isNaN(Q.qckEvaluate('alert(1)')));
  assert.ok(Number.isNaN(Q.qckEvaluate('2+')));
  assert.ok(Number.isNaN(Q.qckEvaluate('(2+3')));
  assert.ok(Number.isNaN(Q.qckEvaluate('')));
  assert.ok(Number.isNaN(Q.qckEvaluate('1/0')));
});

// ---- numbers, units, parts ------------------------------------------------------
test('numbers are read with thousands, mixed numbers and fractions', () => {
  assert.deepEqual(Q.qckNumbersIn('$1,200 and 1 500 and 3 1/2 and 3/4'), [1200, 1500, 3.5, 0.75]);
  assert.deepEqual(Q.qckNumbersIn('no numbers'), []);
  assert.equal(Q.qckJoinSpacedThousands('1 200 000'), '1200000');
  assert.equal(Q.qckJoinSpacedThousands('2 30'), '2 30');
});
test('units are spelt one way', () => {
  assert.deepEqual(Q.qckUnitsIn('24 cm²'), ['cm²']);
  assert.deepEqual(Q.qckUnitsIn('3 metres'), ['m']);
  assert.deepEqual(Q.qckUnitsIn('$4.50'), ['$']);
  assert.deepEqual(Q.qckUnitsIn('150 min'), ['min']);
  assert.deepEqual(Q.qckUnitsIn('12'), []);
  assert.equal(Q.qckUnitFamily('cm'), 'length');
  assert.equal(Q.qckUnitFamily('kg'), 'mass');
});
test('only an explicit ask sets the unit the answer must be in', () => {
  assert.equal(Q.qckAskedUnit('Find the length. Give your answer in cm.'), 'cm');
  assert.equal(Q.qckAskedUnit('How many millilitres of water are left?'), 'ml');
  assert.equal(Q.qckAskedUnit('What is its mass (in kg)?'), 'kg');
  assert.equal(Q.qckAskedUnit('Express your answer in metres.'), 'm');
  assert.equal(Q.qckAskedUnit('A 3 m rope is cut into 4 pieces. Find the length of each piece.'), '');
});
test('parts are found at the start of a line, in order', () => {
  assert.deepEqual(Q.qckPartLetters('A shop sold pens.\n(a) How many?\n(b) How much?'), ['a', 'b']);
  assert.deepEqual(Q.qckPartLetters('Find f(a) and g(b).'), []);
  assert.deepEqual(Q.qckPartLetters('One part only.\n(a) Find x.'), []);
  assert.deepEqual(Q.qckPartLetters('Q.\n(a) one\n(c) two'), ['a', 'c']);
  assert.equal(Q.qckAnswerPartCount('(a) 12 (b) 30'), 2);
  assert.equal(Q.qckAnswerPartCount('12'), 1);
});

// ---- the rules -----------------------------------------------------------------
test('a sound question passes every rule', () => {
  const f = Q.qckRules(GOOD);
  assert.equal(Q.qckWorst(f), 'info');
  assert.deepEqual(f.map(x => x.code), ['G_ARITH_OK']);
});
test('wording: empty, cut off, garbled, placeholders, no question asked', () => {
  assert.ok(has({ text: '' }, 'W_EMPTY'));
  assert.ok(!has({ text: '', images: 1 }, 'W_EMPTY'));
  assert.ok(has({ text: 'Ali has 3 apples and', expected: '3' }, 'W_CUT'));
  assert.ok(has({ text: 'Ali has 3 apples. Ben has 5 apples.', expected: '8' }, 'W_NO_ASK'));
  assert.ok(!has({ text: 'Ali has 3 apples. Ben has 5 apples. Find the total.', expected: '8' }, 'W_NO_ASK'));
  assert.ok(has({ text: 'Find the value of â€™x', expected: '3' }, 'W_GARBLED'));
  assert.ok(has({ text: 'Find [insert diagram] the area.', expected: '3' }, 'W_PLACEHOLDER'));
  assert.ok(has({ text: 'Find the the area of the square.', expected: '3' }, 'W_REPEAT'));
  assert.ok(has({ text: 'Find (2 + 3 × 4.', expected: '3' }, 'W_BRACKETS'));
  assert.ok(has({ text: 'Lily bought pens.\n(a) How many?\n(c) How much?', expected: '(a) 1 (c) 2' }, 'W_PARTS'));
});
test('diagram: the wording points at a picture that is not there', () => {
  assert.equal(sevOf({ text: 'The figure below shows a square. Find its area.', expected: '16 cm²' }, 'D_MISSING'), 'bad');
  assert.ok(!has({ text: 'The figure below shows a square. Find its area.', images: 1, expected: '16 cm²' }, 'D_MISSING'));
  assert.ok(has({ text: 'Find the area of the shaded part.', expected: '4' }, 'D_MISSING'));
  assert.ok(has({ text: 'The table below shows the scores. Find the total.', expected: '4' }, 'D_TABLE'));
  assert.ok(!has({ text: 'The table below shows the scores. Find the total.', tables: 1, expected: '4' }, 'D_TABLE'));
  assert.ok(has({ text: 'Find the area.', images: 1, emptyImages: 1, expected: '4' }, 'D_EMPTY'));
  // "draw a diagram" is an instruction, not a reference to a missing picture.
  assert.ok(!has({ text: 'Draw a diagram to help you. How many apples are left?', expected: '4' }, 'D_MISSING'));
});
test('options: blank, duplicate, same value two ways, key out of range or blank', () => {
  const base = { text: 'Which is the largest?', expected: '' };
  assert.ok(has({ ...base, options: ['1', '', '3', '4'], correctOption: 0 }, 'O_BLANK'));
  assert.ok(has({ ...base, options: ['12', '15', '12', '20'], correctOption: 0 }, 'O_DUP'));
  assert.ok(has({ ...base, options: ['0.5', '1/2', '3', '4'], correctOption: 2 }, 'O_SAMEVALUE'));
  assert.ok(has({ ...base, options: ['1', '2', '3', '4'] }, 'O_NOKEY'));
  assert.ok(has({ ...base, options: ['1', '2', '3', '4'], correctOption: 5 }, 'O_KEYRANGE'));
  assert.ok(has({ ...base, options: ['1', '2', '3', '4', '5'], correctOption: 1 }, 'O_COUNT'));
  assert.ok(!has({ ...base, options: ['1', '2', '3', '4'], correctOption: 1 }, 'O_COUNT'));
});
test('options: the typed answer must agree with the marked option', () => {
  const base = { text: 'What is 6 × 4?', options: ['20', '24', '28', '30'], correctOption: 1, markingGuide: '6 × 4 = 24' };
  assert.ok(!has({ ...base, expected: '24' }, 'O_KEYMISMATCH'));
  assert.ok(!has({ ...base, expected: '2' }, 'O_KEYMISMATCH'));
  assert.ok(!has({ ...base, expected: 'option 2' }, 'O_KEYMISMATCH'));
  assert.ok(has({ ...base, expected: 'option 3' }, 'O_KEYMISMATCH'));
  const m = Q.qckRules({ ...base, expected: '28' }).find(f => f.code === 'O_KEYMISMATCH');
  assert.match(m.msg, /option 3/);
});
test('working that ends on a different option than the key is caught', () => {
  const r = Q.qckRules({ text: 'What is 6 × 4?', options: ['20', '24', '28', '30'], correctOption: 0, markingGuide: '6 × 4 = 24' });
  assert.ok(r.some(f => f.code === 'G_OTHEROPTION' && f.sev === 'bad'));
});
test('answer: missing, too few parts, a fraction of a person, negative counts', () => {
  assert.equal(sevOf({ text: 'Find 2 + 3.' }, 'A_MISSING'), 'bad');
  assert.equal(sevOf({ text: 'Find 2 + 3.', answerKeyImage: true }, 'A_IMAGEONLY'), 'info');
  assert.ok(has({ text: 'Sam has pens.\n(a) How many?\n(b) How much?\n(c) Why?', expected: '12' }, 'A_PARTS'));
  assert.ok(!has({ text: 'Sam has pens.\n(a) How many?\n(b) How much?', expected: '(a) 12 (b) $4' }, 'A_PARTS'));
  assert.equal(sevOf({ text: 'How many children are in the hall?', expected: '12.5' }, 'A_WHOLE'), 'bad');
  assert.ok(!has({ text: 'How many children are in the hall?', expected: '12' }, 'A_WHOLE'));
  assert.ok(!has({ text: 'How many metres of cloth are left?', expected: '12.5 m' }, 'A_WHOLE'));
  assert.ok(has({ text: 'How many apples are left?', expected: '-3' }, 'A_NEGCOUNT'));
  assert.ok(has({ text: 'Find the difference.', expected: '-3' }, 'A_NEGATIVE'));
  assert.ok(!has({ text: 'The temperature fell. Find the new temperature.', expected: '-3 °C' }, 'A_NEGATIVE'));
});
test('answer: wrong unit, untidy money, ugly decimals, not in simplest form', () => {
  assert.equal(sevOf({ text: 'Find the length. Give your answer in cm.', expected: '2.4 m' }, 'A_UNIT'), 'bad');
  assert.equal(sevOf({ text: 'Find the length. Give your answer in cm.', expected: '24 kg' }, 'A_UNIT'), 'warn');
  assert.ok(!has({ text: 'Find the length. Give your answer in cm.', expected: '240 cm' }, 'A_UNIT'));
  assert.ok(!has({ text: 'Find the length. Give your answer in cm.', expected: '240' }, 'A_UNIT'));
  assert.ok(has({ text: 'How much did she pay for 3 pens at $1 each?', expected: '$3.333' }, 'A_MONEY'));
  assert.ok(has({ text: 'Find the average.', expected: '3.3333' }, 'A_UGLY'));
  assert.ok(!has({ text: 'Find the average, correct to 4 decimal places.', expected: '3.3333' }, 'A_UGLY'));
  assert.ok(has({ text: 'Express 6/8 in its simplest form.', expected: '6/8' }, 'A_SIMPLEST'));
  assert.ok(!has({ text: 'Express 6/8 in its simplest form.', expected: '3/4' }, 'A_SIMPLEST'));
  assert.ok(has({ text: 'Find the ratio in its simplest form.', expected: '4 : 6' }, 'A_SIMPLEST'));
  assert.ok(has({ text: 'Give your answer as a mixed number.', expected: '7/2' }, 'A_MIXED'));
  assert.ok(!has({ text: 'Give your answer as a mixed number.', expected: '3 1/2' }, 'A_MIXED'));
});
test('working: missing, a wrong sum, and never arriving at the answer', () => {
  assert.equal(sevOf({ text: 'Find 2 + 3.', expected: '5' }, 'G_MISSING'), 'warn');
  assert.equal(sevOf({ text: 'Which?', options: ['1', '2'], correctOption: 0 }, 'G_MISSING'), 'info');
  assert.equal(sevOf({ text: 'Find 6 × 4.', expected: '24', markingGuide: '6 × 4 = 25' }, 'G_ARITH'), 'bad');
  assert.ok(has({ text: 'Find 6 × 4.', expected: '24', markingGuide: '6 × 4 = 25' }, 'G_NOTREACHED'));
  assert.ok(!has({ text: 'Find 6 × 4.', expected: '24', markingGuide: '6 × 4 = 24' }, 'G_NOTREACHED'));
  // A percentage answer may be reached as a fraction of 100 in the working.
  assert.ok(!has({ text: 'What percentage is 1 of 4?', expected: '25%', markingGuide: '1/4 × 100% = 25%' }, 'G_NOTREACHED'));
});
test('filing: level and objectives', () => {
  assert.ok(has({ text: 'Find 2 + 3.', expected: '5', markingGuide: '2 + 3 = 5' }, 'F_LEVEL'));
  assert.ok(has({ text: 'Find 2 + 3.', expected: '5', level: 'P4', los: ['P6.FR.1.1'] }, 'F_LEVELLOS'));
  assert.ok(!has({ text: 'Find 2 + 3.', expected: '5', level: 'P6', los: ['P4.FR.1.1'] }, 'F_LEVELLOS'));
});
test('every finding names a known part and severity, and the rules never throw', () => {
  const parts = new Set(Q.QCK_PARTS.map(p => p.id));
  const weird = [null, undefined, {}, { text: 5 }, { options: 'x' }, { correctOption: 'two' }, { markingGuide: '= = =' }, { text: '(((' }, { expected: '1/0' }];
  for (const w of weird) {
    const f = Q.qckRules(w);
    f.forEach(x => { assert.ok(parts.has(x.part), x.code); assert.ok(Q.QCK_SEV[x.sev], x.code); assert.ok(x.msg); });
  }
});

// ---- the verdict ----------------------------------------------------------------
test('the verdict: red beats everything, amber beats green, green needs every layer asked for', () => {
  const ruleBad = [{ sev: 'bad' }], ruleWarn = [{ sev: 'warn' }], ruleInfo = [{ sev: 'info' }];
  const v = o => Q.qckVerdict(o).id;
  assert.equal(v({ rules: ruleBad, sense: { verdict: 'green' }, solve: { tone: 'good' } }), 'wrong');
  assert.equal(v({ rules: ruleInfo, sense: { verdict: 'red' } }), 'wrong');
  assert.equal(v({ rules: ruleInfo, solve: { tone: 'bad' } }), 'wrong');
  assert.equal(v({ rules: ruleWarn, sense: { verdict: 'green' } }), 'look');
  assert.equal(v({ rules: ruleInfo, sense: { verdict: 'amber' } }), 'look');
  assert.equal(v({ rules: ruleInfo, sense: { verdict: 'green' }, solve: { tone: 'good' }, wanted: { sense: true, solve: true } }), 'ok');
  assert.equal(v({ rules: ruleInfo, sense: { verdict: 'green' }, solve: { error: 'down' }, wanted: { sense: true, solve: true } }), 'look');
  assert.equal(v({ rules: ruleInfo, sense: { error: 'x' }, solve: { error: 'y' }, wanted: { sense: true, solve: true } }), 'failed');
  assert.equal(v({ rules: ruleInfo, wanted: { sense: false, solve: false } }), 'rules');
  assert.equal(v({ rules: ruleInfo, stale: true }), 'stale');
  assert.equal(v({ rules: ruleBad, stale: true }), 'wrong');
  assert.equal(v({ rules: ruleInfo, state: 'running' }), 'running');
  assert.equal(v({ rules: ruleInfo, state: 'pending' }), 'pending');
});
test('the reason line names the worst thing first', () => {
  assert.equal(Q.qckReason({ rules: [{ sev: 'warn', msg: 'w' }, { sev: 'bad', msg: 'b' }] }), 'b');
  assert.equal(Q.qckReason({ rules: [{ sev: 'warn', msg: 'w' }], solve: { tone: 'bad', label: 'Both disagree with your key' } }), 'Both disagree with your key');
  assert.equal(Q.qckReason({ rules: [], sense: { verdict: 'red', summary: 'Numbers do not work' } }), 'Numbers do not work');
});

// ---- the table: filter, sort, tally, CSV -----------------------------------------
const row = (id, status, extra) => Object.assign({ id, title: id, order: Number(id.slice(1)), status: Q.QCK_STATUS[status], rules: [] }, extra || {});
test('filters, sort and tally agree', () => {
  const rows = [row('r1', 'ok', { aiAt: '2026-12-01' }), row('r2', 'wrong'), row('r3', 'look', { aiAt: '2026-12-03' }), row('r4', 'failed'), row('r5', 'stale', { aiAt: '2026-11-01' }), row('r6', 'rules')];
  assert.deepEqual(rows.filter(r => Q.qckFilterMatch('attention', r)).map(r => r.id), ['r2', 'r3', 'r4', 'r5']);
  assert.deepEqual(rows.filter(r => Q.qckFilterMatch('ok', r)).map(r => r.id), ['r1', 'r6']);
  assert.deepEqual(rows.filter(r => Q.qckFilterMatch('unchecked', r)).map(r => r.id), ['r2', 'r4', 'r6']);
  assert.deepEqual(Q.qckSortRows(rows, 'worst').map(r => r.id).slice(0, 3), ['r2', 'r3', 'r4']);
  assert.deepEqual(Q.qckSortRows(rows, 'checked').map(r => r.id).slice(0, 3), ['r3', 'r1', 'r5']);
  const t = Q.qckTally(rows);
  assert.deepEqual([t.total, t.wrong, t.look, t.ok, t.failed, t.stale, t.unchecked], [6, 1, 1, 2, 1, 1, 3]);
  // Every filter the toolbar offers is one the matcher knows.
  Q.QCK_FILTERS.forEach(f => assert.equal(typeof Q.qckFilterMatch(f.id, rows[0]), 'boolean'));
});
test('the CSV is quoted and can never run a formula', () => {
  assert.equal(Q.qckCsvCell('=1+1'), '"\'=1+1"');
  assert.equal(Q.qckCsvCell('say "hi"'), '"say ""hi"""');
  const csv = Q.qckCsv([row('r1', 'wrong', { reason: '=HYPERLINK("x")', where: 'bank', key: '24', solve: { results: [{ engine: 'openai', ok: true, answer: '25' }, { engine: 'gemini', ok: false, error: 'down' }] } })]);
  assert.match(csv, /"'=HYPERLINK/);
  assert.match(csv, /"25"/);
  assert.match(csv, /failed: down/);
  assert.equal(csv.split('\r\n').length, 2);
});
test('the store keeps the newest results, trimmed', () => {
  const rows = {};
  for (let i = 0; i < Q.QCK_STORE_MAX + 50; i++) rows['q' + i] = { at: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(), sig: 's' };
  rows.junk = 'not an object';
  rows.noat = { sig: 's' };
  const clean = Q.qckStoreClean({ rows });
  assert.equal(Object.keys(clean.rows).length, Q.QCK_STORE_MAX);
  assert.ok(clean.rows['q' + (Q.QCK_STORE_MAX + 49)]);
  assert.ok(!clean.rows.q0);
  assert.deepEqual(Q.qckStoreClean(null), { v: 1, rows: {} });
  const e = Q.qckStoreEntry({ sig: 'x', wanted: { sense: true }, sense: { verdict: 'green', summary: 'y'.repeat(900), issues: [] },
    solve: { status: 'agree', tone: 'good', label: 'L', rec: 'r', results: [{ engine: 'openai', ok: true, answer: '24', working: 'w'.repeat(5000), issues: [] }] } });
  assert.equal(e.sense.summary.length, 400);
  assert.equal(e.solve.results[0].working.length, 700);
  assert.deepEqual(e.wanted, { sense: true, solve: false });
});
test('both engines agreeing is a consensus; a split is not', () => {
  const eq = (a, b) => String(a).replace(/\s/g, '') === String(b).replace(/\s/g, '');
  assert.deepEqual(Q.qckConsensus([{ ok: true, answer: '24 m' }, { ok: true, answer: '24m' }], eq), { answer: '24m' });
  assert.equal(Q.qckConsensus([{ ok: true, answer: '24' }, { ok: true, answer: '25' }], eq), null);
  assert.equal(Q.qckConsensus([{ ok: true, answer: '24' }], eq), null);
  assert.deepEqual(Q.qckConsensus([{ ok: true, optionNumber: 2, answer: '24' }, { ok: true, optionNumber: 2, answer: '24' }], eq), { optionNumber: 2, answer: '24' });
  assert.equal(Q.qckConsensus([{ ok: true, optionNumber: 2 }, { ok: true, optionNumber: 3 }], eq), null);
});

// ---- the wiring in index.html -------------------------------------------------------
test('the page, the nav item, the stylesheet and the import are all there', () => {
  assert.match(html, /<div class="nav-item admin-only" data-page="qcheck"[^>]*>.*Question Checker<\/div>/);
  assert.match(html, /<div class="page" id="page-qcheck">\s*<div class="qck-wrap" id="qckRoot"><\/div>/);
  assert.match(html, /<link rel="stylesheet" href="question-checker\.css\?v=\d+">/);
  assert.match(html, /from "\.\/question-checker\.js\?v=\d+";/);
  assert.match(html, /if \(page === "qcheck"\) qckOnNavigate\(page\);/);
  assert.match(html, /qcheck: "Question Checker"/);
});
test('every name the page imports is exported by the engine', () => {
  const names = html.match(/import \{([^}]*)\} from "\.\/question-checker\.js/)[1].split(',').map(s => s.trim()).filter(Boolean);
  names.forEach(n => assert.ok(n in Q, n));
});
test('a pupil is turned away from the page; an employee may use it', () => {
  const gate = html.match(/if \(\[([^\]]*)\]\.includes\(page\) && !canManageQuestions\(\)\)/)[1];
  assert.match(gate, /"qcheck"/);
  assert.match(html, /const EMPLOYEE_PAGES = \[[^\]]*'qcheck'/);
});
test('the block reuses the ONE sense check and the ONE cross-check', () => {
  const a = html.indexOf('// 🧪 QUESTION CHECKER — every question'), b = html.indexOf('// 🧪 END QUESTION CHECKER');
  assert.ok(a > 0 && b > a);
  const block = html.slice(a, b);
  assert.match(block, /aicRunCheck\(q\)/);
  assert.match(block, /akcCheckQuestion\(q, engines\)/);
  assert.match(block, /akcCompare\(q, results\)/);
  // Out of the syllabus is out of the checker.
  assert.match(block, /typeof syllabusHideQ === "function" && syllabusHideQ\(q\)/);
  // The light is merged into the ADMIN-ONLY key half, never the public doc.
  assert.match(block, /"mathQuestionKeys", String\(id\)\), \{ aiChecks: next \}, \{ merge: true \}/);
  assert.doesNotMatch(block, /"mathQuestions", String\(id\)/);
  // A key is only ever changed behind a confirm.
  const use = block.slice(block.indexOf('async function qckUseAnswer'), block.indexOf('async function qckMarkChecked'));
  assert.ok(use.indexOf('confirm(') > 0 && use.indexOf('confirm(') < use.indexOf('saveQuestionDoc'));
});
test('the version was bumped and is shown', () => {
  const v = html.match(/const APP_VERSION = "v(\d+)\.(\d+)\.(\d+)/);
  assert.ok(v);
  assert.ok(Number(v[1]) > 1 || Number(v[2]) >= 124, 'version is at least v1.124.0');
});
