// 🗺️ Syllabus Worksheets in a REAL browser on the REAL page (v1.126.0).
//
// index.html is loaded whole with Firebase stood in (syllabus-worksheets-
// harness.mjs). The teacher opens 🗺️ Syllabus Worksheets, the timeline draws
// for P5 / P6 / P4, a topic is opened, its bank matches and built-ins are
// listed with the default pick ticked, the drill is redrawn, the worksheet is
// PREVIEWED (the real popup document is read: cover, notes with the app QR,
// drill, problem sums in the picked order, answer key, drill answers), a whole
// term is printed as one document, and the built-ins are filed into Vetting
// without touching a question already there. A phone view is checked too.
//
// When no topic module exists on disk yet the harness serves a FIXTURE module
// for topic 4, so the page is always exercised end to end.
//
//   PLAYWRIGHT_MODULE=<…/playwright/index.mjs> node tools/syllabus-worksheets-browser.mjs [shots dir]
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { repo, loadChromium, chromePath, routeAll, seedOf, boot, openSylws, openTopic, capturePopup } from './syllabus-worksheets-harness.mjs';

const SHOTS = process.env.SW_SHOTS || process.argv[2] || '';
const eng = await import(pathToFileURL(path.join(repo, 'syllabus-worksheets.js')).href);

// ---- which topic to drive -----------------------------------------------------------
const present = eng.swLevel('P5').topics.filter(m => fs.existsSync(path.join(repo, m.module)));
const FIX_META = eng.swTopicById('p5-04-mixed-numbers');
const FIXTURE = `export default {
  id: "p5-04-mixed-numbers", appTitle: "Mixed Number Lab",
  notes: { big: "Mixed numbers are wholes and a part.", learn: ["I can add mixed numbers", "I can subtract mixed numbers"],
    keyIdeas: [{ title: "Same denominators", text: "Make the fractions share a denominator." }, { title: "Rename", text: "Borrow 1 whole when the fraction is too small." }],
    example: { question: "Find 2 1/2 - 1 3/4.", steps: ["2 1/2 = 1 6/4", "1 6/4 - 1 3/4 = 3/4"], answer: "3/4" },
    vocab: [{ term: "mixed number", meaning: "a whole number and a fraction" }], watchOut: ["Rename before you subtract."] },
  drill: { title: "Quick drill: mixed numbers", instructions: "Give each answer in its simplest form.",
    make(seed) { const out = []; for (let i = 0; i < 22; i++) out.push({ q: (seed % 5 + i) + " 1/4 + 1/2 =", a: (seed % 5 + i) + " 3/4" }); return out; } },
  problemSums: [1, 2, 3, 4].map(i => ({ id: "sw27_p5_04_q" + i, title: "Built-in " + i, marks: 1 + i, los: ["P5.FR.2.1"],
    text: "Built-in sum number " + i + ": a ribbon is 3 1/2 m long and 1 1/4 m is cut off. How long is the rest?", expected: "2 1/4 m", working: ["3 1/2 - 1 1/4", "= 2 1/4 m"] })),
};`;
const useFixture = !present.length;
const META = useFixture ? FIX_META : present[0];
const fixtures = useFixture ? { ['/' + FIX_META.module]: FIXTURE } : {};
console.log(`syllabus worksheets browser tests — topic ${META.id}${useFixture ? ' (fixture module)' : ''}`);

const txt = (id, s) => [{ id: id + 't', type: 'text', content: s }];
const lo = META.los[0];
const BANK = [
  { pub: { id: 'bq1', title: 'Bank easy one', level: META.level, los: [lo], marks: 2, createdAt: '2026-12-01T00:00:00.000Z', blocks: txt('bq1', 'A bank question about this topic that is long enough to be a real problem sum.') }, key: { expected: 'E1', markingGuide: 'W1' } },
  { pub: { id: 'bq2', title: 'Bank harder one', level: META.level, los: [lo], marks: 4, createdAt: '2026-12-02T00:00:00.000Z', blocks: txt('bq2', 'Another bank question about this topic, harder, with two parts.\n(a) First part?\n(b) Second part?') }, key: { expected: 'E2', markingGuide: 'W2' } },
  { pub: { id: 'bmcq', title: 'Bank MCQ', level: META.level, los: [lo], marks: 1, createdAt: '2026-12-03T00:00:00.000Z', blocks: txt('bmcq', 'An MCQ about this topic which must not be offered as a problem sum.'), options: ['1', '2', '3', '4'] }, key: { correctOption: 1, expected: '2' } },
  { pub: { id: 'bspeed', title: 'Bank speed', level: META.level, los: [lo], marks: 3, createdAt: '2026-12-04T00:00:00.000Z', blocks: txt('bspeed', 'A van travels at a speed of 60 km/h for 3 hours. How far does it travel?') }, key: { expected: '180 km' } },
  { pub: { id: 'boff', title: 'Another topic', level: 'P5', los: ['P5.PCT.1.3'], marks: 2, createdAt: '2026-12-05T00:00:00.000Z', blocks: txt('boff', 'Find 20% of $45 and show all of your working clearly.') }, key: { expected: '$9' } },
];
// One built-in is already in Vetting (a teacher's edit): filing must skip it.
const firstBuiltId = `sw27_${META.level.toLowerCase()}_${META.nn}_q1`;
const VET = [{ id: firstBuiltId, title: 'Teacher edited this', level: META.level, blocks: txt('v', 'Edited by the teacher already, keep me.'), expected: 'kept', createdAt: '2026-12-06T00:00:00.000Z' }];

const chromium = await loadChromium();
const browser = await chromium.launch({ headless: true, executablePath: chromePath(), args: ['--no-sandbox'] });
let failed = 0;
async function scenario(name, fn, viewport) {
  const context = await browser.newContext({ viewport: viewport || { width: 1400, height: 950 } });
  await routeAll(context, { fixtures });
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => d.accept());
  try {
    await fn(page, errors);
    assert.deepEqual(errors.filter(e => !/ResizeObserver/.test(e)), [], 'no page errors');
    console.log('  ok  ' + name);
  } catch (e) {
    failed++;
    console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 8).join('\n       '));
    if (errors.length) console.log('       page errors: ' + errors.slice(0, 5).join(' | '));
  } finally { await context.close(); }
}
const shot = async (page, name) => {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true });
};

await scenario('the timeline draws in teaching order, P5 first, then P6 and P4, every level ready', async page => {
  await boot(page, seedOf({ bank: BANK, vetting: VET }));
  assert.ok(await page.isVisible('.nav-item[data-page="sylws"]'), 'the nav item shows for the teacher');
  await openSylws(page);
  const tabs = await page.$$eval('.swp-tab', els => els.map(e => e.textContent.trim()));
  assert.match(tabs[0], /Primary 5/); assert.match(tabs[1], /Primary 6/); assert.doesNotMatch(tabs[1], /coming next/); assert.match(tabs[2], /Primary 4/); assert.doesNotMatch(tabs[2], /coming next/);
  const terms = await page.$$eval('.swp-term h3', els => els.map(e => e.textContent));
  assert.deepEqual(terms, ['Term 1', 'Term 2', 'Term 3', 'Term 4']);
  const titles = await page.$$eval('.swp-card-title', els => els.map(e => e.textContent));
  assert.deepEqual(titles, eng.swLevel('P5').topics.map(t => t.title));
  await page.waitForFunction(() => !document.querySelector('.swp-st.wait'));
  const card = page.locator('.swp-card', { hasText: META.title });
  assert.match(await card.innerText(), /✓ Ready/);
  assert.match(await card.innerText(), /📚 2 in bank/, 'two real problem sums match (MCQ and speed left out)');
  await shot(page, 'timeline-computer');
  await page.evaluate(() => window.swSetLevel('P6'));
  const p6 = await page.$$eval('.swp-card-title', els => els.map(e => e.textContent));
  assert.deepEqual(p6, eng.swLevel('P6').topics.map(t => t.title), 'P6 is drawn in teaching order');
  assert.ok(!p6.some(t => /speed/i.test(t)), 'no Speed topic');
  assert.ok(!(await page.$('.swp-term.soon')), 'P6 is ready, not greyed');
  await page.waitForFunction(() => !document.querySelector('.swp-st.wait'));
  assert.equal(await page.locator('.swp-card', { hasText: '✓ Ready' }).count(), p6.length, 'every P6 module loads and validates');
  await page.evaluate(() => window.swSetLevel('P4'));
  const p4 = await page.$$eval('.swp-card-title', els => els.map(e => e.textContent));
  assert.deepEqual(p4, eng.swLevel('P4').topics.map(t => t.title), 'P4 is drawn in teaching order');
  assert.ok(!(await page.$('.swp-term.soon')), 'P4 is ready, not greyed');
  await page.waitForFunction(() => !document.querySelector('.swp-st.wait'));
  assert.equal(await page.locator('.swp-card', { hasText: '✓ Ready' }).count(), p4.length, 'every P4 module loads and validates');
});

await scenario('a topic: notes, app QR, drill, bank matches + built-ins with the default pick', async page => {
  await boot(page, seedOf({ bank: BANK, vetting: VET }));
  await openSylws(page);
  await openTopic(page, META.id);
  const panel = await page.innerText('#swPanel');
  assert.match(panel, /📘 Notes/); assert.match(panel, /🧪 Concept app/); assert.match(panel, /⚡ Drill/); assert.match(panel, /🧠 Problem sums/);
  await page.waitForFunction(() => document.querySelector('#swQr svg'), null, { timeout: 15000 });
  const href = await page.getAttribute('.swp-app a', 'href');
  assert.equal(href, 'http://polymath.test/' + META.app, 'the app link is the concept app on this site');
  const rows = await page.$$eval('.swp-row', els => els.map(e => ({ t: e.querySelector('.swp-row-title b').textContent, on: e.querySelector('input').checked })));
  const names = rows.map(r => r.t);
  assert.ok(names.includes('Bank easy one') && names.includes('Bank harder one'));
  assert.ok(!names.includes('Bank MCQ'), 'an MCQ is not offered');
  assert.ok(!names.includes('Bank speed'), 'speed is not offered');
  assert.ok(!names.includes('Another topic'));
  assert.equal(rows.filter(r => r.on).length, 6, 'six ticked by default (2 bank + 4 built-ins)');
  const d1 = await page.$$eval('.swp-drill li', els => els.map(e => e.textContent).join('|'));
  await page.click('text=↻ New drill');
  const d2 = await page.$$eval('.swp-drill li', els => els.map(e => e.textContent).join('|'));
  assert.notEqual(d1, d2, 'a new drill is drawn');
  await shot(page, 'topic-computer');
});

await scenario('👁️ Preview prints cover → notes + QR → drill → sums easy→hard → answer key → drill answers', async page => {
  await boot(page, seedOf({ bank: BANK, vetting: VET }));
  await openSylws(page);
  await openTopic(page, META.id);
  // Untick one built-in: the sheet must follow the ticks.
  const lastBuilt = `sw27_${META.level.toLowerCase()}_${META.nn}_q4`;
  await page.evaluate(([t, q]) => window.swTogglePick(t, q, false), [META.id, lastBuilt]);
  const popup = await capturePopup(page, () => page.evaluate(id => window.swPrintTopic(id, false), META.id));
  const html = await popup.content();
  const at = s => html.indexOf(s);
  assert.ok(at('ws-cover-sheet') >= 0 || at('ws-cover') >= 0, 'there is a cover');
  const NOTES = 'class="ws-page sw-notes', DRILL = 'class="ws-page sw-drill', SUMS = 'class="sw-band sw-band-sums"';
  assert.ok(at(NOTES) > 0 && at(DRILL) > at(NOTES), 'notes, then drill');
  assert.ok(at(SUMS) > at(DRILL), 'then the problem sums');
  assert.ok(at('🔑 Answer key') > at(SUMS), 'then the answer key');
  assert.ok(at('Drill answers') > at('🔑 Answer key'), 'then the drill answers');
  assert.match(html, /class="sw-qr"><svg/, 'the notes carry the app QR');
  assert.ok(html.includes(META.app.replace(/\.html$/, '')), 'the short app address is printed');
  assert.equal((html.match(/class="sw-wq"/g) || []).length, 20, "20 drill items, each with working space");
  assert.equal(html.includes("class=\"sw-dqr\""), html.includes("class=\"sw-qrcard\""), "the drill-app QR card prints when the notes QR does");
  const chunks = await popup.$$eval('.ws-chunk', els => els.length);
  assert.equal(chunks, 5, 'five sums: two from the bank, three built-ins');
  assert.ok(!/Built-in 4|sw27_p5_\d\d_q4/.test(await popup.$$eval('.ws-ak-q', els => els.map(e => e.textContent).join('|'))), 'the unticked one is gone');
  const akq = await popup.$$eval('.ws-ak-q', els => els.map(e => e.textContent));
  assert.equal(akq.length, 5);
  assert.match(akq[0], /^1\. Bank easy one/, 'easy first (2 marks)');
  if (SHOTS) { await popup.emulateMedia({ media: 'print' }); await popup.pdf({ path: path.join(SHOTS, 'topic.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true }); }
  await popup.close();
});

await scenario('🖨️ Print whole term: one document, topic by topic, numbered <topic>.<n>', async page => {
  await boot(page, seedOf({ bank: BANK, vetting: VET }));
  await openSylws(page);
  await page.waitForFunction(() => !document.querySelector('.swp-st.wait'));
  const popup = await capturePopup(page, () => page.evaluate(t => window.swPrintTerm('P5', t), META.term));
  const html = await popup.content();
  // Notes are a two-page spread: count the FIRST page of each topic's notes.
  const notes = (html.match(/<section class="ws-page sw-notes(?! sw-notes-2)[^"]*">/g) || []).length;
  const ready = await page.$$eval('.swp-term', (els, t) => els[t - 1].querySelectorAll('.swp-st.ok').length, META.term);
  assert.equal(notes, ready, 'one notes page per ready topic of the term');
  assert.ok(html.includes(`>${META.pos || META.n}.1</`) || html.includes(`${META.pos || META.n}.1.`), 'questions are numbered <topic>.<n>');
  assert.ok((html.match(/Drill answers/g) || []).length >= ready, 'every topic has its drill answers');
  await popup.close();
});

await scenario('📥 File built-ins into Vetting skips one already there and keeps the teacher\'s edit', async page => {
  await boot(page, seedOf({ bank: BANK, vetting: VET }));
  await openSylws(page);
  await openTopic(page, META.id);
  await page.evaluate(([lv, id]) => window.swFileBuiltIns(lv, id), [META.level, META.id]);
  await page.waitForFunction(() => /added to Vetting/.test(document.getElementById('toast').textContent), null, { timeout: 15000 });
  const db = await page.evaluate(() => Object.fromEntries([...window.__fx.db].filter(([p]) => p.includes('/mathVetting/'))));
  const ids = Object.keys(db).map(p => p.split('/').pop());
  for (let i = 1; i <= 4; i++) assert.ok(ids.includes(`sw27_${META.level.toLowerCase()}_${META.nn}_q${i}`), 'built-in ' + i + ' is in vetting');
  assert.equal(db[`users/teacher/mathVetting/${firstBuiltId}`].title, 'Teacher edited this', 'the edited one was not overwritten');
  assert.match(await page.textContent('#toast'), /^3 built-in sums added/);
});

await scenario('on a phone the page reads in one column', async page => {
  await boot(page, seedOf({ bank: BANK, vetting: VET }));
  await openSylws(page);
  await openTopic(page, META.id);
  const overflow = await page.evaluate(() => document.getElementById('swRoot').scrollWidth - document.getElementById('swRoot').clientWidth);
  assert.ok(overflow <= 2, 'nothing sticks out sideways: ' + overflow);
  await shot(page, 'topic-phone');
}, { width: 390, height: 844 });

await scenario('a pupil is turned away', async page => {
  await boot(page, seedOf({ bank: BANK }), { uid: 'pupil1', email: 'kid@example.com', displayName: 'Kid' });
  await page.evaluate(() => document.querySelector('.nav-item[data-page="sylws"]').click());
  await page.waitForTimeout(300);
  assert.ok(!(await page.isVisible('#page-sylws')), 'the page is not shown to a pupil');
});

await browser.close();
if (failed) { console.log(`${failed} scenario(s) failed`); process.exit(1); }
console.log('all syllabus worksheet browser scenarios passed');
