// 📸 Worksheet scan (v1.130.0): the pure rules, the page's drawing, and the
// WHOLE server flow (begin → page by page → ✨ Mark it → read → mark → finish
// → report) run against in-memory Firestore / Storage and a scripted AI.
//
//   node --test tools/worksheet-scan-tests.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as core from '../functions/worksheet-scan-core.js';
import * as page from '../worksheet-scan.js';
import { fakeDb, fakeBucket, scriptedAi, makeScan, seedBank, sheetScript, drive, PAGE_JPEG_B64, HttpsError } from './worksheet-scan-fakes.mjs';

const PUPIL = { uid: 'pupil1', token: { name: 'Ali Tan', email: 'ali@example.com' } };
const PUPIL2 = { uid: 'pupil2', token: { name: 'Ben', email: 'ben@example.com' } };
const TEACHER = { uid: 'teacher', token: { admin: true, email: 'chungzhikai@gmail.com', name: 'Mr Chung' } };
const call = (fn, auth, data) => fn({ auth, data });

function setup({ script = sheetScript(), clock = null } = {}) {
  const db = fakeDb(seedBank());
  const bucket = fakeBucket();
  const calls = [], attempts = [];
  let t = clock || 1_766_000_000_000;
  const now = () => t;
  const scan = makeScan({ db, bucket, ai: scriptedAi(script, calls), now, attempts });
  return { db, bucket, calls, attempts, scan, script, tick: ms => { t += ms; }, now };
}
async function beginAndShoot(env, pages = [1, 2], auth = PUPIL) {
  const b = await call(env.scan.begin, auth, { wsId: 'ws1', wsOwner: 'teacher', items: [{ qid: 'qa', no: 1 }, { qid: 'qb', no: 2 }, { qid: 'qc', no: 3 }, { qid: 'qd', no: 4 }] });
  const id = b.job.id;
  for (const n of pages) await call(env.scan.page, auth, { id, n, data: PAGE_JPEG_B64, w: 1200, h: 1700, fixed: 'flattened' });
  return id;
}

// ── the pure rules ──────────────────────────────────────────────────────
test('boxes: cleaned, flipped, 0–1 scaled, too-small and whole-page refused', () => {
  assert.deepEqual(core.cleanBox([100, 200, 300, 400]), [100, 200, 300, 400]);
  assert.deepEqual(core.cleanBox([300, 400, 100, 200]), [100, 200, 300, 400], 'back to front is put right');
  assert.deepEqual(core.cleanBox([0.1, 0.2, 0.3, 0.4]), [100, 200, 300, 400], 'a 0–1 reply is scaled');
  assert.equal(core.cleanBox([100, 100, 105, 400]), null, 'too thin');
  assert.equal(core.cleanBox([0, 0, 1000, 1000]), null, 'the whole page is not a box');
  assert.deepEqual(core.cleanBox([0, 0, 1000, 1000], { allowWhole: true }), [0, 0, 1000, 1000]);
  assert.equal(core.cleanBox('nope'), null);
  assert.deepEqual(core.cleanBox([-50, 20, 1200, 500]), [0, 20, 1000, 500], 'clamped to the page');
  assert.deepEqual(core.unionBox([[10, 20, 30, 40], null, [5, 25, 50, 35]]), [5, 20, 50, 40]);
});

test('marks split: MCQ and 1-mark are all answer; otherwise 1 answer mark + method', () => {
  assert.deepEqual(core.splitMarks(1, true), { outOf: 1, answerOutOf: 1, workingOutOf: 0 });
  assert.deepEqual(core.splitMarks(2, true), { outOf: 2, answerOutOf: 2, workingOutOf: 0 });
  assert.deepEqual(core.splitMarks(1, false), { outOf: 1, answerOutOf: 1, workingOutOf: 0 });
  assert.deepEqual(core.splitMarks(2, false), { outOf: 2, answerOutOf: 1, workingOutOf: 1 });
  assert.deepEqual(core.splitMarks(5, false), { outOf: 5, answerOutOf: 1, workingOutOf: 4 });
  assert.deepEqual(core.splitMarks(0, false), { outOf: 1, answerOutOf: 1, workingOutOf: 0 }, 'never worth nothing');
  assert.equal(core.defaultMarks({ mcq: true }), 1);
  assert.equal(core.defaultMarks({ mcq: false }), 2);
  assert.equal(core.defaultMarks({ marks: 4 }), 4);
});

test('parts are read off the wording in sequence from (a)', () => {
  assert.deepEqual(core.partsFromText('Mei had 3 m. (a) How much? (b) How much left?'), ['a', 'b']);
  assert.deepEqual(core.partsFromText('Find (a) only'), []);
  assert.deepEqual(core.partsFromText('f(a) + 2(b) is not a part'), []);
  assert.deepEqual(core.partsFromText('a) one\nb) two\nc) three'), ['a', 'b', 'c']);
});

test('the marker cannot give more than the allocation, and the halves add up', () => {
  const item = core.cleanSheetItem({ qid: 'q', no: 3, title: 'T', text: 'x', marks: 3 }, 3);
  const reading = { found: true, blank: false, answer: '5', pages: [1] };
  const r = core.cleanMark({ verdict: 'correct', outOf: 9, answerMarks: 4, workingMarks: 7 }, item, reading, { knownOutOf: 3 });
  assert.equal(r.outOf, 3);
  assert.equal(r.answerMarks, 1);
  assert.equal(r.workingMarks, 2);
  assert.equal(r.marks, 3);
  assert.equal(r.verdict, 'correct');
  const p = core.cleanMark({ verdict: 'correct', answerMarks: 0, workingMarks: 1.25 }, item, reading, { knownOutOf: 3 });
  assert.equal(p.workingMarks, 1.5, 'quarter marks round to halves');
  assert.equal(p.verdict, 'partial', 'the verdict follows the marks, not the word');
  const total = core.cleanMark({ verdict: 'incorrect', marks: 2 }, item, reading, { knownOutOf: 3 });
  assert.equal(total.answerMarks, 0);
  assert.equal(total.workingMarks, 2, 'a bare total goes to working when the answer is wrong');
  const blank = core.cleanMark({ verdict: 'correct', answerMarks: 1, workingMarks: 2 }, item, { found: true, blank: true, pages: [1] }, { knownOutOf: 3 });
  assert.equal(blank.marks, 3, 'marks the marker gave are kept even if the reader thought it blank');
  const missing = core.cleanMark({ verdict: 'missing' }, item, { found: false, pages: [] }, { knownOutOf: 3 });
  assert.equal(missing.verdict, 'missing');
  assert.equal(missing.marks, 0);
  // Unknown allocation: the marker may set 1–5, nothing else.
  const loose = core.cleanSheetItem({ qid: 'q', no: 4, text: 'x' }, 4);
  assert.equal(core.cleanMark({ outOf: 4, answerMarks: 1, workingMarks: 3 }, loose, reading).outOf, 4);
  assert.equal(core.cleanMark({ outOf: 40, answerMarks: 1, workingMarks: 3 }, loose, reading).outOf, 2);
});

test('an MCQ is marked in code against the key option', () => {
  const item = core.cleanSheetItem({ qid: 'm', no: 2, text: 'x', options: ['20', '24', '28', '30'] }, 2);
  const ok = core.mcqResult(item, { found: true, choice: 2, pages: [1] }, 1);
  assert.equal(ok.verdict, 'correct'); assert.equal(ok.marks, 1); assert.equal(ok.workingOutOf, 0);
  assert.match(ok.studentAnswer, /Option 2 \(24\)/);
  const bad = core.mcqResult(item, { found: true, choice: 3, pages: [1] }, 1);
  assert.equal(bad.verdict, 'incorrect'); assert.equal(bad.marks, 0);
  assert.match(bad.feedback, /option 3.*correct option is 2/);
  assert.equal(core.mcqResult(item, { found: true, choice: 0, pages: [1] }, 1).verdict, 'blank');
  assert.equal(core.mcqResult(item, { found: false, choice: 0, pages: [] }, 1).verdict, 'missing');
});

test('the reader: only this sheet\'s numbers, each once, rectangles cleaned', () => {
  const job = { title: 'S', sheet: [core.cleanSheetItem({ qid: 'a', no: 1, text: 'x' }, 1), core.cleanSheetItem({ qid: 'b', no: 2, text: 'y', options: ['1', '2'] }, 2)] };
  const r = core.cleanRead({ questions: [
    { no: 'Q1', box: [10, 10, 400, 990], answer: '9', answerBox: [300, 700, 320, 900] },
    { no: 1, box: [500, 10, 900, 990] },
    { no: 2, choice: 7, box: [500, 10, 900, 990] },
    { no: 9 }
  ], name: 'Ali' }, job, 1);
  assert.equal(r.questions.length, 2);
  assert.equal(r.questions[0].qid, 'a');
  assert.equal(r.questions[1].choice, 0, 'an option number off the list is no choice');
  assert.equal(r.name, 'Ali');
  const p = core.readPrompt(job, 1);
  assert.match(p, /Q1/); assert.match(p, /MULTIPLE CHOICE/);
  assert.doesNotMatch(p, /expected|markingGuide/i, 'no answers go to the reader');
});

test('steps: read each page, mark in batches, then finish', () => {
  let job = { sheet: new Array(9).fill(0).map((_, i) => ({ qid: 'q' + i })), pages: [{ n: 1, path: 'x' }, { n: 2, path: 'y' }], results: {} };
  Object.assign(job, core.startPlan(job), { state: 'queued' });
  assert.equal(job.step, 'read'); assert.deepEqual(job.toRead, [1, 2]);
  assert.match(core.stepWords(job), /Reading page 1 \(1 of 2\)/);
  job = core.nextAfter(job, 'read'); assert.equal(job.step, 'read');
  job = core.nextAfter(job, 'read'); assert.equal(job.step, 'mark');
  assert.equal(core.markBatchOf(job).length, 4);
  assert.match(core.stepWords(job), /Marking questions 1–4 of 9/);
  job = core.nextAfter(job, 'mark'); job = core.nextAfter(job, 'mark'); assert.equal(job.step, 'mark');
  assert.equal(core.markBatchOf(job).length, 1);
  job = core.nextAfter(job, 'mark'); assert.equal(job.step, 'finish');
  assert.equal(core.nextAfter(job, 'finish').state, 'done');
  // Every page already read: straight to marking.
  const read = { pages: [{ n: 1, path: 'x', read: { questions: [] } }] };
  assert.equal(core.startPlan(read).step, 'mark');
});

test('stale: a queued step nobody took, a running step that died', () => {
  const t = 1_000_000;
  assert.equal(core.isStale({ state: 'queued', atMs: t - 10_000 }, t), false);
  assert.equal(core.isStale({ state: 'queued', atMs: t - 60_000 }, t), true);
  assert.equal(core.isStale({ state: 'running', atMs: t - 60_000 }, t), false);
  assert.equal(core.isStale({ state: 'running', atMs: t - 9 * 60_000 }, t), true);
  assert.equal(core.isStale({ state: 'done', atMs: 0 }, t), false);
});

// ── the whole flow, on the real server code ───────────────────────────
test('a pupil photographs two pages; the cloud reads, marks and reports', async () => {
  const env = setup();
  const id = await beginAndShoot(env);
  let job = env.db.store.get('mathWorksheetScans/' + id);
  assert.equal(job.state, 'uploading');
  assert.deepEqual(job.pages.map(p => p.n), [1, 2]);
  assert.equal(env.bucket().files.size, 2, 'each page saved to Storage');
  assert.ok(job.pages.every(p => /^https:\/\/firebasestorage\.googleapis\.com\/.+token=/.test(p.url)));
  assert.equal(job.sheet.length, 4);
  assert.deepEqual(job.sheet.map(s => s.no), [1, 2, 3, 4]);
  assert.deepEqual(job.sheet[2].parts, ['a', 'b']);
  assert.ok(!JSON.stringify(job.sheet).includes('2 1/4'), 'no answer is on the sheet snapshot');

  const s = await call(env.scan.start, PUPIL, { id });
  assert.equal(s.started, true);
  assert.equal(s.job.state, 'queued');
  assert.equal(env.db.store.get('users/pupil1/serverStats/progress').scanCount, 1, 'one run charged');
  const steps = await drive(env.scan, env.db, id);
  assert.deepEqual(steps.map(x => x.step), ['read', 'read', 'mark', 'finish']);
  job = env.db.store.get('mathWorksheetScans/' + id);
  assert.equal(job.state, 'done');
  // The marker was asked only about the written questions that were on the photos.
  const marked = env.calls.filter(c => c.kind === 'mark').map(c => c.no).sort();
  assert.deepEqual(marked, [1, 3], 'MCQ marked in code, the missing one never sent');
  assert.equal(env.calls.find(c => c.no === 3).media, 2, 'Q3 runs over two photos: both go to the marker');
  assert.match(env.calls.find(c => c.no === 3).prompt, /Correct answer: \(a\) 2 1\/4 m/);
  const r = job.results;
  assert.equal(r.qa.verdict, 'correct'); assert.equal(r.qa.marks, 2);
  assert.equal(r.qb.verdict, 'correct'); assert.equal(r.qb.marks, 1); assert.equal(r.qb.markedBy, 'key');
  assert.equal(r.qc.verdict, 'partial'); assert.equal(r.qc.workingMarks, 1.5); assert.equal(r.qc.answerMarks, 0);
  assert.deepEqual(r.qc.pages, [1, 2]);
  assert.equal(r.qd.verdict, 'missing'); assert.equal(r.qd.marks, 0);
  assert.deepEqual(job.totals, Object.assign({}, job.totals, { marks: 4.5, outOf: 8, percent: 56, correct: 2, partial: 1, missing: 1 }));
  assert.equal(env.attempts.length, 3, 'one learning attempt per question found');

  // The pupil's report: answers are revealed now.
  const g = await call(env.scan.get, PUPIL, { id });
  assert.equal(g.job.state, 'done');
  assert.equal(g.job.results.length, 4);
  assert.equal(g.job.answers.qc.expected, '(a) 2 1/4 m (b) 3/4 m');
  assert.equal(g.job.answers.qc.answerKeyImageUrl, 'https://example.invalid/key.png');
  assert.equal(g.job.answers.qc.explanationApps.length, 1);
  assert.equal(g.job.pages[0].marks.length, 3, 'boxes for the overlay; the stray Q77 dropped');
});

test('nobody else can open a pupil\'s run; the teacher can, and sees every run', async () => {
  const env = setup();
  const id = await beginAndShoot(env, [1]);
  await assert.rejects(call(env.scan.get, PUPIL2, { id }), e => e instanceof HttpsError && e.code === 'not-found');
  const g = await call(env.scan.get, TEACHER, { id });
  assert.equal(g.job.id, id);
  await assert.rejects(call(env.scan.list, PUPIL2, { all: true }), e => e.code === 'permission-denied');
  const mine = await call(env.scan.list, PUPIL, {});
  assert.equal(mine.scans.length, 1);
  assert.equal((await call(env.scan.list, PUPIL2, {})).scans.length, 0);
  assert.equal((await call(env.scan.list, TEACHER, { all: true })).scans.length, 1);
});

test('a pupil cannot mark against another pupil\'s sheet; their own is fine', async () => {
  const env = setup();
  await assert.rejects(call(env.scan.begin, PUPIL, { wsId: 'own', wsOwner: 'pupil2' }), e => e.code === 'permission-denied');
  const b = await call(env.scan.begin, PUPIL2, { wsId: 'own', wsOwner: 'pupil2' });
  assert.equal(b.job.sheet.length, 1);
  // Numbers sent for a question NOT on the sheet are ignored.
  const c = await call(env.scan.begin, PUPIL, { wsId: 'ws1', wsOwner: 'teacher', items: [{ qid: 'zzz', no: 1 }, { qid: 'qa', no: 5 }] });
  assert.deepEqual(c.job.sheet.map(x => [x.qid, x.no]), [['qa', 5]]);
});

test('pages: a retake replaces the photo; nothing changes while marking; bad files refused', async () => {
  const env = setup();
  const id = await beginAndShoot(env, [1]);
  const before = env.db.store.get('mathWorksheetScans/' + id).pages[0].path;
  await call(env.scan.page, PUPIL, { id, n: 1, data: PAGE_JPEG_B64, w: 800, h: 1100 });
  const after = env.db.store.get('mathWorksheetScans/' + id).pages;
  assert.equal(after.length, 1);
  assert.notEqual(after[0].path, before);
  assert.equal(env.bucket().files.has(before), false, 'the old photo is deleted');
  await assert.rejects(call(env.scan.page, PUPIL, { id, n: 2, data: Buffer.from('not a jpeg at all'.repeat(200)).toString('base64') }), e => e.code === 'invalid-argument');
  await assert.rejects(call(env.scan.page, PUPIL, { id, n: 13, data: PAGE_JPEG_B64 }), e => e.code === 'invalid-argument');
  await call(env.scan.start, PUPIL, { id });
  await assert.rejects(call(env.scan.page, PUPIL, { id, n: 2, data: PAGE_JPEG_B64 }), e => e.code === 'failed-precondition');
  // Removing a page.
  await drive(env.scan, env.db, id);
  await call(env.scan.page, PUPIL, { id, n: 2, data: PAGE_JPEG_B64 });
  const rm = await call(env.scan.page, PUPIL, { id, n: 2, remove: true });
  assert.deepEqual(rm.saved, [1]);
});

test('a page added after marking is read on the next run; only unread pages are read', async () => {
  const env = setup();
  const id = await beginAndShoot(env, [1]);
  await call(env.scan.start, PUPIL, { id });
  await drive(env.scan, env.db, id);
  let job = env.db.store.get('mathWorksheetScans/' + id);
  assert.equal(job.results.qc.pages.length, 1);
  await call(env.scan.page, PUPIL, { id, n: 2, data: PAGE_JPEG_B64, w: 1200, h: 1700 });
  env.calls.length = 0;
  await call(env.scan.start, PUPIL, { id });
  assert.equal(env.db.store.get('users/pupil1/serverStats/progress').scanCount, 1, 'the same run is not charged twice');
  await drive(env.scan, env.db, id);
  assert.deepEqual(env.calls.filter(c => c.kind === 'read').map(c => c.n), [2]);
  job = env.db.store.get('mathWorksheetScans/' + id);
  assert.deepEqual(job.results.qc.pages, [1, 2]);
});

test('a page the reader cannot read is skipped; a dead AI stops the run with the reason', async () => {
  const script = sheetScript();
  script.pages[2] = { throw: 'malformed' };
  const env = setup({ script });
  const id = await beginAndShoot(env);
  await call(env.scan.start, PUPIL, { id });
  await drive(env.scan, env.db, id);
  let job = env.db.store.get('mathWorksheetScans/' + id);
  assert.equal(job.state, 'done', 'one unreadable page does not stop the run');
  assert.deepEqual(job.failedPages, [2]);
  assert.equal(job.pages.find(p => p.n === 2).failed, true);

  const down = sheetScript(); down.down = true;
  const env2 = setup({ script: down });
  const id2 = await beginAndShoot(env2);
  await call(env2.scan.start, PUPIL, { id: id2 });
  await drive(env2.scan, env2.db, id2);
  job = env2.db.store.get('mathWorksheetScans/' + id2);
  assert.equal(job.state, 'failed');
  assert.equal(job.error, 'ai-unavailable');
  const g = await call(env2.scan.get, PUPIL, { id: id2 });
  assert.match(g.job.error, /no AI engine could answer/);
  // ↻ Try again picks up where it stopped (no new charge).
  down.down = false;
  await call(env2.scan.start, PUPIL, { id: id2 });
  await drive(env2.scan, env2.db, id2);
  assert.equal(env2.db.store.get('mathWorksheetScans/' + id2).state, 'done');
  assert.equal(env2.db.store.get('users/pupil1/serverStats/progress').scanCount, 1);
});

test('nothing on the photos is this worksheet: the run says so', async () => {
  const script = sheetScript();
  script.pages = { 1: { questions: [], otherWorksheet: true } };
  const env = setup({ script });
  const id = await beginAndShoot(env, [1]);
  await call(env.scan.start, PUPIL, { id });
  await drive(env.scan, env.db, id);
  const job = env.db.store.get('mathWorksheetScans/' + id);
  assert.equal(job.state, 'failed');
  assert.equal(job.error, 'nothing-read');
});

test('a step is claimed once; a stale step is woken; nudge runs it from the page', async () => {
  const env = setup();
  const id = await beginAndShoot(env, [1]);
  await call(env.scan.start, PUPIL, { id });
  const job = env.db.store.get('mathWorksheetScans/' + id);
  // Two events for the same write: only one runs.
  const [a, b] = await Promise.all([env.scan.runStep(id, job.seq), env.scan.runStep(id, job.seq)]);
  assert.equal([a.ran, b.ran].filter(Boolean).length, 1);
  // The trigger never comes: after 45 s the page's nudge runs the step itself.
  const before = env.db.store.get('mathWorksheetScans/' + id);
  assert.equal(before.state, 'queued');
  const early = await call(env.scan.nudge, PUPIL, { id });
  assert.equal(early.job.step, before.step, 'not stale yet: nothing run');
  env.tick(60_000);
  // Looking (get) does NOT re-queue a queued step: it stays stale so the page
  // knows to nudge. Re-queueing on every look hid it and failed the run.
  for (let i = 0; i < 5; i++) {
    const look = await call(env.scan.get, PUPIL, { id, light: true });
    assert.equal(look.job.state, 'queued'); assert.equal(look.job.stale, true);
  }
  assert.equal(env.db.store.get('mathWorksheetScans/' + id).seq, before.seq, 'a look writes nothing');
  const n = await call(env.scan.nudge, PUPIL, { id });
  assert.notEqual(n.job.step, before.step);
  // A running step that died (crash, timeout) is set going again on the next look.
  const j = env.db.store.get('mathWorksheetScans/' + id);
  env.db.store.set('mathWorksheetScans/' + id, Object.assign({}, j, { state: 'running', atMs: env.now() }));
  env.tick(9 * 60_000);
  const g = await call(env.scan.get, PUPIL, { id, light: true });
  assert.equal(g.job.state, 'queued');
  assert.equal(env.db.store.get('mathWorksheetScans/' + id).seq, j.seq + 1);
});

test('the daily allowance: pupils get a few runs a day, staff many', async () => {
  const env = setup();
  for (let i = 0; i < core.SCAN_LIMITS.pupilScansPerDay; i++) {
    const id = await beginAndShoot(env, [1]);
    await call(env.scan.start, PUPIL, { id });
  }
  const id = await beginAndShoot(env, [1]);
  await assert.rejects(call(env.scan.start, PUPIL, { id }), e => e.code === 'resource-exhausted');
  const tid = await beginAndShoot(env, [1], TEACHER);
  const t = await call(env.scan.start, TEACHER, { id: tid });
  assert.equal(t.started, true);
});

test('the teacher changes a mark: totals follow, the pupil sees the note; a re-mark keeps it', async () => {
  const env = setup();
  const id = await beginAndShoot(env);
  await call(env.scan.start, PUPIL, { id });
  await drive(env.scan, env.db, id);
  await assert.rejects(call(env.scan.adjust, PUPIL, { id, qid: 'qc', answerMarks: 1, workingMarks: 2 }), e => e.code === 'permission-denied');
  const a = await call(env.scan.adjust, TEACHER, { id, qid: 'qc', answerMarks: 0, workingMarks: 2, note: 'Your method for (b) is right.' });
  assert.equal(a.result.marks, 2); assert.equal(a.result.adjusted, true);
  assert.equal(a.job.totals.marks, 5);
  const capped = await call(env.scan.adjust, TEACHER, { id, qid: 'qa', answerMarks: 5, workingMarks: 5 });
  assert.equal(capped.result.marks, 2, 'never more than the allocation');
  await call(env.scan.start, TEACHER, { id, remark: true });
  await drive(env.scan, env.db, id);
  const job = env.db.store.get('mathWorksheetScans/' + id);
  assert.equal(job.results.qc.adjusted, true, 'the teacher\'s change survives a re-mark');
  assert.equal(job.results.qc.marks, 2);
});

test('delete removes the run and its photos', async () => {
  const env = setup();
  const id = await beginAndShoot(env);
  await assert.rejects(call(env.scan.remove, PUPIL2, { id }), e => e.code === 'not-found');
  await call(env.scan.remove, PUPIL, { id });
  assert.equal(env.db.store.has('mathWorksheetScans/' + id), false);
  assert.equal(env.bucket().files.size, 0);
});

// ── the page's drawing ──────────────────────────────────────────────────
test('overlays: question frames, working and answer marks, drawn once per question', async () => {
  const env = setup();
  const id = await beginAndShoot(env);
  await call(env.scan.start, PUPIL, { id });
  await drive(env.scan, env.db, id);
  const job = (await call(env.scan.get, PUPIL, { id })).job;
  const results = page.resultsMap(job);
  const p1 = job.pages[0], p2 = job.pages[1];
  const s1 = page.overlayShapes(p1, results, p1.w, p1.h, { pages: job.pages });
  const roles = s1.map(s => s.role);
  assert.equal(roles.filter(r => r === 'question').length, 3);
  assert.ok(s1.some(s => s.role === 'score' && /Q1 · 2\/2/.test(s.text)));
  assert.ok(s1.some(s => s.role === 'working-label' && s.text === 'Working 1/1'));
  assert.ok(s1.some(s => s.kind === 'tick' && s.role === 'answer'));
  // Q3 runs onto photo 2: its working and answer marks are drawn on photo 2 only.
  assert.ok(s1.some(s => s.role === 'score' && /Q3 · 1\.5\/3/.test(s.text)));
  assert.equal(s1.filter(s => s.role === 'working-label' && /1\.5\/2/.test(s.text)).length, 0);
  const s2 = page.overlayShapes(p2, results, p2.w, p2.h, { pages: job.pages });
  assert.ok(s2.some(s => s.role === 'score' && s.text === 'Q3 (cont.)'));
  assert.ok(s2.some(s => s.role === 'working-label' && s.text === 'Working 1.5/2'));
  assert.ok(s2.some(s => s.kind === 'cross' && s.role === 'answer'));
  // Everything inside the photo.
  for (const s of s1.concat(s2)) {
    if (s.x != null) { assert.ok(s.x >= -1 && s.x + (s.w || 0) <= p1.w + 1, s.role + ' x'); assert.ok(s.y >= -1 && s.y <= p1.h + 1, s.role + ' y'); }
  }
  const svg = page.overlaySvg(s2, p2.w, p2.h);
  assert.match(svg, /^<svg class="wscan-ov" viewBox="0 0 1200 1700"/);
  assert.match(svg, /Working 1\.5\/2/);
  // The canvas draws the same shapes without throwing.
  const ops = [];
  const ctx = new Proxy({}, { get: (_, k) => k === 'setLineDash' || typeof k === 'symbol' ? (() => {}) : (...a) => ops.push(k), set: () => true });
  page.drawShapes(ctx, s2);
  assert.ok(ops.includes('stroke') && ops.includes('fillText'));
});

test('report: rows in printed order, answer key, CSV and the printable document', async () => {
  const env = setup();
  const id = await beginAndShoot(env);
  await call(env.scan.start, PUPIL, { id });
  await drive(env.scan, env.db, id);
  const job = (await call(env.scan.get, PUPIL, { id })).job;
  const model = page.reportModel(job);
  assert.deepEqual(model.rows.map(r => r.no), [1, 2, 3, 4]);
  assert.equal(model.rows[1].key, 'Option 2 — 24');
  assert.deepEqual(page.focusList(model).map(x => x.no), [3]);
  const table = page.marksTableHtml(model);
  assert.match(table, /Q3/); assert.match(table, /1\.5\/2/); assert.match(table, /Not on your photos/);
  assert.match(page.summaryHtml(model), /4\.5 \/ 8/);
  const detail = page.questionDetailHtml(model.rows[2]);
  assert.match(detail, /3 − 2 1\/4 is 3\/4, not 1\/4/);
  assert.match(detail, /\(b\) 1\/4 m/);
  assert.match(page.answerKeyHtml(model), /\(a\) 2 1\/4 m \(b\) 3\/4 m/);
  const csv = page.marksCsv(model);
  assert.equal(csv.split('\r\n').length, 6);
  assert.match(csv, /"Total"/);
  const doc = page.printDocHtml(model, { pagesHtml: job.pages.map(p => page.pageFigureHtml(p, page.resultsMap(job), { pages: job.pages })) });
  assert.match(doc, /<!DOCTYPE html>/); assert.match(doc, /Photo 2, marked/); assert.match(doc, /<svg class="wscan-ov"/);
  // Escaping: a title with markup is text.
  assert.doesNotMatch(page.listHtml([{ id: 'ws_x', title: '<img src=x onerror=alert(1)>', state: 'done', pages: 1, questions: 1, totals: { marks: 1, outOf: 1, percent: 100 } }]), /<img src=x/);
});

test('sheet QR, printed numbers, photo size', () => {
  assert.deepEqual(page.sheetFromQr('https://polymathlc.github.io/math/?ws=abc123&owner=teacherUid'), { wsId: 'abc123', wsOwner: 'teacherUid' });
  assert.equal(page.sheetFromQr('https://polymathlc.github.io/math/?q=abc'), null);
  assert.equal(page.sheetFromQr('not a url at all ?ws=a/b'), null);
  assert.deepEqual(page.printedItems([{ id: 'a' }, { id: 'b' }], 21), [{ qid: 'a', no: 21 }, { qid: 'b', no: 22 }]);
  assert.deepEqual(page.fitSize(4000, 3000, 2000), { w: 2000, h: 1500, scale: 0.5 });
  assert.deepEqual(page.fitSize(800, 600, 2000), { w: 800, h: 600, scale: 1 });
});

test('the page is wired in: nav item, page, imports, version, and no direct Firestore read of the scans', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /data-page="wscan"/);
  assert.match(html, /id="page-wscan"/);
  assert.match(html, /from "\.\/worksheet-scan\.js\?v=1"/);
  assert.match(html, /worksheet-scan\.css\?v=1/);
  assert.match(html, /const APP_VERSION = "v1\.1(?:3[3-9]|[4-9]\d)\.\d/);
  assert.doesNotMatch(html, /collection\(db, "mathWorksheetScans"/, 'the page goes through the callables only');
  for (const name of ['worksheetScanBegin', 'worksheetScanPage', 'worksheetScanStart', 'worksheetScanGet', 'worksheetScanList', 'worksheetScanAdjust', 'worksheetScanDelete', 'worksheetScanNudge'])
    assert.ok(html.includes(`"${name}"`), name + ' is called by the page');
  const fn = fs.readFileSync(new URL('../functions/index.js', import.meta.url), 'utf8');
  for (const name of ['worksheetScanBegin', 'worksheetScanPage', 'worksheetScanStart', 'worksheetScanGet', 'worksheetScanList', 'worksheetScanAdjust', 'worksheetScanDelete', 'worksheetScanNudge', 'worksheetScanWorker'])
    assert.match(fn, new RegExp('export const ' + name + ' = '), name + ' is exported');
  // page-fix.js is the /test straightener, unchanged.
  const fix = fs.readFileSync(new URL('../page-fix.js', import.meta.url), 'utf8');
  assert.match(fix, /PolymathPageFix/);
});
