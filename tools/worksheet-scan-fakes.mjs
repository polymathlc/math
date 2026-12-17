// 📸 In-memory stand-ins for the worksheet scan's server half: Firestore (the
// admin SDK's shape, as far as functions/worksheet-scan.js uses it), Storage,
// a scripted AI and the helpers index.js hands the factory. Shared by
// tools/worksheet-scan-tests.mjs and tools/worksheet-scan-browser.mjs, so the
// REAL server code runs in both.
import { createWorksheetScan } from '../functions/worksheet-scan.js';

const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));

export class HttpsError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

export function fakeDb(seed = {}) {
  const store = new Map(Object.entries(clone(seed)));
  const writes = [];
  const snap = (path, data) => ({ id: path.split('/').pop(), exists: data !== undefined, data: () => clone(data), ref: docRef(path) });
  function docRef(path) {
    return {
      path, id: path.split('/').pop(),
      async get() { return snap(path, store.get(path)); },
      async set(data, opts) {
        writes.push({ op: 'set', path });
        const prev = opts && opts.merge ? (store.get(path) || {}) : {};
        store.set(path, Object.assign({}, prev, clone(data)));
      },
      async update(data) {
        if (!store.has(path)) throw new Error('no document to update: ' + path);
        writes.push({ op: 'update', path });
        store.set(path, Object.assign({}, store.get(path), clone(data)));
      },
      async delete() { writes.push({ op: 'delete', path }); store.delete(path); }
    };
  }
  function query(colPath, filters = [], order = null, lim = 0) {
    return {
      where(field, op, value) { return query(colPath, filters.concat([{ field, op, value }]), order, lim); },
      orderBy(field, dir = 'asc') { return query(colPath, filters, { field, dir }, lim); },
      limit(n) { return query(colPath, filters, order, n); },
      doc(id) { return docRef(colPath + '/' + id); },
      async get() {
        const depth = colPath.split('/').length + 1;
        let docs = [];
        for (const [p, v] of store) {
          if (!p.startsWith(colPath + '/') || p.split('/').length !== depth) continue;
          if (filters.every(f => f.op === '==' ? v[f.field] === f.value : true)) docs.push(snap(p, v));
        }
        if (order) docs.sort((a, b) => ((a.data()[order.field] || 0) - (b.data()[order.field] || 0)) * (order.dir === 'desc' ? -1 : 1));
        if (lim) docs = docs.slice(0, lim);
        return { docs, size: docs.length, empty: !docs.length, forEach: fn => docs.forEach(fn) };
      }
    };
  }
  let txQueue = Promise.resolve();
  const db = {
    store, writes,
    doc: path => docRef(path),
    collection: path => query(path),
    // Transactions run one at a time (as Firestore's would serialise on contention).
    runTransaction(fn) {
      const run = txQueue.then(() => fn({
        get: ref => ref.get(),
        set: (ref, data, opts) => ref.set(data, opts),
        update: (ref, data) => ref.update(data),
        delete: ref => ref.delete()
      }));
      txQueue = run.catch(() => {});
      return run;
    }
  };
  return db;
}

export function fakeBucket() {
  const files = new Map();
  const b = {
    name: 'mathgen--app.firebasestorage.app', files,
    file(path) {
      return {
        async save(buf, opts) { files.set(path, { buf: Buffer.from(buf), opts }); },
        async download() { if (!files.has(path)) throw Object.assign(new Error('No such object: ' + path), { code: 404 }); return [files.get(path).buf]; },
        async delete() { files.delete(path); }
      };
    }
  };
  return () => b;
}

// A small, valid JPEG (a 2×2 white image) — enough for the server's checks.
export const TINY_JPEG_B64 = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAACAAIBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';
// Padded past the server's 2 000-byte floor (a real photo is far larger).
export const PAGE_JPEG_B64 = Buffer.concat([Buffer.from(TINY_JPEG_B64, 'base64'), Buffer.alloc(4000, 0)]).toString('base64');

// The scripted AI: it answers the READ prompt with the page's script and the
// MARK prompt with the question's script. `script.pages[n]` is what page n
// shows; `script.marks[no]` what the marker says about question `no`.
export function scriptedAi(script, calls = []) {
  return async (prompt, media) => {
    if (script.down) throw new Error('openai: daily limit | gemini: prepayment credits are depleted | kimi: key is not configured on the server.');
    const isRead = /photographed ONE page/.test(prompt);
    if (isRead) {
      const n = Number((prompt.match(/This is photo (\d+)/) || [])[1]);
      calls.push({ kind: 'read', n, media: media.length });
      const page = script.pages[n];
      if (page && page.throw) throw new Error(page.throw);
      return JSON.stringify(page || { questions: [] });
    }
    const no = Number((prompt.match(/QUESTION (\d+)/) || [])[1]);
    calls.push({ kind: 'mark', no, media: media.length, prompt });
    const m = script.marks[no];
    if (m && m.throw) throw new Error(m.throw);
    return typeof m === 'string' ? m : JSON.stringify(m || { verdict: 'incorrect', answerMarks: 0, workingMarks: 0 });
  };
}

export function makeScan({ db, bucket, ai, now = () => Date.now(), attempts = [] }) {
  return createWorksheetScan({
    db, bucket, HttpsError,
    askAi: ai,
    parseJson: t => JSON.parse(t),
    getAdminUid: async () => 'teacher',
    isTeacherUid: async uid => uid === 'teacher',
    isAdminAuth: a => !!(a && a.token && a.token.admin === true),
    isStaffAuth: a => !!(a && a.token && (a.token.admin === true || a.token.employee === true)),
    questionText: q => (q.blocks || []).filter(b => b.type === 'text').map(b => String(b.content || '').replace(/<[^>]*>/g, ' ')).join(' ').replace(/\s+/g, ' ').trim(),
    mergeBlockAnswers: q => q,
    answerKeyMedia: async () => [],
    publicAnswerKeyImageUrl: q => /^https?:/.test(String(q.answerKeyImageUrl || '')) ? q.answerKeyImageUrl : '',
    cleanVideoOverlays: () => [],
    cleanExplanationApps: list => Array.isArray(list) ? list.filter(a => a && typeof a.html === 'string').map(a => ({ id: a.id || 'xa_test01', title: a.title || 'App', html: a.html, height: 400 })) : [],
    recordAttempt: async (uid, item, r, job) => { attempts.push({ uid, qid: item.qid, marks: r.marks, outOf: r.outOf, scanId: job.id }); },
    now
  });
}

// A teacher's bank and worksheet the tests mark against.
export const T = (id, content) => [{ id: id + 't', type: 'text', content }];
export function seedBank() {
  const seed = { 'config/mathAdmin': { uid: 'teacher' } };
  const bank = {
    qa: { pub: { title: 'Sharing sweets', level: 'P3', topics: ['Whole Numbers'], blocks: T('qa', 'Ali has 36 sweets. He shares them equally among 4 friends. How many sweets does each friend get?'), marks: 2 },
      key: { expected: '9', markingGuide: '36 ÷ 4 = 9' } },
    qb: { pub: { title: 'Pick the product', level: 'P3', topics: ['Whole Numbers'], blocks: T('qb', 'What is 6 × 4?'), options: ['20', '24', '28', '30'] },
      key: { correctOption: 1, expected: '24', markingGuide: '6 × 4 = 24' } },
    qc: { pub: { title: 'Ribbon', level: 'P5', topics: ['Fractions'], blocks: T('qc', 'Mei had 3 m of ribbon. She used 3/4 of it. (a) How much did she use? (b) How much was left?'), marks: 3 },
      key: { expected: '(a) 2 1/4 m (b) 3/4 m', markingGuide: '3 × 3/4 = 2 1/4\n3 − 2 1/4 = 3/4', answerKeyImageUrl: 'https://example.invalid/key.png',
        explanationApps: [{ id: 'xa_ribbon1', title: 'Ribbon model', html: '<!DOCTYPE html><p>ribbon</p>' }] } },
    qd: { pub: { title: 'Missing page one', level: 'P4', topics: ['Area'], blocks: T('qd', 'Find the area of a square of side 7 cm.'), marks: 2 },
      key: { expected: '49 cm²', markingGuide: '7 × 7 = 49' } }
  };
  for (const [id, q] of Object.entries(bank)) {
    seed['users/teacher/mathQuestions/' + id] = Object.assign({ id }, q.pub);
    seed['users/teacher/mathQuestionKeys/' + id] = q.key;
  }
  seed['users/teacher/mathWorksheets/ws1'] = { id: 'ws1', title: 'Term 1 review', ownerUid: 'teacher', questionIds: ['qa', 'qb', 'qc', 'qd'], startNumber: 1 };
  seed['users/pupil2/mathWorksheets/own'] = { id: 'own', title: 'My own sheet', ownerUid: 'pupil2', questionIds: ['qa'] };
  return seed;
}
// What the reader sees on each page of the tests' photographed sheet.
export function sheetScript() {
  return {
    pages: {
      1: { questions: [
        { no: 1, box: [80, 60, 330, 940], workingBox: [160, 80, 280, 600], answerBox: [285, 700, 320, 900], answer: '9', working: '36 ÷ 4 = 9', blank: false },
        { no: 2, box: [350, 60, 520, 940], workingBox: null, answerBox: [470, 820, 510, 900], answer: '', choice: 2, working: '', blank: false },
        { no: 3, box: [540, 60, 980, 940], workingBox: [600, 80, 950, 700], answerBox: null, answer: '', working: '3 × 3/4 = 2 1/4', continues: true },
        { no: 77, box: [10, 10, 50, 50] }   // not on the sheet: dropped
      ], name: 'Ali' },
      2: { questions: [
        { no: 3, box: [40, 60, 300, 940], workingBox: [60, 80, 220, 700], answerBox: [240, 700, 290, 920], answer: '', parts: [{ part: 'a', answer: '2 1/4 m', answerBox: [240, 700, 260, 920] }, { part: 'b', answer: '1/4 m', answerBox: [265, 700, 290, 920] }], working: '3 − 2 1/4 = 1/4' }
      ] }
    },
    marks: {
      1: { verdict: 'correct', outOf: 2, answerMarks: 1, workingMarks: 1, studentAnswer: '9', correctAnswer: '9', feedback: 'Well done.', fullAnswerKey: '36 ÷ 4 = 9' },
      3: { verdict: 'partial', outOf: 3, answerMarks: 0, workingMarks: 1.5, studentAnswer: '(a) 2 1/4 m (b) 1/4 m', correctAnswer: '(a) 2 1/4 m (b) 3/4 m', feedback: 'Part (a) is right; check the subtraction in (b).',
        mistakes: ['3 − 2 1/4 is 3/4, not 1/4'], parts: [{ part: 'a', studentAnswer: '2 1/4 m', correct: true, marks: 1, outOf: 1 }, { part: 'b', studentAnswer: '1/4 m', correct: false, marks: 0, outOf: 1 }] }
    }
  };
}
// Runs a job's steps to the end, the way the trigger would (each write → a step).
export async function drive(scan, db, id, maxSteps = 40) {
  const steps = [];
  for (let i = 0; i < maxSteps; i++) {
    const job = db.store.get('mathWorksheetScans/' + id);
    if (!job || job.state !== 'queued') break;
    steps.push(await scan.onWrite(job));
  }
  return steps;
}
