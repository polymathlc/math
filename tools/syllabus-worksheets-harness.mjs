// 🗺️ Syllabus Worksheets — the shared browser harness (v1.126.0).
//
// Loads the REAL index.html in headless Chromium with Firebase replaced by
// small in-memory stand-ins (the same shape the question checker's harness
// serves), signs the teacher in, and serves the repo from a fake origin.
// Nothing leaves the machine:
//   • www.gstatic.com Firebase modules → the stand-ins below;
//   • cdn.jsdelivr.net qrcode-generator → the real npm package when it is
//     installed (QRCODE_JS, or /tmp/swqr/node_modules/qrcode-generator), so a
//     printed QR really scans; otherwise a labelled placeholder square;
//   • everything else off this origin is aborted (logos fall back to their
//     built-in stand-ins, exactly as on a school network that blocks them).
//
// Used by tools/syllabus-worksheets-browser.mjs (the checks) and
// tools/syllabus-worksheets-preview.mjs (the PDFs shown to the owner).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

export const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// SW_SITE (e.g. https://polymathlc.github.io/math) serves the repo AT the real
// site's address, so a preview's QR codes point where pupils will scan them.
const SITE = String(process.env.SW_SITE || 'http://polymath.test').replace(/\/+$/, '');
export const ORIGIN = new URL(SITE).origin;
const SITE_BASE = new URL(SITE).pathname.replace(/\/+$/, '');

export async function loadChromium() {
  const moduleName = process.env.PLAYWRIGHT_MODULE || 'playwright';
  const pw = await import(/^[A-Za-z]:[\\/]|^\//.test(moduleName) ? pathToFileURL(moduleName).href : moduleName);
  return pw.chromium;
}
export function chromePath() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  return undefined;
}

// ---- the QR generator ---------------------------------------------------------------
function qrSource() {
  const tries = [process.env.QRCODE_JS, '/tmp/swqr/node_modules/qrcode-generator/qrcode.js'];
  try { tries.push(createRequire(import.meta.url).resolve('qrcode-generator')); } catch (_) {}
  for (const f of tries) if (f && fs.existsSync(f)) return fs.readFileSync(f, 'utf8');
  return null;
}
const QR_SRC = qrSource();
export const QR_IS_REAL = !!QR_SRC;
const QR_MODULE = QR_SRC
  ? `const module = { exports: {} }; const exports = module.exports;\n${QR_SRC}\nexport default module.exports;`
  : `export default function qrcode() {
      let text = '';
      return { addData(t) { text = String(t); }, make() {},
        createSvgTag() { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#eee" stroke="#333"/><text x="20" y="22" font-size="5" text-anchor="middle">QR</text></svg>'; } };
    }`;

// ---- the Firebase stand-ins -------------------------------------------------------------
const FX = `window.__fx = window.__fx || { db: new Map(), calls: [], claims: {}, user: null, authCb: null };`;
export const stubs = {
  'firebase-app.js': `${FX} export function initializeApp(cfg) { return { cfg }; }`,
  'firebase-app-check.js': `export function initializeAppCheck() { return {}; } export class ReCaptchaV3Provider { constructor() {} }`,
  'firebase-auth.js': `${FX}
    const fx = window.__fx;
    export function getAuth() { return { name: 'auth', get currentUser() { return fx.user; } }; }
    export function onAuthStateChanged(auth, cb) { fx.authCb = cb; setTimeout(() => cb(fx.user), 30); return () => {}; }
    export async function signOut() { fx.user = null; if (fx.authCb) await fx.authCb(null); }
    export async function signInWithEmailAndPassword() { throw new Error('not in this harness'); }
    export async function createUserWithEmailAndPassword() { throw new Error('not in this harness'); }
    export async function signInAnonymously() { throw new Error('anonymous sign-in is off'); }
    export async function signInWithPopup() { throw new Error('not in this harness'); }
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
    export function writeBatch() { const ops = []; return { set: (r, d, o) => ops.push(() => setDoc(r, d, o)), update: (r, d) => ops.push(() => setDoc(r, d, { merge: true })), delete: r => ops.push(() => deleteDoc(r)), commit: async () => { for (const f of ops) await f(); } }; }
    export async function runTransaction(_db, fn) { return fn({ get: getDoc, set: (r, d, o) => setDoc(r, d, o), update: (r, d) => setDoc(r, d, { merge: true }) }); }`,
  'firebase-functions.js': `${FX}
    const fx = window.__fx;
    export function getFunctions() { return {}; }
    export function httpsCallable(_f, name) {
      return async () => { fx.calls.push({ op: 'call', name }); const e = new Error(name + ' is not deployed in this harness'); e.code = 'functions/not-found'; throw e; };
    }`,
  'firebase-ai.js': `export function getAI() { return {}; }
    export function getGenerativeModel() { return { generateContent: async () => { throw new Error('no AI in this harness'); }, startChat() { return { sendMessage: async () => { throw new Error('no chat'); } }; } }; }
    export class GoogleAIBackend {} export const ResponseModality = { TEXT: 'TEXT', IMAGE: 'IMAGE' };`,
  'firebase-storage.js': `export function getStorage() { return {}; } export function ref() { return {}; }
    export async function uploadString() { return {}; } export async function uploadBytes() { return {}; } export async function getDownloadURL() { return 'https://example.invalid/x.png'; }`
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };

// Route every request of a page (and of any window it opens: use on the CONTEXT).
export async function routeAll(target, opts = {}) {
  const fixtures = opts.fixtures || {};   // { '/syllabus-topics/p5/x.js': 'source' } served when the file is missing
  await target.route('**/*', route => {
    const url = new URL(route.request().url());
    const stub = url.hostname === 'www.gstatic.com' && Object.keys(stubs).find(k => url.pathname.endsWith('/' + k));
    if (stub) return route.fulfill({ status: 200, contentType: 'text/javascript', body: stubs[stub] });
    if (url.hostname === 'cdn.jsdelivr.net' && /qrcode-generator/.test(url.pathname)) return route.fulfill({ status: 200, contentType: 'text/javascript', body: QR_MODULE });
    if (url.origin !== ORIGIN) return route.abort();
    if (SITE_BASE && !url.pathname.startsWith(SITE_BASE + '/')) return route.fulfill({ status: 404, body: '' });
    const own = SITE_BASE ? url.pathname.slice(SITE_BASE.length) : url.pathname;
    const rel = decodeURIComponent(own === '/' ? '/index.html' : own);
    const file = path.join(repo, rel);
    if (file.startsWith(repo) && fs.existsSync(file) && !fs.statSync(file).isDirectory())
      return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
    if (fixtures[rel]) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fixtures[rel] });
    return route.fulfill({ status: 404, body: '' });
  });
}

export const TEACHER = { uid: 'teacher', email: 'chungzhikai@gmail.com', displayName: 'Mr Chung' };
// Seed: { bank: [{ pub, key }], vetting: [doc] }
export function seedOf({ bank = [], vetting = [] } = {}) {
  const SEED = { 'config/mathAdmin': { uid: 'teacher', email: 'chungzhikai@gmail.com' } };
  for (const q of bank) {
    SEED['users/teacher/mathQuestions/' + q.pub.id] = q.pub;
    if (q.key) SEED['users/teacher/mathQuestionKeys/' + q.pub.id] = q.key;
  }
  for (const v of vetting) SEED['users/teacher/mathVetting/' + v.id] = v;
  return SEED;
}
export async function boot(page, seed, user = TEACHER) {
  await page.addInitScript(([u, s, ORIGIN_IN_PAGE]) => {
    try { sessionStorage.getItem('x'); } catch (_) { return; }   // a sandboxed frame: not the app
    if (location.origin !== ORIGIN_IN_PAGE) return;
    window.__fx = { db: new Map(Object.entries(s)), calls: [], claims: {}, user: null, authCb: null };
    if (u) window.__fx.user = Object.assign({}, u, {
      providerData: [{ providerId: 'google.com' }], isAnonymous: false, emailVerified: true,
      getIdTokenResult: async () => ({ claims: Object.assign(u.uid === 'teacher' ? { admin: true } : {}, window.__fx.claims) }),
      getIdToken: async () => 'token'
    });
  }, [user, seed, ORIGIN]);
  await page.goto(SITE + '/index.html');
  await page.waitForFunction(() => document.getElementById('appShell')?.classList.contains('show'), null, { timeout: 30000 });
  await page.waitForTimeout(400);
}
export async function openSylws(page) {
  await page.evaluate(() => document.querySelector('.nav-item[data-page="sylws"]').click());
  await page.waitForSelector('#swRoot .swp-tabs', { timeout: 20000 });
}
// Open a topic and wait for its panel (or its "can't be printed" note).
export async function openTopic(page, id) {
  await page.evaluate(i => window.swSelect(i), id);
  await page.waitForFunction(() => {
    const p = document.querySelector('#swPanel .swp-panel');
    return p && !p.querySelector('.swp-loading');
  }, null, { timeout: 20000 });
}
// Press a print/preview and return the document window it opened (a real popup page).
export async function capturePopup(page, action) {
  const [popup] = await Promise.all([page.context().waitForEvent('page', { timeout: 30000 }), action()]);
  await popup.waitForFunction(() => /ws-doc/.test(document.body.innerHTML), null, { timeout: 30000 });
  await popup.waitForTimeout(600);
  return popup;
}
