// 🚫 Speed is out of the syllabus — on the REAL page (v1.123.0).
//
// "Since speed is no longer in the syllabus, all speed questions shall be
// hidden for now and will not appear anywhere. Any more speed questions added
// will be hidden as well."
//
// Loads the WHOLE of index.html with Firebase stand-ins (the bank-picking
// harness's), seeds a bank and a vetting list holding speed questions caught
// by each of the three rules (an objective tag, a topic label, the wording
// alone) beside ordinary ones (including a RATE question, which stays), and
// checks:
//   • the Question Bank lists none of them, and says how many are hidden;
//   • 👁 View hidden lists every one with the reason, nothing was deleted;
//   • ↩ Show this one brings a false match back and stores syllabusShow;
//     🚫 Hide again takes it away again and removes the flag;
//   • 📋 Vetting hides a speed draft the same way;
//   • a speed question that arrives LATER (pushed in while the app runs) is
//     hidden on the next page change;
//   • the 📐 Syllabus map has no Speed left on it, and P5 reads "Rate";
//   • 🎓 PSLE Papers does not count a PSLE speed question;
//   • a pupil's session never shows a speed question.
//
//   PLAYWRIGHT_MODULE=<playwright/index.mjs> node tools/syllabus-hide-browser.mjs [shots dir]
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';

const moduleName = process.env.PLAYWRIGHT_MODULE || 'playwright';
const { chromium } = await import(/^[A-Za-z]:[\\/]|^\//.test(moduleName) ? pathToFileURL(moduleName).href : moduleName);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'http://polymath.test';
const SHOTS = process.argv[2] || process.env.SYLLABUS_HIDE_SHOTS || '';

// ---- The Firebase stand-ins ---------------------------------------------
// One shared in-memory database on window.__fx, so the test can seed it and
// read back what the page wrote.
const FX = `window.__fx = window.__fx || { db: new Map(), calls: [], claims: {}, user: null, authCb: null };`;
const stubs = {
  'firebase-app.js': `${FX} export function initializeApp(cfg) { return { cfg }; }`,
  'firebase-app-check.js': `export function initializeAppCheck() { return {}; } export class ReCaptchaV3Provider { constructor() {} }`,
  'firebase-auth.js': `${FX}
    const fx = window.__fx;
    export function getAuth() { return { name: 'auth', get currentUser() { return fx.user; } }; }
    export function onAuthStateChanged(auth, cb) { fx.authCb = cb; setTimeout(() => cb(fx.user), 30); return () => {}; }
    export async function signOut() { fx.user = null; if (fx.authCb) await fx.authCb(null); }
    export async function signInWithEmailAndPassword() { throw new Error('not in this test'); }
    export async function createUserWithEmailAndPassword() { throw new Error('not in this test'); }
    export async function signInAnonymously() { throw new Error('anonymous sign-in is off'); }
    export async function signInWithPopup() { throw new Error('not in this test'); }
    export async function updateProfile() {}
    export class GoogleAuthProvider { setCustomParameters() {} }
    export const browserPopupRedirectResolver = {};`,
  'firebase-firestore.js': `${FX}
    const fx = window.__fx, DEL = { __del: true };
    const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
    export function getFirestore() { return { name: 'db' }; }
    export function doc(_db, ...parts) { const p = parts.join('/'); return { path: p, id: parts[parts.length - 1], kind: 'doc' }; }
    export function collection(_db, ...parts) { return { path: parts.join('/'), kind: 'col' }; }
    export function where(field, op, value) { return { field, op, value }; }
    export function orderBy() { return null; } export function limit() { return null; }
    export function query(col, ...cs) { return { path: col.path, kind: 'col', where: cs.filter(c => c && c.field) }; }
    export function deleteField() { return DEL; }
    export function increment(n) { return { __inc: n }; }
    const snap = (path, data) => ({ id: path.split('/').pop(), exists: () => data !== undefined, data: () => clone(data), ref: { path } });
    export async function getDoc(ref) { return snap(ref.path, fx.db.get(ref.path)); }
    export async function getDocs(q) {
      const depth = q.path.split('/').length + 1, out = [];
      for (const [p, v] of fx.db) {
        if (!p.startsWith(q.path + '/') || p.split('/').length !== depth) continue;
        if ((q.where || []).every(w => w.op === '==' ? v[w.field] === w.value : w.op === 'in' ? (w.value || []).includes(v[w.field]) : true)) out.push(snap(p, v));
      }
      return { forEach: fn => out.forEach(fn), docs: out, size: out.length, empty: !out.length };
    }
    export async function setDoc(ref, data, opts) {
      fx.calls.push({ op: 'set', path: ref.path });
      const prev = (opts && opts.merge) ? (fx.db.get(ref.path) || {}) : {};
      const next = Object.assign({}, prev);
      for (const [k, v] of Object.entries(clone(data) || {})) { if (v && v.__del) delete next[k]; else next[k] = v; }
      fx.db.set(ref.path, next);
    }
    export async function addDoc(col, data) { const id = 'auto' + Math.random().toString(36).slice(2, 8); await setDoc({ path: col.path + '/' + id }, data); return { id }; }
    export async function deleteDoc(ref) { fx.calls.push({ op: 'delete', path: ref.path }); fx.db.delete(ref.path); }
    export function onSnapshot(_q, cb) { try { cb({ forEach() {}, docs: [], docChanges: () => [] }); } catch (e) {} return () => {}; }
    export async function runTransaction(_db, fn) { return fn({ get: getDoc, set: (r, d, o) => setDoc(r, d, o), update: (r, d) => setDoc(r, d, { merge: true }) }); }`,
  'firebase-functions.js': `${FX}
    const fx = window.__fx;
    export function getFunctions() { return {}; }
    export function httpsCallable(_f, name) {
      return async function (payload) {
        fx.calls.push({ op: 'call', name });
        if (name === 'askOpenAi') return window.__psleAi(payload || {});
        if (name === 'grantEmployeeRole') { fx.claims = { employee: true }; return { data: { granted: true, refreshed: true } }; }
        const e = new Error(name + ' is not deployed in this test'); e.code = 'functions/not-found'; throw e;
      };
    }`,
  'firebase-ai.js': `export function getAI() { return {}; }
    export function getGenerativeModel() { return { generateContent: async () => { throw new Error('no AI in this test'); }, startChat() { return { sendMessage: async () => { throw new Error('no AI'); } }; } }; }
    export class GoogleAIBackend {} export const ResponseModality = { TEXT: 'TEXT', IMAGE: 'IMAGE' };`,
  'firebase-storage.js': `export function getStorage() { return {}; } export function ref() { return {}; }
    export async function uploadString() { return {}; } export async function getDownloadURL() { return 'https://example.invalid/x.png'; }`
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
let failed = 0;
async function scenario(name, fn, viewport = { width: 1360, height: 900 }) {
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => d.accept());
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const stub = url.hostname === 'www.gstatic.com' && Object.keys(stubs).find(k => url.pathname.endsWith('/' + k));
    if (stub) return route.fulfill({ status: 200, contentType: 'text/javascript', body: stubs[stub] });
    if (url.origin !== ORIGIN) return route.abort();
    const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.join(repo, rel);
    if (!file.startsWith(repo) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  try {
    await fn(page, errors);
    const own = errors.filter(e => /syllab|sylh|Sweep|hidden/i.test(e));
    assert.deepEqual(own, [], 'no page errors from the out-of-syllabus code');
    console.log('  ok  ' + name);
  } catch (e) {
    failed++;
    console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 6).join('\n       '));
    if (errors.length) console.log('       page errors: ' + errors.slice(0, 5).join(' | '));
  } finally { await page.close(); }
}

// ---- The bank -------------------------------------------------------------
// Speed by each rule, a false match the teacher will bring back, and the
// ordinary questions that must never move.
const Q = (id, title, level, topic, text, extra = {}) => ({
  [`users/teacher/mathQuestions/${id}`]: Object.assign({ id, title, level, topics: [topic], blocks: [{ id: 'b' + id, type: 'text', content: text }], createdAt: '2026-11-0' + (1 + (id.length % 8)) + 'T00:00:00.000Z' }, extra),
  [`users/teacher/mathQuestionKeys/${id}`]: { expected: '1' }
});
const V = (id, title, level, topic, text) => ({
  [`users/teacher/mathVetting/${id}`]: { id, title, level, topics: [topic], blocks: [{ id: 'b' + id, type: 'text', content: text }], expected: '1', createdAt: '2026-12-10T00:00:00.000Z' }
});
const SPEED_TITLES = ['Car journey (objective)', 'Average speed (topic)', 'Cyclist on the road (wording only)', 'Train timetable'];
const SEED = Object.assign({ 'config/mathAdmin': { uid: 'teacher', email: 'chungzhikai@gmail.com' } },
  Q('sp1', 'Car journey (objective)', 'P6', 'Measurement', 'A car leaves Town A at 9 a.m. and reaches Town B at 11 a.m.', { los: ['P6.RS.1.2'] }),
  Q('sp2', 'Average speed (topic)', 'P6', 'Speed', 'Find the answer for the whole journey.'),
  Q('sp3', 'Cyclist on the road (wording only)', 'P6', 'Problem Solving', 'Ravi cycles at 12 km/h for 2 hours. How far does he cycle?'),
  Q('sp4', 'Train timetable', 'P6', 'Data Analysis', 'A train covers 320 km in 4 hours at a steady speed. How far does it go in 7 hours?',
    { psle: { year: 2019, paper: 'P2', n: 9, marks: 3 } }),
  Q('ok1', 'Sharing marbles', 'P5', 'Ratio', 'Ali and Ben share 30 marbles in the ratio 2 : 3.', { psle: { year: 2019, paper: 'P2', n: 8, marks: 3 } }),
  Q('ok2', 'Printing pages', 'P5', 'Rate', 'A printer prints 40 pages a minute. How many pages in 6 minutes?', { los: ['P5.RS.1.2'] }),
  Q('ok3', 'Fraction of a cake', 'P4', 'Fractions', 'Mum baked a cake and cut it into 8 equal pieces.'),
  V('vsp', 'Bus to the zoo', 'P6', 'Problem Solving', 'A bus travels at 60 km/h. How long does it take to travel 150 km?'),
  V('vok', 'Area of a rectangle', 'P4', 'Area', 'A rectangle is 12 cm by 5 cm. Find its area.')
);

async function boot(page, user = 'teacher', extraSeed = {}) {
  await page.addInitScript(([seed, who]) => {
    try { localStorage.setItem('mathBankView', 'list'); localStorage.setItem('mathBankSort', 'bank'); } catch (_) {}
    window.__fx = { db: new Map(Object.entries(seed)), calls: [], claims: {}, user: null, authCb: null };
    window.__fx.user = who === 'teacher'
      ? { uid: 'teacher', email: 'chungzhikai@gmail.com', displayName: 'Mr Chung', providerData: [], isAnonymous: false,
          getIdTokenResult: async () => ({ claims: {} }), getIdToken: async () => 'token' }
      : { uid: 'pupil1', email: 'pupil1@example.com', displayName: 'Pupil One', providerData: [], isAnonymous: false,
          getIdTokenResult: async () => ({ claims: {} }), getIdToken: async () => 'token' };
  }, [Object.assign({}, SEED, extraSeed), user]);
  await page.goto(ORIGIN + '/index.html');
  await page.waitForFunction(() => document.getElementById('appShell')?.classList.contains('show'), null, { timeout: 20000 });
  await page.waitForTimeout(500);
}
const nav = (page, where) => page.evaluate(p => document.querySelector(`.nav-item[data-page="${p}"]`).click(), where);
const shot = async (page, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: false }); } };
const text = async (page, sel) => ((await page.textContent(sel)) || '').replace(/\s+/g, ' ').trim();
const bankIds = page => page.$$eval('#bankList [data-bank-row]', els => els.map(e => e.dataset.bankRow));
const dbGet = (page, p) => page.evaluate(p => { const v = window.__fx.db.get(p); return v === undefined ? null : JSON.parse(JSON.stringify(v)); }, p);

console.log('Out-of-syllabus (Speed) browser tests');

await scenario('📚 the Question Bank lists no speed question, says how many are hidden, and deleted nothing', async page => {
  await boot(page);
  await nav(page, 'bank');
  await page.waitForSelector('#bankList [data-bank-row]');
  const ids = await bankIds(page);
  assert.deepEqual(ids.slice().sort(), ['ok1', 'ok2', 'ok3'], 'only the in-syllabus questions are listed (Rate stays)');
  assert.equal(await page.isVisible('#bankHiddenNote'), true, 'the note is shown');
  const note = await text(page, '#bankHiddenNote');
  assert.match(note, /4 speed questions hidden/);
  assert.match(note, /Nothing was deleted/);
  assert.match(await text(page, '#bankCount'), /^3 questions/);
  // nothing was deleted or rewritten in the database
  const writes = await page.evaluate(() => window.__fx.calls.filter(c => (c.op === 'delete' || c.op === 'set') && /mathQuestions\/sp|mathVetting\/vsp/.test(c.path)));
  assert.deepEqual(writes, [], 'no speed question was written or deleted');
  for (const id of ['sp1', 'sp2', 'sp3', 'sp4']) assert.ok(await dbGet(page, 'users/teacher/mathQuestions/' + id), id + ' is still stored');
  await shot(page, 'bank-note');
});

await scenario('👁 View hidden lists each one with its reason; ↩ Show this one / 🚫 Hide again round-trip', async page => {
  await boot(page);
  await nav(page, 'bank');
  await page.waitForSelector('#bankHiddenNote [data-sylh-open]');
  await page.click('#bankHiddenNote [data-sylh-open]');
  await page.waitForSelector('#syllabusHiddenOverlay.show .sylh-row');
  const body = await text(page, '#syllabusHiddenBody');
  SPEED_TITLES.forEach(t => assert.ok(body.includes(t), 'listed: ' + t));
  assert.match(body, /objective P6\.RS\.1\.2/);
  assert.match(body, /Topic “Speed”/);
  assert.match(body, /Wording: “.*12 km\/h/);
  assert.ok(!body.includes('Sharing marbles') && !body.includes('Printing pages'), 'in-syllabus questions are not listed');
  await shot(page, 'hidden-list');
  // search narrows
  await page.fill('#sylhSearch', 'cyclist');
  await page.waitForTimeout(60);
  assert.equal(await page.$$eval('#syllabusHiddenBody .sylh-row', r => r.length), 1);
  await page.fill('#sylhSearch', '');
  await page.waitForTimeout(60);
  // bring the "wording only" one back
  await page.click('[data-sylh-show="sp3"]');
  await page.waitForFunction(() => !document.querySelector('[data-sylh-show="sp3"]'));
  const stored = await dbGet(page, 'users/teacher/mathQuestions/sp3');
  assert.equal(stored.syllabusShow, true, 'the override is stored on the question');
  assert.ok(stored.blocks && stored.title, 'a MERGE — the rest of the question is untouched');
  await page.click('[data-close="syllabusHiddenOverlay"]');
  await page.waitForTimeout(100);
  assert.ok((await bankIds(page)).includes('sp3'), 'it is back in the bank list');
  assert.match(await text(page, '#bankHiddenNote'), /3 speed questions hidden/);
  // and hide it again from the "Shown on purpose" tab
  await page.click('#bankHiddenNote [data-sylh-open]');
  await page.click('[data-sylh-tab="shown"]');
  await page.waitForSelector('[data-sylh-rehide="sp3"]');
  await page.click('[data-sylh-rehide="sp3"]');
  await page.waitForFunction(() => !document.querySelector('[data-sylh-rehide="sp3"]'));
  const again = await dbGet(page, 'users/teacher/mathQuestions/sp3');
  assert.ok(!('syllabusShow' in again), 'the flag is removed');
  await page.click('[data-close="syllabusHiddenOverlay"]');
  await page.waitForTimeout(100);
  assert.ok(!(await bankIds(page)).includes('sp3'), 'hidden again');
  assert.match(await text(page, '#bankHiddenNote'), /4 speed questions hidden/);
});

await scenario('📋 Vetting hides a speed draft and keeps the rest', async page => {
  await boot(page);
  await nav(page, 'vetting');
  await page.waitForTimeout(300);
  const list = await text(page, '#vettingList');
  assert.ok(list.includes('Area of a rectangle'), 'an ordinary draft is listed');
  assert.ok(!list.includes('Bus to the zoo'), 'the speed draft is not');
  assert.match(await text(page, '#vetHiddenNote'), /1 speed question hidden/);
  assert.match(await text(page, '#vettingCount'), /^1 waiting/);
  assert.ok(await dbGet(page, 'users/teacher/mathVetting/vsp'), 'still stored');
});

await scenario('🆕 a speed question that arrives LATER is hidden too (and announced)', async page => {
  await boot(page);
  await nav(page, 'bank');
  await page.waitForSelector('#bankList [data-bank-row]');
  // Save a new question through the real editor, written about speed with no tag.
  await nav(page, 'create');
  await page.waitForTimeout(200);
  await page.fill('#qTitleInput', 'Brand new walking question');
  await page.fill('#qTopicInput', 'Measurement');
  await page.fill('#qExpectedInput', '3 km');
  const filled = await page.evaluate(() => {
    const ed = document.querySelector('#page-create [contenteditable="true"], #page-create textarea.block-text, #page-create .block-editor textarea');
    if (!ed) return false;
    if (ed.tagName === 'TEXTAREA') { ed.value = 'Mei walks at 5 km/h for 36 minutes. How far does she walk?'; ed.dispatchEvent(new Event('input', { bubbles: true })); }
    else { ed.innerHTML = 'Mei walks at 5 km/h for 36 minutes. How far does she walk?'; ed.dispatchEvent(new Event('input', { bubbles: true })); }
    return true;
  });
  assert.ok(filled, 'found the editor text box');
  await page.click('#saveQBtn');
  await page.waitForTimeout(700);
  const saved = await page.evaluate(() => [...window.__fx.db.entries()].filter(([p, v]) => p.startsWith('users/teacher/mathQuestions/') && v.title === 'Brand new walking question').length);
  assert.equal(saved, 1, 'it was saved — hidden, never refused');
  await nav(page, 'bank');
  await page.waitForTimeout(200);
  const listed = await page.$$eval('#bankList [data-bank-row]', els => els.map(e => e.textContent));
  assert.ok(!listed.some(t => /Brand new walking question/.test(t)), 'not in the bank list');
  assert.match(await text(page, '#bankHiddenNote'), /5 speed questions hidden/);
});

await scenario('📐 the Syllabus map has no Speed left on it, and P5 reads "Rate"', async page => {
  await boot(page);
  await nav(page, 'syllabus');
  await page.waitForTimeout(200);
  for (const lv of ['P5', 'P6']) {
    await page.evaluate(lv => { const b = [...document.querySelectorAll('#syllabusBody button, #syllabusBody [data-syl-level], #syllabusBody .syl-level')].find(x => x.textContent.trim() === lv || x.textContent.trim().startsWith(lv + ' ') || x.dataset.sylLevel === lv); if (b) b.click(); }, lv);
    await page.waitForTimeout(150);
    const body = await text(page, '#syllabusBody');
    assert.ok(!/\bspeed\b/i.test(body), lv + ': no "speed" on the map');
    if (lv === 'P5') assert.match(body, /\bRate\b/, 'P5 still teaches Rate');
  }
});

await scenario('🎓 PSLE Papers does not count a PSLE speed question', async page => {
  await boot(page);
  await nav(page, 'psle');
  await page.waitForTimeout(400);
  const body = await text(page, '#psleBody');
  assert.ok(!body.includes('Train timetable'), 'the speed question is not on the page');
  assert.ok(/\b1 question\b/.test(body) || !/\b2 questions\b/.test(body), 'the 2019 paper counts one question, not two: ' + body.slice(0, 300));
});

await scenario('🧒 a pupil session never shows a speed question', async page => {
  await boot(page, 'pupil');
  await page.waitForTimeout(400);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    // innerText: what is on screen (textContent would read the module's own source)
    seen.push(((await page.innerText('#appShell')) || '').replace(/\s+/g, ' '));
    await page.evaluate(() => document.querySelector('#nextQBtn, [data-practice-next], #practiceNextBtn')?.click());
    await page.waitForTimeout(150);
  }
  const all = seen.join(' ');
  SPEED_TITLES.concat(['Bus to the zoo', 'km/h']).forEach(t => assert.ok(!all.includes(t), 'never shown: ' + t));
  assert.equal(await page.isVisible('#bankHiddenNote'), false, 'the teacher note is never shown to a pupil');
});

await scenario('🏫 a Secondary 1 question is hidden from the teacher and the pupil, and still stored', async page => {
  const sec1 = Q('sec1a', 'Solving a linear equation', 'Sec 1', 'Algebra', 'Solve 3x + 4 = 19.');
  await boot(page, 'teacher', sec1);
  await nav(page, 'bank');
  await page.waitForSelector('#bankList [data-bank-row]');
  const ids = await bankIds(page);
  assert.ok(!ids.includes('sec1a'), 'not in the bank list');
  ['ok1', 'ok2', 'ok3'].forEach(id => assert.ok(ids.includes(id), id + ' is still listed'));
  assert.match(await text(page, '#bankHiddenNote'), /5 speed and secondary 1 questions hidden/);
  assert.ok(await dbGet(page, 'users/teacher/mathQuestions/sec1a'), 'still stored');
});

await scenario('🏫 a pupil is never shown a Secondary 1 question', async page => {
  await boot(page, 'pupil', Q('sec1a', 'Solving a linear equation', 'Sec 1', 'Algebra', 'Solve 3x + 4 = 19.'));
  await page.waitForTimeout(400);
  for (let i = 0; i < 4; i++) {
    const seen = (await page.innerText('#appShell')) || '';
    assert.ok(!/Solving a linear equation|3x \+ 4/.test(seen), 'never shown');
    await page.evaluate(() => document.querySelector('#nextQBtn, [data-practice-next], #practiceNextBtn')?.click());
    await page.waitForTimeout(150);
  }
});

await browser.close();
if (failed) { console.log(`\n${failed} scenario(s) failed`); process.exit(1); }
console.log('\nall out-of-syllabus scenarios passed');
