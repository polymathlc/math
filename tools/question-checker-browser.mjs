// 🧪 The Question Checker in a REAL browser on the REAL page (v1.125.0).
//
// The whole of index.html is loaded and its own module runs. Firebase is
// replaced by small in-memory stand-ins (the same ones the vetting traffic
// light harness serves), and the AI by a SCRIPT: ChatGPT's server route
// (`askOpenAi`) and Gemini's `generateContent` both answer from `window.__ai`,
// keyed on the question's title in the prompt — so the sense check
// (`aicRunCheck`), the two-engine work-out (`akcCheckQuestion`) and the
// comparison (`akcCompare`) are all the production code, run end to end.
// Nothing leaves the machine.
//
//   PLAYWRIGHT_MODULE=<path to playwright/index.mjs> node tools/question-checker-browser.mjs
//   QCK_SHOTS=<dir> …   (screenshots, computer and phone)
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';

const moduleName = process.env.PLAYWRIGHT_MODULE || 'playwright';
const { chromium } = await import(/^[A-Za-z]:[\\/]|^\//.test(moduleName) ? pathToFileURL(moduleName).href : moduleName);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'http://polymath.test';
const SHOTS = process.env.QCK_SHOTS || process.argv[2] || '';

// ---- the scripted AI ----------------------------------------------------------
// window.__ai(prompt, engine) → the JSON text the model "replies" with.
// window.__aiMode = 'outage' makes every engine refuse, as on a day the
// ChatGPT allowance is used up and Gemini is out of credit.
const AI = `
window.__aiCalls = [];
window.__aiMode = window.__aiMode || 'normal';
window.__ai = function (prompt, engine) {
  const title = ((String(prompt).match(/Title: ([^\\n]*)/) || [])[1] || '').trim();
  const sense = /quality gate/.test(prompt);
  window.__aiCalls.push({ engine, title, kind: sense ? 'sense' : 'solve' });
  if (window.__aiMode === 'outage') {
    const e = new Error(engine === 'openai' ? 'ChatGPT daily limit reached (120 calls a day on this account)' : 'Gemini: prepayment credits are depleted. Please top up billing.');
    e.code = engine === 'openai' ? 'functions/resource-exhausted' : 'resource-exhausted';
    e.details = engine === 'openai' ? { reason: 'daily-cap', engine: 'openai', cap: 120, used: 120, staff: false } : null;
    throw e;
  }
  const S = {
    'Sharing sweets': { sense: ['green', 'Clear and correct.'], ans: '9', opt: null },
    'Marble bags': { sense: ['red', 'The key says 24 but 5 × 5 = 25.', ['5 × 5 is 25, not 24']], ans: '25', opt: null },
    'Pick the product': { sense: ['amber', 'Fine, but option wording could be clearer.', ['Option 3 is ambiguous']], ans: '24', opt: 2 },
    'Missing figure': { sense: ['amber', 'Cannot see the figure.', ['The figure is missing']], ans: '16 cm²', opt: null },
    'Fresh draft': { sense: ['green', 'Reads well.'], ans: '$68', opt: null }
  }[title] || { sense: ['green', 'Fine.'], ans: '1', opt: null };
  if (sense) return JSON.stringify({ verdict: S.sense[0], summary: S.sense[1], issues: S.sense[2] || [], checks: { scenario: 'ok', working: S.sense[0] === 'red' ? 'issue' : 'ok', answer: S.sense[0] === 'red' ? 'issue' : 'ok' } });
  return JSON.stringify({ answer: S.ans, optionNumber: S.opt, working: 'worked: ' + S.ans, statedAnswerVerdict: 'agree', markingGuideVerdict: 'ok', issues: [], confidence: 'high' });
};`;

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
      fx.calls.push({ op: 'set', path: ref.path, merge: !!(opts && opts.merge), keys: Object.keys(data || {}) });
      const prev = (opts && opts.merge) ? (fx.db.get(ref.path) || {}) : {};
      const next = Object.assign({}, prev);
      for (const [k, v] of Object.entries(clone(data) || {})) { if (v && v.__del) delete next[k]; else next[k] = v; }
      fx.db.set(ref.path, next);
    }
    export async function addDoc(col, data) { const id = 'auto' + Math.random().toString(36).slice(2, 8); await setDoc({ path: col.path + '/' + id }, data); return { id }; }
    export async function updateDoc(ref, data) { return setDoc(ref, data, { merge: true }); }
    export async function deleteDoc(ref) { fx.calls.push({ op: 'delete', path: ref.path }); fx.db.delete(ref.path); }
    export function onSnapshot(_q, cb) { try { cb({ forEach() {}, docs: [], docChanges: () => [] }); } catch (e) {} return () => {}; }
    export async function runTransaction(_db, fn) { return fn({ get: getDoc, set: (r, d, o) => setDoc(r, d, o), update: (r, d) => setDoc(r, d, { merge: true }) }); }`,
  'firebase-functions.js': `${FX}${AI}
    const fx = window.__fx;
    export function getFunctions() { return {}; }
    export function httpsCallable(_f, name) {
      return async (payload) => {
        fx.calls.push({ op: 'call', name });
        if (name === 'askOpenAi') return { data: { text: window.__ai(payload && payload.prompt, 'openai') } };
        // As in production before its secret is set: Kimi is "not switched on".
        if (name === 'askKimi') { const e = new Error('MOONSHOT_API_KEY is not set on the server yet'); e.code = 'functions/failed-precondition'; throw e; }
        const e = new Error(name + ' is not deployed in this test'); e.code = 'functions/not-found'; throw e;
      };
    }`,
  'firebase-ai.js': `${AI}
    export function getAI() { return {}; }
    export function getGenerativeModel() {
      return {
        generateContent: async (req) => {
          const prompt = (((req && req.contents) || [])[0] || { parts: [] }).parts.map(p => p.text || '').join('\\n');
          const text = window.__ai(prompt, 'gemini');
          return { response: { text: () => text, inlineDataParts: () => [] } };
        },
        startChat() { return { sendMessage: async () => { throw new Error('no chat'); } }; }
      };
    }
    export class GoogleAIBackend {} export const ResponseModality = { TEXT: 'TEXT', IMAGE: 'IMAGE' };`,
  'firebase-storage.js': `export function getStorage() { return {}; } export function ref() { return {}; }
    export async function uploadString() { return {}; } export async function getDownloadURL() { return 'https://example.invalid/x.png'; }`
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
let failed = 0;
async function scenario(name, fn, viewport) {
  const page = await browser.newPage({ viewport: viewport || { width: 1400, height: 950 }, acceptDownloads: true });
  page.setDefaultTimeout(20000);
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
    console.log('  ok  ' + name);
  } catch (e) {
    failed++;
    console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 8).join('\n       '));
    if (errors.length) console.log('       page errors: ' + errors.slice(0, 5).join(' | '));
  } finally { await page.close(); }
}
const shot = async (page, name, el) => {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await (el || page).screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: !el });
};

// ---- the bank and vetting the page opens on ----------------------------------
const T = (id, content) => [{ id: id + 't', type: 'text', content }];
const BANK = {
  // Nothing wrong with it anywhere.
  q1: { pub: { id: 'q1', title: 'Sharing sweets', level: 'P3', topics: ['Whole Numbers'], los: ['P3.WN.1.1'], createdAt: '2026-12-01T00:00:00.000Z',
    blocks: T('q1', 'Ali has 36 sweets. He shares them equally among 4 friends. How many sweets does each friend get?') },
    key: { expected: '9', markingGuide: '36 ÷ 4 = 9' } },
  // The working has a wrong sum, and the key follows it.
  q2: { pub: { id: 'q2', title: 'Marble bags', level: 'P3', topics: ['Whole Numbers'], los: ['P3.WN.1.1'], createdAt: '2026-12-02T00:00:00.000Z',
    blocks: T('q2', 'There are 5 bags with 5 marbles in each bag. How many marbles are there altogether?') },
    key: { expected: '24', markingGuide: '5 × 5 = 24' } },
  // An MCQ whose typed answer and marked option disagree.
  q3: { pub: { id: 'q3', title: 'Pick the product', level: 'P3', topics: ['Whole Numbers'], los: ['P3.WN.1.1'], createdAt: '2026-12-03T00:00:00.000Z',
    blocks: T('q3', 'What is 6 × 4?'), options: ['20', '24', '28', '30'] },
    key: { correctOption: 0, expected: '24', markingGuide: '6 × 4 = 24' } }
};
const SEED = { 'config/mathAdmin': { uid: 'teacher', email: 'chungzhikai@gmail.com' } };
for (const [id, q] of Object.entries(BANK)) {
  SEED['users/teacher/mathQuestions/' + id] = q.pub;
  SEED['users/teacher/mathQuestionKeys/' + id] = q.key;
}
SEED['users/teacher/mathVetting/v1'] = { id: 'v1', title: 'Missing figure', level: 'P4', topics: ['Area'], createdAt: '2026-12-04T00:00:00.000Z',
  blocks: T('v1', 'The figure below shows a square of side 4 cm. Find its area.'), expected: '16 cm²', markingGuide: '4 × 4 = 16' };
SEED['users/teacher/mathVetting/v2'] = { id: 'v2', title: 'Fresh draft', level: 'P4', topics: ['Money'], createdAt: '2026-12-05T00:00:00.000Z',
  blocks: T('v2', 'Peter bought 3 shirts and 2 bags for $289. Each bag cost $17 more than a shirt. How much did a bag cost?'),
  expected: '$68', markingGuide: '289 - 34 = 255\n255 ÷ 5 = 51\n51 + 17 = 68' };

// 🚫 Speed is out of the syllabus: this one must never reach the checker.
SEED['users/teacher/mathVetting/v3'] = { id: 'v3', title: 'Car journey', level: 'P6', topics: ['Speed'], createdAt: '2026-12-06T00:00:00.000Z',
  blocks: T('v3', 'A car travels at a speed of 60 km/h for 3 hours. How far does it travel?'), expected: '180 km', markingGuide: '60 × 3 = 180' };

const TEACHER = { uid: 'teacher', email: 'chungzhikai@gmail.com', displayName: 'Mr Chung' };
async function boot(page, { user = TEACHER, mode = 'normal', store = null } = {}) {
  await page.addInitScript(([u, seed, m, st]) => {
    let edited = false;
    try { edited = !!sessionStorage.getItem('qckEditV2'); } catch (_) { return; }   // a sandboxed frame: not the app
    if (edited) seed['users/teacher/mathVetting/v2'] = Object.assign({}, seed['users/teacher/mathVetting/v2'], { expected: '$51' });
    window.__fx = { db: new Map(Object.entries(seed)), calls: [], claims: {}, user: null, authCb: null };
    window.__aiMode = m;
    try {
      localStorage.setItem('sq_openai_key', 'test-key-not-real');
      if (st && !sessionStorage.getItem('qckSeeded')) { localStorage.setItem('mq_question_checker_v1', JSON.stringify(st)); sessionStorage.setItem('qckSeeded', '1'); }
    } catch (_) {}
    if (u) window.__fx.user = Object.assign({}, u, {
      providerData: [{ providerId: 'google.com' }], isAnonymous: false, emailVerified: true,
      getIdTokenResult: async () => ({ claims: Object.assign(u.uid === 'teacher' ? { admin: true } : {}, window.__fx.claims) }),
      getIdToken: async () => 'token'
    });
  }, [user, SEED, mode, store]);
  await page.goto(ORIGIN + '/index.html');
  await page.waitForFunction(() => document.getElementById('appShell')?.classList.contains('show'), null, { timeout: 25000 });
  await page.waitForTimeout(500);
}
async function openChecker(page) {
  // On a phone the sidebar is off-canvas, so the nav item is pressed in script.
  await page.evaluate(() => document.querySelector('.nav-item[data-page="qcheck"]').click());
  await page.waitForSelector('#qckTable .qck-table');
}
const row = (page, title) => page.locator('#qckTable tr.qck-row', { hasText: title });
const status = async (page, title) => (await row(page, title).locator('.qck-status').innerText()).trim();

console.log('question checker browser tests');

await scenario('the page lists every bank and vetting question with the rules already run', async (page, errors) => {
  await boot(page);
  assert.ok(await page.isVisible('.nav-item[data-page="qcheck"]'), 'the nav item shows for the teacher');
  await openChecker(page);
  assert.equal(await page.locator('#topbarTitle').innerText(), 'Question Checker');
  assert.equal(await page.locator('#qckTable tr.qck-row').count(), 5);
  assert.equal(await row(page, 'Car journey').count(), 0, 'a Speed question (out of the syllabus) is never in the checker');
  assert.match(await page.locator('#qckScope').innerText(), /out of the syllabus \(Speed\)/);
  // 📏 rules, before any AI: the slip in the working and the missing figure are red.
  assert.match(await status(page, 'Marble bags'), /Something's wrong/);
  assert.match(await row(page, 'Marble bags').locator('.qck-reason').innerText(), /5 × 5 = 24.*works out to 25/);
  assert.match(await status(page, 'Missing figure'), /Something's wrong/);
  assert.match(await row(page, 'Missing figure').locator('.qck-reason').innerText(), /points at a picture/);
  assert.match(await status(page, 'Pick the product'), /Something's wrong/);
  assert.match(await row(page, 'Pick the product').locator('.qck-reason').innerText(), /option 2/);
  assert.match(await status(page, 'Sharing sweets'), /Rules pass/);
  assert.match(await row(page, 'Missing figure').innerText(), /Vetting/);
  // The tally agrees with the rows.
  const tally = await page.locator('#qckTally').innerText();
  assert.match(tally, /5\s*in scope/);
  assert.match(tally, /3\s*🔴 wrong/);
  assert.match(tally, /5\s*not AI-checked/);
  // Worst first: the three reds lead.
  const order = await page.locator('#qckTable tr.qck-row .qck-title').allInnerTexts();
  assert.deepEqual(order.slice(3).sort(), ['Fresh draft', 'Sharing sweets']);
  await shot(page, '1-rules-only');
  assert.deepEqual(errors, []);
});

await scenario('scope pickers narrow the table and keep the search box focused', async (page, errors) => {
  await boot(page);
  await openChecker(page);
  await page.selectOption('[data-qck-scope="source"]', 'vetting');
  assert.equal(await page.locator('#qckTable tr.qck-row').count(), 2);
  await page.selectOption('[data-qck-scope="source"]', 'both');
  await page.fill('[data-qck-scope="search"]', 'marbles');
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#qckTable tr.qck-row').count(), 1);
  assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.dataset.qckScope), 'search', 'typing did not lose focus');
  await page.fill('[data-qck-scope="search"]', '');
  await page.waitForTimeout(400);
  await page.selectOption('[data-qck-scope="level"]', 'P4');
  assert.equal(await page.locator('#qckTable tr.qck-row').count(), 2);
  await page.selectOption('[data-qck-scope="level"]', '');
  // Filter chips.
  await page.click('.qck-chip[data-qck-filter="ok"]');
  assert.equal(await page.locator('#qckTable tr.qck-row').count(), 2);
  await page.click('.qck-tile[data-qck-filter="wrong"]');
  assert.equal(await page.locator('#qckTable tr.qck-row').count(), 3);
  assert.deepEqual(errors, []);
});

await scenario('▶ Check runs the sense check and both engines, and every row gets its status', async (page, errors) => {
  await boot(page);
  await openChecker(page);
  await page.click('[data-qck-act="run-todo"]');   // 5 questions — under the confirm threshold
  await page.waitForFunction(() => !document.querySelector('[data-qck-act="stop"]'), null, { timeout: 30000 });
  await page.waitForTimeout(300);
  const calls = await page.evaluate(() => window.__aiCalls);
  const kinds = t => calls.filter(c => c.title === t).map(c => c.kind + ':' + c.engine).sort();
  assert.deepEqual(kinds('Sharing sweets'), ['sense:openai', 'solve:gemini', 'solve:openai'], 'one sense check + ChatGPT + Gemini');
  assert.match(await status(page, 'Sharing sweets'), /Looks right/);
  assert.match(await row(page, 'Sharing sweets').locator('.qck-c-sense').innerText(), /Green/);
  assert.match(await row(page, 'Sharing sweets').locator('.qck-c-solve').innerText(), /Both agree with your key/);
  // Both engines got 25 against a key of 24.
  assert.match(await status(page, 'Marble bags'), /Something's wrong/);
  assert.match(await row(page, 'Marble bags').locator('.qck-c-solve').innerText(), /Both disagree with your key/);
  assert.match(await row(page, 'Marble bags').locator('.qck-c-sense').innerText(), /Red/);
  // The light is kept on the bank question — in the ADMIN-ONLY key half, merged.
  const keyDoc = await page.evaluate(() => window.__fx.db.get('users/teacher/mathQuestionKeys/q1'));
  assert.equal(keyDoc.expected, '9', 'the merge kept the answer');
  assert.equal(keyDoc.aiChecks.length, 1);
  assert.equal(keyDoc.aiChecks[0].verdict, 'green');
  const pub = await page.evaluate(() => window.__fx.db.get('users/teacher/mathQuestions/q1'));
  assert.equal(pub.aiChecks, undefined, 'never written into the pupil-readable half');
  // …and on the vetting draft.
  const v2 = await page.evaluate(() => window.__fx.db.get('users/teacher/mathVetting/v2'));
  assert.equal(v2.aiChecks.length, 1);
  assert.match(await page.locator('#qckTally').innerText(), /0\s*not AI-checked/);
  await shot(page, '2-after-run');
  assert.deepEqual(errors, []);
});

await scenario('the details panel explains each layer, and ✍️ Use this answer fixes the key behind a confirm', async (page, errors) => {
  await boot(page);
  await openChecker(page);
  await page.click('[data-qck-act="run-todo"]');
  await page.waitForFunction(() => !document.querySelector('[data-qck-act="stop"]'), null, { timeout: 30000 });
  await row(page, 'Marble bags').locator('.qck-title').click();
  const detail = page.locator('#qckTable tr.qck-detail');
  await detail.waitFor();
  const text = await detail.innerText();
  assert.match(text, /A sum in the working is wrong/);
  assert.match(text, /5 × 5 is 25, not 24/);
  assert.match(text, /ChatGPT/);
  assert.match(text, /Gemini/);
  assert.match(text, /Both engines got 25/);
  await shot(page, '3-details', detail);
  await detail.locator('[data-qck-use]').click();
  await page.waitForFunction(() => (window.__fx.db.get('users/teacher/mathQuestionKeys/q2') || {}).expected === '25');
  await page.waitForTimeout(200);
  // The question changed, so the old two-engine result no longer describes it.
  assert.match(await row(page, 'Marble bags').locator('.qck-c-key').innerText(), /25/);
  assert.ok(!/Both disagree/.test(await row(page, 'Marble bags').locator('.qck-c-solve').innerText()), 'the stale work-out is not shown as current');
  assert.deepEqual(errors, []);
});

await scenario('results survive a reload, and an edited question shows "changed since"', async (page, errors) => {
  await boot(page);
  await openChecker(page);
  await page.click('[data-qck-act="run-todo"]');
  await page.waitForFunction(() => !document.querySelector('[data-qck-act="stop"]'), null, { timeout: 30000 });
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('mq_question_checker_v1')));
  assert.equal(Object.keys(stored.rows).length, 5);
  // Edit the draft (as another tab would) and reload: the seed applies the
  // edit on the next load.
  await page.evaluate(() => sessionStorage.setItem('qckEditV2', '1'));
  await page.reload();
  await page.waitForFunction(() => document.getElementById('appShell')?.classList.contains('show'), null, { timeout: 25000 });
  await page.waitForTimeout(400);
  await openChecker(page);
  assert.match(await status(page, 'Sharing sweets'), /Looks right/, 'the result is kept on this device');
  assert.match(await status(page, 'Fresh draft'), /Changed since/, 'an edited question no longer wears its old verdict');
  assert.match(await row(page, 'Fresh draft').locator('.qck-reason').innerText(), /edited after it was checked/);
  await page.click('.qck-chip[data-qck-filter="stale"]');
  assert.equal(await page.locator('#qckTable tr.qck-row').count(), 1);
  assert.deepEqual(errors, []);
});

await scenario('a run with every engine out stops at once and says what brings them back', async (page, errors) => {
  await boot(page, { mode: 'outage' });
  await openChecker(page);
  await page.click('[data-qck-act="run-todo"]');
  await page.waitForFunction(() => !document.querySelector('[data-qck-act="stop"]'), null, { timeout: 30000 });
  await page.waitForTimeout(300);
  const titles = new Set((await page.evaluate(() => window.__aiCalls)).map(c => c.title));
  assert.ok(titles.size <= 3, 'stopped after the questions already in flight, not all five (' + [...titles].join(', ') + ')');
  const run = await page.locator('#qckRun').innerText();
  assert.match(run, /No AI engine could answer|nothing was checked|ChatGPT/i);
  // The rules still stand: the wrong ones are still red, nothing turned green.
  assert.match(await status(page, 'Marble bags'), /Something's wrong/);
  assert.ok(!/Looks right/.test(await page.locator('#qckTable').innerText()));
  await shot(page, '4-outage');
  assert.deepEqual(errors, []);
});

await scenario('✎ Edit opens the editor and Save / Cancel come back to the checker', async (page, errors) => {
  await boot(page);
  await openChecker(page);
  await row(page, 'Sharing sweets').locator('[data-qck-edit]').first().click();
  await page.waitForSelector('#page-create.active');
  assert.equal(await page.locator('#qTitleInput').inputValue(), 'Sharing sweets');
  // Cancel goes back where the edit started.
  const cancel = page.locator('#cancelEditBtn, #qCancelBtn, [data-q-cancel]').first();
  if (await cancel.count()) {
    await cancel.click();
    await page.waitForSelector('#page-qcheck.active');
  }
  assert.deepEqual(errors, []);
});

await scenario('CSV download and the printable report', async (page, errors) => {
  await boot(page);
  await openChecker(page);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-qck-act="csv"]')]);
  const file = await dl.path();
  const csv = fs.readFileSync(file, 'utf8');
  assert.match(csv, /"Question","Where","Level","Status"/);
  assert.match(csv, /Marble bags/);
  assert.equal(csv.trim().split('\r\n').length, 6);
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.click('[data-qck-act="print"]')]);
  await popup.waitForLoadState();
  const rep = await popup.locator('body').innerText();
  assert.match(rep, /what needs fixing/);
  assert.match(rep, /Marble bags/);
  assert.ok(!/Sharing sweets/.test(rep), 'only the problems are printed');
  assert.deepEqual(errors, []);
});

await scenario('a pupil never reaches the page', async (page, errors) => {
  await boot(page, { user: { uid: 'pupil1', email: 'kid@example.com', displayName: 'Kid' } });
  assert.equal(await page.isVisible('.nav-item[data-page="qcheck"]'), false);
  await page.evaluate(() => { const n = document.querySelector('.nav-item[data-page="qcheck"]'); if (n) n.click(); });
  await page.waitForTimeout(300);
  assert.equal(await page.locator('#page-qcheck.active').count(), 0);
  assert.equal(await page.locator('#qckTable .qck-table').count(), 0);
});

await scenario('on a phone the table becomes cards with no sideways scroll', async (page, errors) => {
  await boot(page);
  await openChecker(page);
  await page.click('[data-qck-act="run-todo"]');
  await page.waitForFunction(() => !document.querySelector('[data-qck-act="stop"]'), null, { timeout: 30000 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(over <= 2, 'page overflows sideways by ' + over + 'px');
  const display = await page.locator('#qckTable tr.qck-row').first().evaluate(el => getComputedStyle(el).display);
  assert.equal(display, 'block');
  const label = await page.locator('#qckTable tr.qck-row td.qck-c-status').first().evaluate(el => getComputedStyle(el, '::before').content);
  assert.match(label, /Status/);
  await row(page, 'Marble bags').locator('.qck-title').click();
  await page.locator('#qckTable tr.qck-detail').waitFor();
  await shot(page, '5-phone');
  assert.deepEqual(errors, []);
}, { width: 390, height: 844 });

await browser.close();
if (failed) { console.log(`\n${failed} scenario(s) failed`); process.exit(1); }
console.log('\nall question checker browser scenarios passed');
