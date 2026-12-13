// 🗺️ Syllabus Worksheets — the engine, every topic module present, and the
// index.html wiring (v1.126.0).
//
//   node --test tools/syllabus-worksheets-tests.mjs
//
// Every topic module ON DISK (syllabus-topics/<level>/*.js) is validated
// against the contract (swValidateTopic), its drill re-run with several seeds
// and its built-in sums checked; a timeline topic with no module yet is
// simply "not built yet" — the page says so and refuses to print it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(repo, 'index.html'), 'utf8');
const eng = await import(pathToFileURL(path.join(repo, 'syllabus-worksheets.js')).href);
const kit = await import(pathToFileURL(path.join(repo, 'syllabus-kit.js')).href);
const hide = await import(pathToFileURL(path.join(repo, 'syllabus-hide.js')).href);

// ---- MOE_SYLLABUS objective ids, read out of index.html -----------------------
function syllabusIds() {
  const body = html.slice(html.indexOf('const MOE_SYLLABUS = ['), html.indexOf('const SYL_HIDDEN_LO_IDS'));
  const ids = new Set();
  let lv = null, k = null;
  for (const line of body.split('\n')) {
    let m = line.match(/lv: "(P\d)"/); if (m) lv = m[1];
    m = line.match(/k: "(\w+)", n:/); if (m) k = m[1];
    m = line.match(/^\s*\["([\d.]+)", "/); if (m) ids.add(`${lv}.${k}.${m[1]}`);
  }
  return ids;
}
const IDS = syllabusIds();

// ---- the topic modules that exist on disk --------------------------------------
const present = [];
for (const meta of eng.swAllTopics()) {
  const file = path.join(repo, meta.module);
  if (fs.existsSync(file)) present.push({ meta, file });
}

test('the syllabus was read (sanity)', () => {
  assert.ok(IDS.size > 200, 'MOE_SYLLABUS parsed: ' + IDS.size);
  assert.ok(IDS.has('P5.FR.2.1'));
});

test('the timeline: P5, then P6, then P4, every objective real, nothing twice', () => {
  assert.deepEqual(eng.SW_LEVEL_ORDER, ['P5', 'P6', 'P4']);
  assert.deepEqual(eng.SW_LEVELS.map(L => L.level).sort(), ['P4', 'P5', 'P6']);
  const seenIds = new Set();
  for (const L of eng.SW_LEVELS) {
    let lastTerm = 0, lastPos = 0;
    for (const t of L.topics) {
      assert.ok(!seenIds.has(t.id), 'topic id is unique: ' + t.id); seenIds.add(t.id);
      assert.equal(t.level, L.level);
      assert.ok(t.term >= lastTerm, `${t.id} is in teaching order (term ${t.term} after ${lastTerm})`); lastTerm = t.term;
      assert.equal(t.pos, lastPos + 1, `${t.id} is placed in sequence`); lastPos = t.pos;
      assert.ok(!eng.SW_RETIRED.some(r => r.id === t.id), `${t.id} is not a retired topic`);
      assert.match(t.id, new RegExp(`^${L.level.toLowerCase()}-\\d{2}-[a-z0-9-]+$`));
      assert.equal(t.app, `concept-apps/${L.level.toLowerCase()}/${t.nn}-${t.slug}.html`);
      assert.equal(t.module, `syllabus-topics/${L.level.toLowerCase()}/${t.nn}-${t.slug}.js`);
      assert.ok(t.los.length > 0, t.id + ' has objectives');
      for (const lo of t.los) {
        assert.ok(IDS.has(lo), `${t.id}: ${lo} is a MOE_SYLLABUS objective`);
        assert.ok(!(lo in eng.SW_OLD_SYLLABUS_LOS), `${t.id}: ${lo} is not an old-syllabus objective`);
        assert.ok(lo.startsWith(L.level + '.'), `${t.id}: ${lo} is at ${L.level}`);
      }
    }
  }
});

test('every 2021-syllabus objective of P4, P5 and P6 (except Speed) is on the timeline exactly once', () => {
  const onTimeline = eng.swAllTopics().flatMap(t => t.los);
  // P5.FR.2.6 (word problems: +, −, ×) is taught twice ON PURPOSE — with the
  // mixed numbers and again with multiplying fractions.
  const SHARED = new Set(['P5.FR.2.6']);
  const dup = onTimeline.filter((x, i) => onTimeline.indexOf(x) !== i && !SHARED.has(x));
  assert.deepEqual(dup, [], 'no objective is taught twice');
  const want = [...IDS].filter(id => /^P[456]\./.test(id) && !/^P6\.RS\./.test(id) && !(id in eng.SW_OLD_SYLLABUS_LOS));
  const missing = want.filter(id => !onTimeline.includes(id));
  assert.deepEqual(missing, [], 'every P4–P6 objective has a topic');
});

test('Speed is out of the syllabus: no topic, no objective, no wording', () => {
  for (const t of eng.swAllTopics()) {
    assert.ok(!t.los.some(id => /^P6\.RS\./.test(id)), t.id + ' carries no speed objective');
    assert.doesNotMatch(t.title, /speed/i);
  }
  assert.ok(eng.SW_SPEED_RE.test('a speed of 60 km/h'));
  assert.ok(eng.SW_SPEED_RE.test('12 m/s'));
  assert.ok(!eng.SW_SPEED_RE.test('the rate is $4 per kg'));
});

test('P5 is the first level built and its timeline follows the school schemes of work', () => {
  const p5 = eng.swLevel('P5');
  assert.equal(p5.ready, true);
  const order = p5.topics.map(t => t.slug);
  assert.ok(order.indexOf('numbers-to-10-million') < order.indexOf('fraction-and-division'));
  assert.ok(order.indexOf('fraction-and-division') < order.indexOf('area-of-triangle'));
  assert.ok(order.indexOf('volume') < order.indexOf('decimals'));
  assert.ok(order.indexOf('rate') < order.indexOf('percentage'));
  assert.ok(order.indexOf('angles') < order.indexOf('triangles'));
  assert.ok(order.indexOf('triangles') < order.indexOf('quadrilaterals'));
  assert.deepEqual(eng.swTerms('P5').map(g => g.term), [1, 2, 3, 4]);
});

test('the 2021 syllabus re-levelling (MOE CPDD, Primary One to Six)', () => {
  const lv = slug => eng.swAllTopics().filter(t => t.slug === slug).map(t => t.level);
  assert.deepEqual(lv('ratio'), ['P6'], 'Ratio is P6 only, one topic');
  assert.deepEqual(lv('average'), ['P6'], 'Average is P6');
  assert.deepEqual(lv('pie-charts'), ['P4'], 'Pie Charts is P4');
  assert.deepEqual(lv('nets'), ['P4'], 'Nets is P4');
  assert.deepEqual(lv('time'), [], 'P4 Time (24-hour clock) is P3 now');
  assert.ok(!eng.swTopicById('p4-08-angles').los.some(x => /P4\.GEO\.1\.[45]/.test(x)), 'no turns or compass in P4 Angles');
  assert.equal(eng.swLevel('P5').topics.length, 13);
  assert.equal(eng.swLevel('P6').topics.length, 8);
  assert.equal(eng.swLevel('P4').topics.length, 15);
  for (const r of eng.SW_RETIRED) {
    assert.ok(!eng.swTopicById(r.id), r.id + ' is off the timeline');
    assert.ok(fs.existsSync(path.join(repo, 'concept-apps', r.id.slice(0, 2), r.id.slice(3) + '.html')), r.id + ': its app stays for printed QRs');
    if (r.now) assert.ok(eng.swTopicById(r.now), r.id + ' → ' + r.now);
  }
  for (const [old, now] of Object.entries(eng.SW_OLD_SYLLABUS_LOS)) {
    assert.ok(IDS.has(old), old + ' is still a valid id on bank questions');
    if (now) assert.ok(IDS.has(now), now + ' exists');
  }
  // A ratio question filed under the old P5 objective still matches P6 Ratio, with no level penalty.
  const ratio = eng.swTopicById('p6-10-ratio');
  assert.equal(eng.swMatchScore({ level: 'P5', los: ['P5.RAT.1.3'], topic: 'Ratio' }, ratio), 4);
  assert.equal(eng.swSheetTitle(ratio), 'P6 · Topic 2 · Ratio');
});

test('swWhenText / swSheetTitle / swAppUrl', () => {
  const m = eng.swTopicById('p5-04-mixed-numbers');
  assert.equal(eng.swWhenText(m), 'Term 1 · Weeks 8–10');
  assert.equal(eng.swWhenText(eng.swTopicById('p5-01-numbers-to-10-million')), 'Term 1 · Week 1');
  assert.equal(eng.swSheetTitle(m), 'P5 · Topic 4 · Adding and Subtracting Mixed Numbers');
  assert.equal(eng.swAppUrl(m, 'https://polymathlc.github.io/math/index.html?x=1'), 'https://polymathlc.github.io/math/concept-apps/p5/04-mixed-numbers.html');
  assert.equal(eng.swAppUrl(m, 'https://polymathlc.com.sg/math/'), 'https://polymathlc.com.sg/math/concept-apps/p5/04-mixed-numbers.html');
});

// ---- the kit ------------------------------------------------------------------
test('the kit: seeded, formatted the Singapore way, exact fractions', () => {
  const a = kit.swRng(42), b = kit.swRng(42);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
  assert.equal(kit.swFmt(45300), '45 300');
  assert.equal(kit.swFmt(3465), '3465');
  assert.equal(kit.swFrac(7, 6), '1 1/6');
  assert.equal(kit.swFrac(4, 6), '2/3');
  assert.equal(kit.swFrac(8, 4), '2');
  assert.equal(kit.swImproper(14, 12), '7/6');
  assert.equal(kit.swMoney(4.5), '$4.50');
  assert.equal(kit.swDec(0.1 + 0.2), '0.3');
  assert.ok(kit.swSameValue('2/3', '4/6'));
  assert.ok(kit.swSameValue('1 1/2', '1.5'));
  assert.ok(!kit.swSameValue('1/3', '0.33'));
  assert.equal(kit.swWords(6040012), 'six million, forty thousand and twelve');
  assert.equal(kit.swLcm(4, 6), 12);
});

// ---- the bank matcher -------------------------------------------------------------
const META = eng.swTopicById('p5-04-mixed-numbers');
const txt = s => [{ id: 'b', type: 'text', content: s }];
const WORDS = 'Mary bought 2 1/2 kg of flour and used 1 3/4 kg of it. How much flour was left?';
const BANK = [
  { id: 'obj', level: 'P5', los: ['P5.FR.2.1'], marks: 3, title: 'Flour', blocks: txt(WORDS) },
  { id: 'obj2', level: 'P5', los: ['P5.FR.2.1', 'P5.FR.2.6'], marks: 4, title: 'Two objectives', blocks: txt(WORDS + ' Then she bought 1 1/4 kg more.') },
  { id: 'label', level: 'P5', topic: 'Adding and subtracting mixed numbers', marks: 2, title: 'Label only', blocks: txt(WORDS) },
  { id: 'mcq', level: 'P5', los: ['P5.FR.2.1'], title: 'MCQ', blocks: txt(WORDS), options: ['1', '3/4', '2', '1 1/4'] },
  { id: 'p4', level: 'P4', los: ['P5.FR.2.1'], marks: 2, title: 'Filed at P4', blocks: txt(WORDS) },
  { id: 'other', level: 'P5', los: ['P5.PCT.1.3'], marks: 2, title: 'Percentage', blocks: txt('Find 20% of $45. Show your working clearly please.') },
  { id: 'short', level: 'P5', los: ['P5.FR.2.1'], marks: 1, title: 'Too short', blocks: txt('1 1/2 + 1/4') },
  { id: 'speed', level: 'P5', los: ['P5.FR.2.1'], marks: 3, title: 'Car', blocks: txt('A car travels at a speed of 60 km/h for 2 1/2 hours. How far does it go?') },
];
test('swMatchBank: objectives first, then label; MCQs, short ones and hidden ones are out', () => {
  const visible = q => !hide.syllabusHideReason(q);
  const got = eng.swMatchBank(BANK, META, { visible });
  const ids = got.map(x => x.q.id);
  assert.equal(ids[0], 'obj2', 'two matching objectives rank first');
  assert.ok(ids.includes('obj'));
  assert.ok(ids.includes('label'), 'a label match counts');
  assert.ok(!ids.includes('mcq'), 'an MCQ is a drill, not a problem sum');
  assert.ok(!ids.includes('other'), 'another topic is not a match');
  assert.ok(!ids.includes('short'), 'a bare sum is not a problem sum');
  assert.ok(!ids.includes('speed'), 'out of the syllabus is out of the worksheet');
  const sc = Object.fromEntries(got.map(x => [x.q.id, x.score]));
  assert.ok(sc.obj > sc.label, 'an objective outweighs a label');
  assert.ok(sc.p4 < sc.obj, 'another level is marked down');
  assert.equal(eng.swMatchScore(BANK[5], META), 0);
  const ex = eng.swMatchBank(BANK, META, { exclude: new Set(['obj2']) }).map(x => x.q.id);
  assert.ok(!ex.includes('obj2'), 'exclude works');
});
test('swMatchBank never throws on junk', () => {
  assert.deepEqual(eng.swMatchBank(null, META), []);
  assert.deepEqual(eng.swMatchBank([null, {}, { id: 'x' }], META), []);
});

test('swDefaultPick: bank first, built-ins top up, easy → hard', () => {
  const matches = eng.swMatchBank(BANK.slice(0, 3), META);
  const built = [1, 2, 3, 4].map(i => ({ id: 'b' + i, marks: i + 1 }));
  const pick = eng.swDefaultPick(matches, built, 6);
  assert.equal(pick.length, 6);
  assert.ok(['obj', 'obj2', 'label'].every(id => pick.includes(id)));
  assert.deepEqual(pick.filter(id => id.startsWith('b')), ['b1', 'b2', 'b3']);
  const marks = id => (BANK.find(q => q.id === id) || built.find(b => b.id === id)).marks;
  for (let i = 1; i < pick.length; i++) assert.ok(marks(pick[i - 1]) <= marks(pick[i]), 'sorted by marks');
  assert.equal(eng.swDefaultPick([], built, 2).length, 2);
});

test('swBuiltInDoc is a bank-shaped vetting draft', () => {
  const ps = { id: 'sw27_p5_04_q1', title: 'Ribbon', marks: 3, los: ['P5.FR.2.1'], text: 'A ribbon is 3 1/2 m long.', expected: '1 3/4 m', working: ['a', 'b'] };
  const d = eng.swBuiltInDoc(ps, META, { now: '2027-01-01T00:00:00.000Z' });
  assert.equal(d.id, ps.id);
  assert.equal(d.level, 'P5');
  assert.deepEqual(d.los, ['P5.FR.2.1']);
  assert.equal(d.blocks[0].type, 'text');
  assert.equal(d.blocks[0].content, ps.text);
  assert.equal(d.expected, '1 3/4 m');
  assert.match(d.markingGuide, /a\nb\nAnswer: 1 3\/4 m/);
  assert.equal(d.source, eng.SW_SOURCE);
  assert.equal(d.syllabusWorksheet.topic, META.id);
  assert.ok(!('explanationApps' in d));
});

test('swDaySeed: same topic same day → same drill; different topic → different', () => {
  const day = new Date(2027, 0, 5);
  assert.equal(eng.swDaySeed(META, day), eng.swDaySeed(META, day));
  assert.notEqual(eng.swDaySeed(META, day), eng.swDaySeed(eng.swTopicById('p5-05-multiplying-fractions'), day));
  assert.ok(eng.swDaySeed(META, day) >= 100000);
});

// ---- the print sections -------------------------------------------------------------
const FAKE = {
  id: META.id, appTitle: 'Mixed <Numbers> Lab',
  notes: { big: 'Big <idea> & 3/4', learn: ['add <b>', 'subtract'], keyIdeas: [{ title: 'T1', text: 'x' }, { title: 'T2', text: 'y\nz' }],
    example: { question: 'Q?', steps: ['s1', 's2'], answer: 'A' }, vocab: [{ term: 'mixed number', meaning: 'm' }], watchOut: ['w'] },
  drill: { title: 'Quick drill', instructions: 'Go', make: seed => Array.from({ length: 22 }, (_, i) => ({ q: `${seed % 7} + ${i} =`, a: String((seed % 7) + i) })) },
  problemSums: [1, 2, 3, 4].map(i => ({ id: `sw27_p5_04_q${i}`, title: 'T' + i, marks: 2 + (i % 3), los: ['P5.FR.2.1'], text: 'Text ' + i, expected: 'E' + i, working: ['w1', 'w2'] })),
};
test('the contract validator accepts a good module and names what is wrong with a bad one', () => {
  assert.deepEqual(eng.swValidateTopic(META, FAKE), []);
  const bad = Object.assign({}, FAKE, { id: 'nope', notes: Object.assign({}, FAKE.notes, { big: '' }), problemSums: FAKE.problemSums.slice(0, 2) });
  const p = eng.swValidateTopic(META, bad);
  assert.ok(p.some(x => /id "nope"/.test(x)));
  assert.ok(p.some(x => /notes.big/.test(x)));
  assert.ok(p.some(x => /problemSums needs 4/.test(x)));
  const speedy = Object.assign({}, FAKE, { problemSums: FAKE.problemSums.map((q, i) => i ? q : Object.assign({}, q, { text: 'at 60 km/h' })) });
  assert.ok(eng.swValidateTopic(META, speedy).some(x => /speed/.test(x)));
  const unseeded = Object.assign({}, FAKE, { drill: Object.assign({}, FAKE.drill, { make: () => Array.from({ length: 20 }, () => ({ q: String(Math.random()), a: '1' })) }) });
  assert.ok(eng.swValidateTopic(META, unseeded).some(x => /not repeatable/.test(x)));
  const underscored = Object.assign({}, FAKE, { problemSums: FAKE.problemSums.map((q, i) => i ? q : Object.assign({}, q, { text: '5 cm^2' })) });
  assert.ok(eng.swValidateTopic(META, underscored).some(x => /_ or \^/.test(x)));
});
test('print sections escape every piece of text and draw fractions', () => {
  const notes = eng.swNotesSectionHtml(META, FAKE, { qrSvg: '<svg id="qr"></svg>', appUrl: 'https://x.test/math/concept-apps/p5/04-mixed-numbers.html' });
  assert.match(notes, /<svg id="qr"><\/svg>/, 'the QR svg is placed as given');
  assert.match(notes, /Big &lt;idea&gt; &amp;/);
  assert.match(notes, /Mixed &lt;Numbers&gt; Lab/);
  assert.match(notes, /class="sw-fr"><span>3<\/span><span>4<\/span>/);
  assert.match(notes, /add &lt;b&gt;/);
  assert.match(notes, /x\.test\/math\/concept-apps\/p5\/04-mixed-numbers</, 'the short URL is printed under the QR');
  assert.match(notes, /^<section class="ws-page sw-notes">/);
  const noQr = eng.swNotesSectionHtml(META, FAKE, {});
  assert.doesNotMatch(noQr, /sw-qrcard/, 'no QR, no QR card');
  const items = eng.swDrillItems(FAKE, 9);
  assert.equal(items.length, eng.SW_DRILL_COUNT);
  assert.equal(items[0].n, 1);
  const pages = eng.swDrillPagesHtml(META, FAKE, items, 9, { qrSvg: '<svg id="dqr"></svg>' });
  assert.equal(pages.length, 3, '20 questions with working space: 6 + 8 + 6 over three sheets');
  assert.deepEqual(eng.swDrillPageSplit(items).map(p => p.length), [6, 8, 6]);
  const drill = pages.join('');
  assert.equal((drill.match(/class="sw-wq"/g) || []).length, 20, 'every question has its own box');
  assert.equal((drill.match(/class="sw-work"/g) || []).length, 20, '… with working space');
  assert.equal((drill.match(/<span>Ans:<\/span>/g) || []).length, 20, '… and an answer box');
  assert.match(pages[0], /_____ \/ 20/);
  assert.match(pages[0], /<svg id="dqr"><\/svg>/, 'the drill-app QR is on the first drill sheet');
  assert.doesNotMatch(pages[1], /dqr/, 'and only there');
  assert.match(pages[2], /sw-wspare/, 'a short last sheet fills its spare row');
  assert.match(pages[1], /sheet 2 of 3/);
  assert.equal(eng.swDrillSectionHtml(META, FAKE, items, 9, { qrSvg: '<svg id="dqr"></svg>' }), drill, 'the one-string form is the pages joined');
  assert.equal(eng.swDrillAppUrl(META, 9, 'https://polymathlc.github.io/math/index.html'), `https://polymathlc.github.io/math/concept-apps/drill.html?t=${META.id}&s=9`);
  assert.ok(fs.existsSync(path.join(repo, eng.SW_DRILL_APP)), 'the drill app exists');
  const ans = eng.swDrillAnswersHtml(META, FAKE, items, 9);
  assert.match(ans, /Drill answers/);
  assert.match(ans, new RegExp(`${META.id} · 9`));
  assert.match(eng.swSumsIntroHtml(META, 6), /6 questions/);
  assert.match(eng.swPrintCss(), /\.sw-notes/);
  assert.equal(eng.swRich('1/2 of 10/20 and 3/4/5'), '<span class="sw-fr"><span>1</span><span>2</span></span> of <span class="sw-fr"><span>10</span><span>20</span></span> and 3/4/5');
});

// ---- every topic module on disk -------------------------------------------------
for (const { meta, file } of present) {
  test(`topic module ${meta.id} keeps the contract`, async () => {
    const mod = (await import(pathToFileURL(file).href)).default;
    assert.deepEqual(eng.swValidateTopic(meta, mod), [], 'swValidateTopic');
    for (const seed of [3, 77, 2027]) {
      const items = eng.swDrillItems(mod, seed);
      assert.equal(items.length, eng.SW_DRILL_COUNT);
      for (const it of items) {
        assert.ok(it.q.trim() && it.a.trim(), 'drill item has q and a');
        assert.doesNotMatch(it.q + it.a, /undefined|NaN|\[object|Infinity/, `drill item reads properly: ${it.q} → ${it.a}`);
        assert.ok(it.w && it.w.trim(), `drill item has a working line for the drill app: ${it.q}`);
        assert.doesNotMatch(it.w, /undefined|NaN|\[object|Infinity/, `working line reads properly: ${it.w}`);
      }
    }
    for (const ps of mod.problemSums) {
      assert.doesNotMatch([ps.text, ps.expected, ...ps.working].join(' '), /undefined|NaN|\[object|Infinity/, ps.id + ' reads properly');
      for (const lo of ps.los) assert.ok(IDS.has(lo), `${ps.id}: ${lo} is a real objective`);
      const doc = eng.swBuiltInDoc(ps, meta);
      assert.ok(!hide.syllabusHideReason(doc), `${ps.id} is not hidden by the syllabus rule`);
    }
    const n = mod.notes;
    assert.doesNotMatch(JSON.stringify(n), /undefined|NaN/, 'notes read properly');
    assert.ok(fs.existsSync(path.join(repo, meta.app)), `the app exists: ${meta.app}`);
  });
}
test('every concept app present is a self-contained page that asks for nothing from elsewhere', () => {
  for (const L of eng.SW_LEVELS) for (const meta of L.topics) {
    const f = path.join(repo, meta.app);
    if (!fs.existsSync(f)) continue;
    const src = fs.readFileSync(f, 'utf8');
    assert.match(src, /<!doctype html>/i, meta.app + ' is a page');
    assert.match(src, /<meta name="viewport"/i, meta.app + ' is phone-sized');
    assert.doesNotMatch(src.replace(/https?:\/\/(www\.)?w3\.org[^"'\s]*/g, ''), /<(script|link|img)[^>]+(src|href)=["']https?:/i, meta.app + ' loads nothing from another host');
    assert.ok(!eng.SW_SPEED_RE.test(src.replace(/<[^>]+>/g, ' ')), meta.app + ' says nothing about speed');
  }
});
test('every ready level module set: P5 topics present are the ones the page will offer', () => {
  // Informational: how far the build has got.
  const p5 = eng.swLevel('P5').topics;
  const built = p5.filter(m => present.some(p => p.meta.id === m.id)).length;
  assert.ok(built >= 0 && built <= p5.length);
  console.log(`# P5 topic modules on disk: ${built} / ${p5.length}`);
});

// ---- the index.html wiring ---------------------------------------------------------
test('wsBuildDocumentHtml carries the preSections / postSections / extraCss / g.covers hooks', () => {
  const f = html.slice(html.indexOf('async function wsBuildDocumentHtml'), html.indexOf('// ---- Editing the header ON the preview'));
  assert.match(f, /const preSections = Array\.isArray\(opts\.preSections\)/);
  assert.match(f, /const postSections = Array\.isArray\(opts\.postSections\)/);
  assert.match(f, /\.\.\.preSections,\n\s*\.\.\.body,/, 'the notes and drill come before the questions');
  assert.match(f, /wsAnswerKeyHtml\(questions, numbers, startAt\)\] : \[\]\),\n\s*\.\.\.postSections,/, 'the drill answers come after the answer key');
  assert.match(f, /typeof opts\.extraCss === "string" \? opts\.extraCss : ""/);
  assert.match(f, /Array\.isArray\(g\.covers\)/);
});
test('the page: nav item, page, routing, employee access, lazy engine', () => {
  assert.match(html, /<div class="nav-item admin-only" data-page="sylws"[^>]*>.*🗺️.*Syllabus Worksheets<\/div>/);
  assert.match(html, /<div class="page" id="page-sylws">\s*<div class="sw-wrap" id="swRoot"><\/div>/);
  assert.match(html, /const EMPLOYEE_PAGES = \[[^\]]*'sylws'/);
  assert.match(html, /"qcheck", "sylws", "students"/, 'a pupil is turned away');
  assert.match(html, /if \(page === "sylws"\) swOnNavigate\(\);/);
  assert.match(html, /sylws: "Syllabus Worksheets"/);
  assert.match(html, /<link rel="stylesheet" href="syllabus-worksheets\.css\?v=\d+">/);
  const block = html.slice(html.indexOf('// 🗺️ SYLLABUS WORKSHEETS — the MOE syllabus'), html.indexOf('// 🗺️ END SYLLABUS WORKSHEETS'));
  assert.ok(block.length > 5000, 'the block is there');
  assert.doesNotMatch(block, /^import /m, 'no static import (TDZ)');
  assert.match(block, /import\(SW_ENGINE_MODULE\)/);
  assert.match(block, /import\(`\.\/\$\{meta\.module\}\?v=\$\{SW_TOPIC_VERSION\}`\)/);
  assert.match(block, /saveVettingDoc\(d, \{ quiet: true \}\)/, 'built-ins go through Vetting');
  assert.match(block, /!inBank\.has\(d\.id\) && !inVet\.has\(d\.id\)/, 'never overwrites');
  assert.match(block, /syllabusHideQ/, 'out of the syllabus is out of the worksheet');
  for (const fn of ['swOnNavigate', 'swSetLevel', 'swSelect', 'swNewDrill', 'swTogglePick', 'swSetCount', 'swAutoPick', 'swPrintTopic', 'swPrintTerm', 'swFileBuiltIns'])
    assert.match(block, new RegExp(`window\\.${fn} = ${fn};`), fn + ' is reachable from onclick');
});
test('versions move together', () => {
  const app = (html.match(/const APP_VERSION = "v([\d.]+)/) || [])[1];
  assert.ok(app, 'APP_VERSION');
  const [maj, min] = app.split('.').map(Number);
  assert.ok(maj > 1 || min >= 126, 'APP_VERSION is v1.126.0 or later');
  assert.match(html, new RegExp(`const SW_ENGINE_MODULE = "\\./syllabus-worksheets\\.js\\?v=${app.replace(/\./g, '\\.')}"`));
  assert.match(html, new RegExp(`const SW_TOPIC_VERSION = "${app.replace(/\./g, '\\.')}"`));
});
