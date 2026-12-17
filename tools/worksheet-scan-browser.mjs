// 📸 Mark a worksheet from photos — in a REAL browser on the REAL page (v1.130.0).
//
// index.html is loaded whole and its own module runs. Firebase's browser SDK
// is replaced by small in-memory stand-ins, and every `worksheetScan*`
// callable is answered by the REAL server code (functions/worksheet-scan.js)
// running here in node with an in-memory Firestore and Storage and a
// scripted AI — so the page, the upload, the cloud steps and the report are
// the production code end to end. The "photos" are worksheets drawn in a
// second browser page, held at an angle on a dark table, so the /test
// straightener (page-fix.js) really has something to flatten.
//
//   PLAYWRIGHT_MODULE=<path to playwright/index.mjs> node tools/worksheet-scan-browser.mjs
//   WSCAN_SHOTS=<dir> …   (screenshots: computer and phone)
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { fakeDb, fakeBucket, scriptedAi, makeScan, seedBank, sheetScript, HttpsError } from './worksheet-scan-fakes.mjs';

const moduleName = process.env.PLAYWRIGHT_MODULE || 'playwright';
const { chromium } = await import(/^[A-Za-z]:[\\/]|^\//.test(moduleName) ? pathToFileURL(moduleName).href : moduleName);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'http://polymath.test';
const SHOTS = process.env.WSCAN_SHOTS || process.argv[2] || '';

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
    export function serverTimestamp() { return new Date().toISOString(); }
    export function arrayUnion(...a) { return a; }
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
    export async function updateDoc(ref, data) { return setDoc(ref, data, { merge: true }); }
    export async function deleteDoc(ref) { fx.calls.push({ op: 'delete', path: ref.path }); fx.db.delete(ref.path); }
    export function onSnapshot(_q, cb) { try { cb({ forEach() {}, docs: [], docChanges: () => [], exists: () => false, data: () => undefined }); } catch (e) {} return () => {}; }
    export function writeBatch() { const ops = []; return { set: (r, d, o) => ops.push(() => setDoc(r, d, o)), update: (r, d) => ops.push(() => setDoc(r, d, { merge: true })), delete: r => ops.push(() => deleteDoc(r)), commit: async () => { for (const op of ops) await op(); } }; }
    export async function runTransaction(_db, fn) { return fn({ get: getDoc, set: (r, d, o) => setDoc(r, d, o), update: (r, d) => setDoc(r, d, { merge: true }) }); }`,
  'firebase-functions.js': `${FX}
    const fx = window.__fx;
    export function getFunctions() { return {}; }
    export function httpsCallable(_f, name) {
      return async (payload) => {
        fx.calls.push({ op: 'call', name });
        if (/^worksheetScan/.test(name)) {
          const u = fx.user || {};
          const claims = await (u.getIdTokenResult ? u.getIdTokenResult() : { claims: {} });
          const r = await window.__wscanServer(name, payload || {}, { uid: u.uid, token: Object.assign({ email: u.email, name: u.displayName }, claims.claims || {}) });
          if (r && r.error) { const e = new Error(r.error.message); e.code = 'functions/' + r.error.code; throw e; }
          return { data: r.data };
        }
        const e = new Error(name + ' is not deployed in this test'); e.code = 'functions/not-found'; throw e;
      };
    }`,
  'firebase-ai.js': `export function getAI() { return {}; }
    export function getGenerativeModel() { return { generateContent: async () => { throw new Error('no AI in this test'); }, startChat() { return { sendMessage: async () => { throw new Error('no chat'); } }; } }; }
    export class GoogleAIBackend {} export const ResponseModality = { TEXT: 'TEXT', IMAGE: 'IMAGE' };`,
  'firebase-storage.js': `export function getStorage() { return {}; } export function ref() { return {}; }
    export async function uploadString() { return {}; } export async function uploadBytes() { return {}; } export async function getDownloadURL() { return 'https://example.invalid/x.png'; }`
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

// ── the server, here in node ──────────────────────────────────────────
// `trigger`: after every write that leaves the job queued, run its step (as
// worksheetScanWorker does). Off, the page's nudge has to carry the run, and
// the clock jumps 50 s per look so a step reads as stale.
function makeServer({ trigger = true } = {}) {
  const db = fakeDb(seedBank());
  const bucket = fakeBucket();
  const calls = [], attempts = [];
  let offset = 0;
  const now = () => Date.now() + offset;
  const scan = makeScan({ db, bucket, ai: scriptedAi(sheetScript(), calls), now, attempts });
  let driving = false;
  async function driveSoon() {
    if (!trigger || driving) return;
    driving = true;
    try {
      for (let i = 0; i < 30; i++) {
        await new Promise(r => setTimeout(r, 350));
        const queued = [...db.store.entries()].filter(([p, v]) => p.startsWith('mathWorksheetScans/') && v.state === 'queued');
        if (!queued.length) break;
        for (const [, job] of queued) await scan.onWrite(job);
      }
    } finally { driving = false; }
  }
  const map = { worksheetScanBegin: 'begin', worksheetScanPage: 'page', worksheetScanStart: 'start', worksheetScanGet: 'get', worksheetScanList: 'list',
    worksheetScanAdjust: 'adjust', worksheetScanDelete: 'remove', worksheetScanNudge: 'nudge' };
  async function handle(name, data, auth) {
    const fn = scan[map[name]];
    if (!fn) return { error: { code: 'not-found', message: name } };
    if (!trigger && (name === 'worksheetScanGet' || name === 'worksheetScanNudge')) offset += 50_000;
    try {
      const out = await fn({ auth, data });
      if (name === 'worksheetScanStart') driveSoon();
      return { data: out };
    } catch (e) {
      if (e instanceof HttpsError) return { error: { code: e.code, message: e.message } };
      console.log('       server threw', name, e && e.stack);
      return { error: { code: 'internal', message: String(e && e.message || e) } };
    }
  }
  return { db, bucket, calls, attempts, scan, handle, driveSoon, setTrigger: v => { trigger = v; } };
}

// ── photos of a worksheet, drawn in the browser ───────────────────────
const SHEET_HTML = (title, qs, tilt) => `<!DOCTYPE html><html><body style="margin:0;background:#3b2f25;width:900px;height:1250px;display:grid;place-items:center;overflow:hidden">
  <div style="width:720px;height:1018px;background:#fbfaf7;transform:rotate(${tilt}deg);box-shadow:0 10px 40px rgba(0,0,0,.5);padding:46px 50px;box-sizing:border-box;font-family:Georgia,serif;color:#111">
    <h2 style="margin:0 0 6px;font-size:24px">${title}</h2><div style="font-size:13px;color:#555;margin-bottom:22px">Name: <span style="font-family:'Comic Sans MS',cursive;color:#1d4ed8">Ali Tan</span></div>
    ${qs.map(q => `<div style="margin-bottom:34px;font-size:16px;line-height:1.5"><b>${q.no}.</b> ${q.text}
      <div style="font-family:'Comic Sans MS',cursive;color:#1d4ed8;font-size:19px;margin:12px 0 0 24px;min-height:70px">${q.work || ''}</div>
      <div style="text-align:right;font-size:15px">Ans: <span style="display:inline-block;min-width:150px;border-bottom:1px solid #333;font-family:'Comic Sans MS',cursive;color:#1d4ed8;font-size:19px">${q.ans || ''}</span></div></div>`).join('')}
  </div></body></html>`;
async function drawPhotos(browser) {
  const p = await browser.newPage({ viewport: { width: 900, height: 1250 } });
  await p.setContent(SHEET_HTML('Term 1 review', [
    { no: 1, text: 'Ali has 36 sweets. He shares them equally among 4 friends. How many sweets does each friend get?', work: '36 ÷ 4 = 9', ans: '9' },
    { no: 2, text: 'What is 6 × 4? &nbsp; (1) 20 &nbsp; (2) 24 &nbsp; (3) 28 &nbsp; (4) 30', ans: '( 2 )' },
    { no: 3, text: 'Mei had 3 m of ribbon. She used 3/4 of it. (a) How much did she use? (b) How much was left?', work: '3 × 3/4 = 2 1/4' }
  ], -6));
  const one = await p.screenshot({ type: 'jpeg', quality: 88 });
  await p.setContent(SHEET_HTML('Term 1 review (page 2)', [{ no: '3 (cont.)', text: '', work: '3 − 2 1/4 = 1/4', ans: '(a) 2 1/4 m (b) 1/4 m' }], 3));
  const two = await p.screenshot({ type: 'jpeg', quality: 88 });
  await p.close();
  return { one, two };
}

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const PHOTOS = await drawPhotos(browser);
let failed = 0;
async function scenario(name, fn, { viewport, server = makeServer() } = {}) {
  const phone = !!(viewport && viewport.width < 600);
  const context = await browser.newContext({ viewport: viewport || { width: 1400, height: 950 }, hasTouch: phone, isMobile: phone });
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => d.accept());
  await route(context, server);
  await page.exposeFunction('__wscanServer', (name, data, auth) => server.handle(name, data, auth));
  try {
    await fn(page, server, errors, context);
    console.log('  ok  ' + name);
  } catch (e) {
    failed++;
    console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 8).join('\n       '));
    if (errors.length) console.log('       page errors: ' + errors.slice(0, 5).join(' | '));
  } finally { await context.close(); }
}
async function route(context, server) {
  await context.route('**/*', r => {
    const url = new URL(r.request().url());
    const stub = url.hostname === 'www.gstatic.com' && Object.keys(stubs).find(k => url.pathname.endsWith('/' + k));
    if (stub) return r.fulfill({ status: 200, contentType: 'text/javascript', body: stubs[stub] });
    if (url.hostname === 'firebasestorage.googleapis.com') {
      const p = decodeURIComponent(url.pathname.split('/o/')[1] || '');
      const f = server.bucket().files.get(p);
      return f ? r.fulfill({ status: 200, contentType: 'image/jpeg', headers: { 'Access-Control-Allow-Origin': '*' }, body: f.buf }) : r.fulfill({ status: 404, body: '' });
    }
    if (url.origin !== ORIGIN) return r.abort();
    const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.join(repo, rel);
    if (!file.startsWith(repo) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
}
const shot = async (page, name) => {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true });
};
const PUPIL = { uid: 'pupil1', email: 'ali@example.com', displayName: 'Ali Tan' };
const TEACHER = { uid: 'teacher', email: 'chungzhikai@gmail.com', displayName: 'Mr Chung', admin: true };
async function boot(page, server, who = PUPIL) {
  const seed = Object.fromEntries([...server.db.store.entries()].filter(([p]) => !p.startsWith('mathWorksheetScans/')));
  await page.addInitScript(([s, u]) => {
    try { sessionStorage.getItem('x'); } catch (_) { return; }
    window.__fx = { db: new Map(Object.entries(s)), calls: [], claims: {}, user: null, authCb: null };
    window.__fx.user = Object.assign({}, u, { providerData: [{ providerId: 'google.com' }], isAnonymous: false, emailVerified: true,
      getIdTokenResult: async () => ({ claims: u.admin ? { admin: true } : {} }), getIdToken: async () => 'token' });
  }, [seed, who]);
  await page.goto(ORIGIN + '/index.html');
  await page.waitForFunction(() => document.getElementById('appShell')?.classList.contains('show'), null, { timeout: 25000 });
  await page.waitForTimeout(500);
}
async function openWscan(page) {
  await page.evaluate(() => document.querySelector('.nav-item[data-page="wscan"]').click());
  await page.waitForSelector('#wscanBody .wscan-hero');
}
async function addPhotos(page, files) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.evaluate(() => document.querySelector('[data-wscan-act="files"]').click())]);
  await chooser.setFiles(files);
}
async function photograph(page) {
  await addPhotos(page, [{ name: 'page1.jpg', mimeType: 'image/jpeg', buffer: PHOTOS.one }]);
  await page.waitForFunction(() => document.querySelectorAll('.wscan-shot .wscan-shot-state.ok').length === 1, null, { timeout: 30000 });
  await addPhotos(page, [{ name: 'page2.jpg', mimeType: 'image/jpeg', buffer: PHOTOS.two }]);
  await page.waitForFunction(() => document.querySelectorAll('.wscan-shot .wscan-shot-state.ok').length === 2, null, { timeout: 30000 });
}
const scanDocs = server => [...server.db.store.entries()].filter(([p]) => p.startsWith('mathWorksheetScans/')).map(([, v]) => v);

console.log('📸 worksheet scan browser tests');

await scenario('a pupil photographs two pages from My Worksheets, presses ✨ Mark it and gets the marked report', async (page, server, errors) => {
  await boot(page, server);
  assert.ok(await page.isVisible('.nav-item[data-page="wscan"]'), 'the nav item shows for a pupil');
  await page.evaluate(() => document.querySelector('.nav-item[data-page="myworksheets"]').click());
  await page.waitForSelector('[data-ws-scan]');
  await page.click('[data-ws-scan]');
  await page.waitForSelector('.wscan-add');
  assert.match(await page.locator('.wscan-sheet-line').innerText(), /Term 1 review/);
  assert.match(await page.locator('.wscan-sheet-line').innerText(), /Questions 1–4/);
  assert.ok(await page.isDisabled('[data-wscan-act="mark"]'), 'nothing to mark before a photo');
  await shot(page, '1-shoot-empty');
  await photograph(page);
  // Each page saved, straightened (the photo was held at an angle on a table).
  const job = scanDocs(server)[0];
  assert.deepEqual(job.pages.map(p => p.n), [1, 2]);
  assert.ok(job.pages[0].fixed, 'page 1 was straightened before it was saved: ' + JSON.stringify(job.pages[0].fixed));
  assert.ok(job.pages.every(p => p.w > 0 && p.h > 0 && Math.max(p.w, p.h) <= 2000));
  await shot(page, '2-shoot-saved');
  await page.click('[data-wscan-act="mark"]');
  await page.waitForSelector('.wscan-progress');
  await page.waitForSelector('.wscan-score', { timeout: 30000 });
  const head = await page.locator('.wscan-score').innerText();
  assert.match(head, /4\.5 \/ 8/);
  assert.match(head, /56%/);
  assert.match(head, /Working\s*2\.5\/4/);
  const rows = await page.locator('.wscan-table tbody tr').allInnerTexts();
  assert.equal(rows.length, 4);
  assert.match(rows[1], /Option 2 \(24\)[\s\S]*Option 2 — 24[\s\S]*Full marks/);
  assert.match(rows[3], /Not on your photos/);
  // The photos carry the marks.
  assert.equal(await page.locator('.wscan-page').count(), 2);
  const svg1 = await page.locator('.wscan-page[data-wscan-page="1"] svg.wscan-ov').innerHTML();
  assert.match(svg1, /Q1 · 2\/2/); assert.match(svg1, /Working 1\/1/); assert.match(svg1, /Answer 1\/1/);
  const svg2 = await page.locator('.wscan-page[data-wscan-page="2"] svg.wscan-ov').innerHTML();
  assert.match(svg2, /Working 1\.5\/2/); assert.match(svg2, /Answer 0\/1/);
  assert.ok(await page.locator('.wscan-page[data-wscan-page="1"] img').evaluate(img => img.complete && img.naturalWidth > 0), 'the saved photo loads');
  // Details and the answer key.
  assert.match(await page.locator('#wscanq-qc').innerText(), /3 − 2 1\/4 is 3\/4, not 1\/4/);
  assert.match(await page.locator('#wscanq-qc').innerText(), /Explore|Ribbon model|🧩/);
  assert.match(await page.locator('.wscan-ak').innerText(), /\(a\) 2 1\/4 m \(b\) 3\/4 m/);
  await shot(page, '3-report');
  // 🙈 Hide marks, then 🖨️ Print (a popup document with the photos and their marks).
  await page.click('[data-wscan-toggle="1"]');
  assert.ok(await page.locator('.wscan-page[data-wscan-page="1"]').evaluate(el => el.classList.contains('no-overlay')));
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.click('[data-wscan-act="print"]')]);
  await popup.waitForLoadState();
  const doc = await popup.content();
  assert.match(doc, /Photo 2, marked/); assert.match(doc, /Answer key/); assert.match(doc, /<svg class="wscan-ov"/);
  // The learning record: one attempt per question found.
  assert.equal(server.attempts.length, 3);
  assert.deepEqual(errors, []);
});

await scenario('the browser is closed during marking: the cloud finishes, the report is waiting next time', async (page, server, errors, context) => {
  server.setTrigger(false);
  await boot(page, server);
  await page.evaluate(() => document.querySelector('.nav-item[data-page="myworksheets"]').click());
  await page.click('[data-ws-scan]');
  await page.waitForSelector('.wscan-add');
  await photograph(page);
  await page.click('[data-wscan-act="mark"]');
  await page.waitForSelector('.wscan-progress');
  assert.match(await page.locator('.wscan-progress').innerText(), /you can close this page/i);
  await page.close();
  // …and the trigger runs every step with nobody watching.
  server.setTrigger(true);
  await server.driveSoon();
  assert.equal(scanDocs(server)[0].state, 'done');
  const again = await context.newPage();
  again.on('pageerror', e => errors.push(e.message));
  await again.exposeFunction('__wscanServer', (name, data, auth) => server.handle(name, data, auth));
  await boot(again, server);
  await openWscan(again);
  await again.waitForSelector('.wscan-card');
  assert.match(await again.locator('.wscan-card').innerText(), /Marked[\s\S]*4\.5 \/ 8/);
  await again.click('.wscan-card');
  await again.waitForSelector('.wscan-score');
  assert.deepEqual(errors, []);
});

await scenario('no cloud trigger: the open page carries the run itself (nudge)', async (page, server, errors) => {
  await boot(page, server);
  server.setTrigger(false);
  await page.evaluate(() => document.querySelector('.nav-item[data-page="myworksheets"]').click());
  await page.click('[data-ws-scan]');
  await page.waitForSelector('.wscan-add');
  await photograph(page);
  await page.click('[data-wscan-act="mark"]');
  await page.waitForSelector('.wscan-score', { timeout: 60000 });
  assert.ok(server.attempts.length === 3);
  assert.deepEqual(errors, []);
});

await scenario('the teacher sees every pupil\'s run and changes a mark; the total follows', async (page, server, errors) => {
  // A pupil's run, already marked.
  const b = await server.handle('worksheetScanBegin', { wsId: 'ws1', wsOwner: 'teacher' }, { uid: 'pupil1', token: { name: 'Ali Tan' } });
  const id = b.data.job.id;
  const { PAGE_JPEG_B64 } = await import('./worksheet-scan-fakes.mjs');
  await server.handle('worksheetScanPage', { id, n: 1, data: Buffer.from(PHOTOS.one).toString('base64'), w: 900, h: 1250 }, { uid: 'pupil1', token: {} });
  await server.handle('worksheetScanPage', { id, n: 2, data: Buffer.from(PHOTOS.two).toString('base64') || PAGE_JPEG_B64, w: 900, h: 1250 }, { uid: 'pupil1', token: {} });
  await server.handle('worksheetScanStart', { id }, { uid: 'pupil1', token: {} });
  await server.driveSoon();
  await boot(page, server, TEACHER);
  await openWscan(page);
  await page.click('[data-wscan-tab="all"]');
  await page.waitForSelector('.wscan-card');
  assert.match(await page.locator('.wscan-card').innerText(), /Ali Tan/);
  await page.click('.wscan-card');
  await page.waitForSelector('.wscan-score');
  assert.ok(await page.isVisible('[data-wscan-act="csv"]'), 'the teacher can download the marks');
  await page.click('#wscanq-qc [data-wscan-adjust="qc"]');
  await page.waitForSelector('[data-wscan-adjust-form="qc"]');
  await page.fill('[data-wscan-adjust-form="qc"] [data-wscan-in="working"]', '2');
  await page.fill('[data-wscan-adjust-form="qc"] [data-wscan-in="note"]', 'Your method for (b) is right.');
  await page.click('[data-wscan-save-adjust="qc"]');
  await page.waitForFunction(() => /5 \/ 8/.test(document.querySelector('.wscan-score').innerText));
  assert.match(await page.locator('#wscanq-qc').innerText(), /Your method for \(b\) is right/);
  await shot(page, '4-teacher-adjusted');
  assert.deepEqual(errors, []);
});

await scenario('on a phone: the camera route, the report fits the screen', async (page, server, errors) => {
  await boot(page, server);
  await openWscan(page);
  await page.click('[data-wscan-act="pick"]');
  await page.waitForSelector('[data-wscan-sheet="ws1"]');
  await page.click('[data-wscan-sheet="ws1"]');
  await page.waitForSelector('.wscan-add');
  // On a phone the big tile opens the camera (an image input with capture).
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('.wscan-add')]);
  assert.equal(await chooser.element().evaluate(el => el.getAttribute('capture')), 'environment');
  await chooser.setFiles([{ name: 'p1.jpg', mimeType: 'image/jpeg', buffer: PHOTOS.one }]);
  await page.waitForFunction(() => document.querySelectorAll('.wscan-shot .wscan-shot-state.ok').length === 1, null, { timeout: 30000 });
  await shot(page, '5-phone-shoot');
  await page.click('[data-wscan-act="mark"]');
  await page.waitForSelector('.wscan-score', { timeout: 30000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, 'no sideways scrolling on a phone (' + overflow + 'px)');
  await shot(page, '6-phone-report');
  assert.deepEqual(errors, []);
}, { viewport: { width: 390, height: 844 }, server: makeServer() });

await browser.close();
if (failed) { console.log(`\n${failed} scenario(s) failed`); process.exit(1); }
console.log('\nall worksheet scan browser scenarios passed');
