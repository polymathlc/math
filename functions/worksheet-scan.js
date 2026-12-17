// =====================================================================
// 📸 WORKSHEET SCAN — the Firebase half (v1.130.0)
//
// A pupil photographs a printed worksheet page by page. Each page is SAVED
// (Storage + the job document) before the next one is taken, so a dropped
// connection never loses a page already in. Pressing ✨ Mark it hands the
// job to the cloud: every write of `mathWorksheetScans/{id}` fires
// `worksheetScanWorker` (index.js), which does ONE step — read a page, mark
// a few questions, or write the report — and writes the next step, which
// fires the next. Nothing waits on the browser, which may be closed.
//
// The browser never reads `mathWorksheetScans` itself: the collection is not
// in firestore.rules (shared with the Science app, so a new rule would be a
// whole-project rules deploy) and falls to the default deny. Every read and
// write goes through the callables below, as the signed-in user.
//
// Built as a factory so the whole flow can be run in node with an in-memory
// Firestore, Storage and a scripted AI (tools/worksheet-scan-tests.mjs and
// the browser harness).
// =====================================================================
import {
  SCAN_LIMITS, validScanId, newScanId, validDocId, validUid, cleanSheetItem, partsFromText, newJob, putPage, savedPages,
  startPlan, nextAfter, markBatchOf, stepWords, isStale, readPrompt, cleanRead, sightingsOf, readingSummary,
  mcqResult, markPrompt, cleanMark, finishResult, splitMarks, defaultMarks, unmarkedResult, adjustResult, totalsOf, publicJob, listEntry, oneLine
} from "./worksheet-scan-core.js";

export const SCANS = "mathWorksheetScans";
// Every engine said no (the provider chain's joined error), or a deadline: not
// this page's fault, so the run stops with the reason instead of skipping it.
export function aiDown(e) {
  if (e && e.code === "ai-unavailable") return true;
  const m = String((e && e.message) || e || "");
  return /no ai provider|ai provider deadline|daily (limit|allowance|cap)|credits|quota|billing|not configured|api error|\b(429|500|502|503|504)\b|overloaded|unavailable|(openai|gemini|kimi): .*\|/i.test(m);
}

export function createWorksheetScan(deps) {
  const {
    db, bucket, HttpsError, askAi, parseJson, getAdminUid, isTeacherUid, isAdminAuth, isStaffAuth,
    questionText, mergeBlockAnswers, answerKeyMedia, publicAnswerKeyImageUrl, cleanVideoOverlays, cleanExplanationApps,
    recordAttempt = null, randomToken = () => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2),
    now = () => Date.now(), log = () => {}
  } = deps;
  const jobRef = id => db.collection(SCANS).doc(id);
  const fail = (code, msg) => { throw new HttpsError(code, msg); };

  // ── who may touch a job ──
  function requireAuth(request) {
    const a = request && request.auth;
    if (!a || !a.uid) fail("unauthenticated", "Sign in to continue.");
    return a;
  }
  async function loadJob(request, { write = false } = {}) {
    const a = requireAuth(request);
    const id = request.data && request.data.id;
    if (!validScanId(id)) fail("invalid-argument", "That marking run is not valid.");
    const snap = await jobRef(id).get();
    if (!snap.exists) fail("not-found", "That marking run no longer exists.");
    const job = snap.data();
    const admin = isAdminAuth(a);
    if (job.ownerUid !== a.uid && !admin) fail("not-found", "That marking run no longer exists.");
    return { a, job, admin, ref: jobRef(id) };
  }

  // ── 1. Begin: which worksheet, which printed numbers ──
  async function begin(request) {
    const a = requireAuth(request);
    const d = request.data || {};
    const wsId = String(d.wsId || ""), wsOwner = String(d.wsOwner || "");
    if (!validDocId(wsId) || !validUid(wsOwner)) fail("invalid-argument", "Choose the worksheet you are marking.");
    const wsSnap = await db.doc(`users/${wsOwner}/mathWorksheets/${wsId}`).get();
    if (!wsSnap.exists) fail("not-found", "That worksheet no longer exists.");
    const ws = Object.assign({}, wsSnap.data(), { id: wsId, ownerUid: wsOwner });
    // Only your own sheet or a teacher's: a pupil cannot mark against a sheet
    // another pupil made (their questions are still the bank's, but there is
    // no reason to open someone else's document).
    if (a.uid !== wsOwner && !isAdminAuth(a) && !(await isTeacherUid(wsOwner))) fail("permission-denied", "You can only mark your own or your teacher's worksheets.");
    const onSheet = new Set((Array.isArray(ws.questionIds) ? ws.questionIds : []).filter(validDocId));
    if (!onSheet.size) fail("failed-precondition", "That worksheet has no questions.");
    // The printed numbers come from the page (it knows exactly what it printed:
    // locked and out-of-syllabus questions leave the paper). Anything not on the
    // sheet is dropped; with nothing sent, the sheet's own order is used.
    let items = (Array.isArray(d.items) ? d.items : []).filter(x => x && onSheet.has(x.qid));
    const seenQ = new Set(), seenNo = new Set();
    items = items.filter(x => { const no = Math.floor(Number(x.no)); if (seenQ.has(x.qid) || seenNo.has(no) || !(no >= 1 && no <= 999)) return false; seenQ.add(x.qid); seenNo.add(no); return true; });
    if (!items.length) {
      const start = Math.max(1, Math.floor(Number(ws.startNumber) || 1));
      items = [...onSheet].map((qid, i) => ({ qid, no: start + i }));
    }
    items = items.slice(0, SCAN_LIMITS.maxQuestions);
    const adminUid = await getAdminUid();
    const snaps = await Promise.all(items.map(x => db.doc(`users/${adminUid}/mathQuestions/${x.qid}`).get()));
    const sheet = [];
    items.forEach((x, i) => {
      if (!snaps[i].exists) return;
      const q = Object.assign({ id: x.qid }, snaps[i].data());
      const text = questionText(q);
      const item = cleanSheetItem({
        qid: x.qid, no: x.no, title: q.title, text, options: Array.isArray(q.options) ? q.options : [],
        parts: partsFromText((q.blocks || []).map(b => b && b.type === "text" ? String(b.content || "").replace(/<\/(p|div|li)>|<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, " ") : "").join("\n")),
        marks: q.marks, level: q.level, topic: Array.isArray(q.topics) ? q.topics[0] : q.topic,
        hasFigure: (q.blocks || []).some(b => b && b.type === "image")
      }, x.no);
      if (item) sheet.push(item);
    });
    if (!sheet.length) fail("failed-precondition", "None of this worksheet's questions are in the bank any more.");
    sheet.sort((p, q) => p.no - q.no);
    const id = newScanId(now());
    const job = newJob({ id, ownerUid: a.uid, ownerName: (a.token && (a.token.name || String(a.token.email || "").split("@")[0])) || "", ownerStaff: isStaffAuth(a), ws, sheet, now: now() });
    await jobRef(id).set(job);
    return { ok: true, job: publicJob(job, now()) };
  }

  // ── 2. One page, saved before the next is taken ──
  async function page(request) {
    const { job, ref } = await loadJob(request, { write: true });
    const d = request.data || {};
    const n = Math.floor(Number(d.n));
    if (!(n >= 1 && n <= SCAN_LIMITS.maxPages)) fail("invalid-argument", `A worksheet can have at most ${SCAN_LIMITS.maxPages} photos.`);
    if (job.state === "queued" || job.state === "running") fail("failed-precondition", "This worksheet is being marked — wait for it to finish before changing the photos.");
    if (d.remove === true) {
      const gone = (job.pages || []).find(p => p.n === n);
      await db.runTransaction(async tx => {
        const latest = (await tx.get(ref)).data();
        tx.update(ref, { pages: (latest.pages || []).filter(p => p.n !== n), atMs: now() });
      });
      if (gone && gone.path) { try { await bucket().file(gone.path).delete(); } catch (_) { /* already gone */ } }
      return { ok: true, removed: n, saved: savedPages(Object.assign({}, job, { pages: (job.pages || []).filter(p => p.n !== n) })) };
    }
    const data = typeof d.data === "string" ? d.data.replace(/^data:image\/jpeg;base64,/, "") : "";
    if (!data || data.length > SCAN_LIMITS.pageB64Max) fail("invalid-argument", "That photo is missing or too large.");
    const buf = Buffer.from(data, "base64");
    if (buf.length < 2000 || buf[0] !== 0xff || buf[1] !== 0xd8) fail("invalid-argument", "That photo is not a JPEG picture.");
    if ((job.pages || []).length >= SCAN_LIMITS.maxPages && !(job.pages || []).some(p => p.n === n)) fail("invalid-argument", `A worksheet can have at most ${SCAN_LIMITS.maxPages} photos.`);
    const token = randomToken();
    const path = `math-scans/${job.ownerUid}/${job.id}/page-${n}-${token.slice(0, 8)}.jpg`;
    await bucket().file(path).save(buf, { resumable: false, metadata: { contentType: "image/jpeg", metadata: { firebaseStorageDownloadTokens: token } } });
    const url = `https://firebasestorage.googleapis.com/v0/b/${bucket().name}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;
    const w = Math.max(0, Math.min(10000, Math.floor(Number(d.w) || 0))), h = Math.max(0, Math.min(10000, Math.floor(Number(d.h) || 0)));
    const entry = { n, path, url, w, h, savedMs: now(), bytes: buf.length, fixed: oneLine(d.fixed, 60) };
    let old = null, saved = [];
    await db.runTransaction(async tx => {
      const latest = (await tx.get(ref)).data();
      if (latest.state === "queued" || latest.state === "running") fail("failed-precondition", "This worksheet is being marked — wait for it to finish before changing the photos.");
      old = (latest.pages || []).find(p => p.n === n) || null;
      const pages = putPage(latest, entry);
      saved = pages.map(p => p.n);
      tx.update(ref, { pages, atMs: now() });
    });
    if (old && old.path && old.path !== path) { try { await bucket().file(old.path).delete(); } catch (_) { /* best effort */ } }
    return { ok: true, n, url, saved };
  }

  // ── 3. ✨ Mark it: the cloud takes over ──
  async function reserveDaily(uid, staff) {
    const ref = db.doc(`users/${uid}/serverStats/progress`);
    const day = new Date(now() + 8 * 3600 * 1000).toISOString().slice(0, 10);   // Singapore's day
    const cap = staff ? SCAN_LIMITS.staffScansPerDay : SCAN_LIMITS.pupilScansPerDay;
    await db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const s = snap.exists ? snap.data() : {};
      const count = s.scanDay === day ? (Number(s.scanCount) || 0) : 0;
      if (count >= cap) fail("resource-exhausted", `Today's worksheet marking allowance (${cap}) is used up — try again tomorrow.`);
      tx.set(ref, { scanDay: day, scanCount: count + 1 }, { merge: true });
    });
  }
  async function start(request) {
    const { a, job, ref } = await loadJob(request, { write: true });
    if ((job.state === "queued" || job.state === "running") && !isStale(job, now())) return { ok: true, started: false, job: publicJob(job, now()) };
    if (!savedPages(job).length) fail("failed-precondition", "Take a photo of the worksheet first.");
    // One charge per worksheet: a retry, more pages or a re-mark of the same run is free.
    if (!job.charged) await reserveDaily(a.uid, isStaffAuth(a) || isAdminAuth(a));
    const remark = request.data && request.data.remark === true;
    let out;
    await db.runTransaction(async tx => {
      const latest = (await tx.get(ref)).data();
      if ((latest.state === "queued" || latest.state === "running") && !isStale(latest, now())) { out = latest; return; }
      const pages = remark ? (latest.pages || []).map(p => { const c = Object.assign({}, p); delete c.read; delete c.failed; return c; }) : (latest.pages || []);
      const plan = startPlan(Object.assign({}, latest, { pages }));
      const next = Object.assign({}, latest, plan, {
        pages, state: "queued", seq: (Number(latest.seq) || 0) + 1, tries: 0, error: "", charged: true,
        startedMs: now(), atMs: now(), doneMs: 0, failedPages: remark ? [] : (latest.failedPages || []), totals: null
      });
      // Marking starts from scratch every run (a new photo can change a mark),
      // keeping only the teacher's own corrections.
      next.results = {};
      for (const [qid, r] of Object.entries(latest.results || {})) if (r && r.adjusted) next.results[qid] = r;
      next.said = stepWords(next);
      tx.set(ref, next);
      out = next;
    });
    return { ok: true, started: true, job: publicJob(out, now()) };
  }

  // ── The steps ──
  async function pageImage(p) {
    const [buf] = await bucket().file(p.path).download();
    return { mimeType: "image/jpeg", data: Buffer.from(buf).toString("base64") };
  }
  async function questionWithKey(adminUid, qid) {
    const [pub, key] = await Promise.all([
      db.doc(`users/${adminUid}/mathQuestions/${qid}`).get(),
      db.doc(`users/${adminUid}/mathQuestionKeys/${qid}`).get()
    ]);
    if (!pub.exists) return null;
    const q = Object.assign({ id: qid }, pub.data(), key.exists ? key.data() : {});
    return mergeBlockAnswers ? mergeBlockAnswers(q) : q;
  }
  async function stepRead(job) {
    const n = (job.toRead || [])[job.i || 0];
    const p = (job.pages || []).find(x => x.n === n);
    if (!p) return { pageUpdate: null, failedPage: n };
    let image;
    try { image = await pageImage(p); }
    catch (e) { log("scan page missing", job.id, n, e.message || e); return { pageUpdate: null, failedPage: n }; }
    const raw = await askAi(readPrompt(job, n), [image], { maxOutputTokens: 5000 });
    const reading = cleanRead(parseJson(raw), job, n);
    return { pageUpdate: { n, read: reading } };
  }
  async function markOne(job, item, adminUid, imageCache) {
    const reading = readingSummary(sightingsOf(job, item.qid));
    const q = await questionWithKey(adminUid, item.qid);
    if (!q) return unmarkedResult(item, reading, "This question is no longer in the bank.");
    const correctOption = Number.isInteger(q.correctOption) && q.correctOption >= 0 && q.correctOption < (q.options || []).length ? q.correctOption : null;
    const expected = oneLine(q.expected, 400);
    if (item.mcq && correctOption !== null && (reading.choice || !reading.found || reading.blank)) {
      const r = mcqResult(item, reading, correctOption);
      r.fullAnswerKey = String(q.markingGuide || "").slice(0, 4000);
      return r;
    }
    const split = splitMarks(defaultMarks(item), item.mcq);
    if (!reading.found || reading.blank) {
      return finishResult(item, split, {
        answerMarks: 0, workingMarks: 0, verdict: reading.found ? "blank" : "missing",
        correctAnswer: item.mcq && correctOption !== null ? `Option ${correctOption + 1}` : expected,
        feedback: reading.found ? "This question was left blank." : "This question was not found on your photos — if it is on a page you did not photograph, add that page and mark again.",
        fullAnswerKey: String(q.markingGuide || "").slice(0, 4000), markedBy: "reader"
      }, reading);
    }
    // The pages the question is on (at most 3), then the teacher's key picture.
    const media = [];
    for (const n of reading.pages.slice(0, 3)) {
      if (!imageCache.has(n)) {
        const p = (job.pages || []).find(x => x.n === n);
        imageCache.set(n, p ? pageImage(p).catch(() => null) : Promise.resolve(null));
      }
      const img = await imageCache.get(n);
      if (img) media.push(img);
    }
    let keyMedia = [];
    try { keyMedia = answerKeyMedia ? await answerKeyMedia(q) : []; } catch (_) { keyMedia = []; }
    const key = { expected: q.expected, markingGuide: q.markingGuide, correctOption, hasKeyImage: keyMedia.length > 0 };
    const knownOutOf = item.marks > 0 ? item.marks : 0;
    try {
      const raw = await askAi(markPrompt(item, reading, key, defaultMarks(item)), media.concat(keyMedia), { maxOutputTokens: 2500 });
      const r = cleanMark(parseJson(raw), item, reading, { knownOutOf });
      if (!r.correctAnswer) r.correctAnswer = expected;
      if (!r.fullAnswerKey) r.fullAnswerKey = String(q.markingGuide || "").slice(0, 4000);
      return r;
    } catch (e) {
      log("scan mark failed", job.id, item.qid, e.message || e);
      if (aiDown(e)) throw Object.assign(new Error("ai-unavailable"), { code: "ai-unavailable", cause: e });
      return unmarkedResult(item, reading, "The marker could not read this one.");
    }
  }
  async function stepMark(job) {
    const adminUid = await getAdminUid();
    const batch = markBatchOf(job);
    const cache = new Map();
    const results = await Promise.all(batch.map(item => (job.results || {})[item.qid] && job.results[item.qid].adjusted
      ? Promise.resolve(job.results[item.qid]) : markOne(job, item, adminUid, cache)));
    const out = {};
    results.forEach(r => { out[r.qid] = r; });
    return { results: out };
  }
  async function stepFinish(job) {
    const totals = totalsOf(job);
    // The pupil's learning record: one attempt per question that was on the
    // photos, written by the server (staff runs are not a pupil's record).
    if (recordAttempt && !job.ownerStaff && !job.recorded) {
      for (const item of job.sheet || []) {
        const r = (job.results || {})[item.qid];
        if (!r || !r.found || r.verdict === "unmarked") continue;
        try { await recordAttempt(job.ownerUid, item, r, job); } catch (e) { log("scan attempt record failed", job.id, item.qid, e.message || e); }
      }
    }
    return { totals, recorded: true };
  }

  // Claim the step (so a repeated event never runs it twice), run it, write the next.
  async function runStep(id, seq) {
    const ref = jobRef(id);
    let job = null;
    await db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      if (!snap.exists) return;
      const j = snap.data();
      if (j.seq !== seq) return;
      const claimable = j.state === "queued" || (j.state === "running" && isStale(j, now()));
      if (!claimable) return;
      tx.update(ref, { state: "running", atMs: now() });
      job = Object.assign({}, j, { state: "running" });
    });
    if (!job) return { ran: false };
    const step = job.step;
    let patch = {}, error = null;
    try {
      if (step === "read") patch = await stepRead(job);
      else if (step === "mark") patch = await stepMark(job);
      else if (step === "finish") patch = await stepFinish(Object.assign({}, job));
      else error = "unknown-step";
    } catch (e) {
      error = aiDown(e) ? "ai-unavailable" : (e && typeof e.code === "string" && e.code) || "step-failed";
      log("scan step failed", id, step, e && (e.message || e));
    }
    let next = null;
    await db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      if (!snap.exists) return;
      const latest = snap.data();
      if (latest.seq !== seq || latest.state !== "running") return;   // someone else moved it on
      let n = Object.assign({}, latest);
      if (error) {
        const tries = (Number(latest.tries) || 0) + 1;
        if (tries >= SCAN_LIMITS.stepTries || error === "unknown-step") {
          if (step === "read" && error !== "ai-unavailable") {
            // One page that will not read is a page, not the run: go on without it.
            n.failedPages = [...new Set([...(latest.failedPages || []), (latest.toRead || [])[latest.i || 0]])];
            n.pages = (latest.pages || []).map(p => p.n === (latest.toRead || [])[latest.i || 0] ? Object.assign({}, p, { failed: true }) : p);
            n = nextAfter(n, "read");
            n.state = "queued"; n.tries = 0; n.error = "";
          } else {
            n.state = "failed"; n.error = error; n.tries = 0;
          }
        } else {
          n.state = "queued"; n.tries = tries; n.error = error;
        }
      } else {
        n.tries = 0; n.error = "";
        if (step === "read") {
          if (patch.pageUpdate) n.pages = (latest.pages || []).map(p => p.n === patch.pageUpdate.n ? Object.assign({}, p, { read: patch.pageUpdate.read, failed: false }) : p);
          if (patch.failedPage) n.failedPages = [...new Set([...(latest.failedPages || []), patch.failedPage])];
          n = nextAfter(n, "read");
          if (n.step === "mark" && !(n.pages || []).some(p => p.read && (p.read.questions || []).length)) { n.state = "failed"; n.error = "nothing-read"; }
          else n.state = "queued";
        } else if (step === "mark") {
          n.results = Object.assign({}, latest.results || {}, patch.results || {});
          n = nextAfter(n, "mark");
          n.state = "queued";
        } else if (step === "finish") {
          n.totals = totalsOf(latest);
          n.recorded = true;
          n.state = "done";
          n.doneMs = now();
        }
      }
      // Past the last page with nothing found on any photo: say so.
      if (n.state === "queued" && n.step === "mark" && step === "read" && !(n.pages || []).some(p => p.read && (p.read.questions || []).length)) { n.state = "failed"; n.error = "nothing-read"; }
      n.seq = seq + 1;
      n.atMs = now();
      n.said = stepWords(n);
      tx.set(ref, n);
      next = n;
    });
    return { ran: true, step, next: next ? (next.state === "queued" ? next.step : next.state) : "dropped", error };
  }

  // ── 4. Watching ──
  async function wakeIfStale(ref, job) {
    if (!isStale(job, now())) return job;
    let out = job;
    await db.runTransaction(async tx => {
      const latest = (await tx.get(ref)).data();
      if (!isStale(latest, now())) { out = latest; return; }
      const tries = (Number(latest.tries) || 0) + 1;
      const n = Object.assign({}, latest, tries > SCAN_LIMITS.stepTries
        ? { state: "failed", error: "step-timed-out" }
        : { state: "queued", tries }, { seq: (Number(latest.seq) || 0) + 1, atMs: now() });
      n.said = stepWords(n);
      tx.set(ref, n);
      out = n;
    });
    return out;
  }
  async function reveal(job) {
    // The answers are shown only once the run is done (as after any marking).
    const adminUid = await getAdminUid();
    let budget = 3_000_000;
    const out = {};
    for (const item of job.sheet || []) {
      const q = await questionWithKey(adminUid, item.qid);
      if (!q) continue;
      const apps = cleanExplanationApps ? cleanExplanationApps(q.explanationApps, budget) : [];
      apps.forEach(x => { budget -= x.html.length; });
      out[item.qid] = {
        expected: oneLine(q.expected, 800),
        markingGuide: String(q.markingGuide || "").slice(0, 4000),
        correctOption: Number.isInteger(q.correctOption) ? q.correctOption : null,
        options: Array.isArray(q.options) ? q.options.map(o => oneLine(o, 200)) : [],
        answerKeyImageUrl: publicAnswerKeyImageUrl ? publicAnswerKeyImageUrl(q) : "",
        videoExplanationUrl: oneLine(q.videoExplanationUrl, 800),
        videoOverlays: cleanVideoOverlays ? cleanVideoOverlays(q.videoOverlays) : [],
        explanationApps: apps,
        topic: Array.isArray(q.topics) && q.topics.length ? oneLine(q.topics[0], 80) : oneLine(q.topic, 80),
        level: oneLine(q.level, 12)
      };
    }
    return out;
  }
  async function get(request) {
    const { job, ref } = await loadJob(request);
    // Only a RUNNING step that died is put back in the queue here. A queued
    // step nobody picked up is left queued and reads as stale, so the open
    // page's nudge runs it — re-queueing it on every look would reset its
    // clock, hide the staleness from the page and fail the run after three
    // looks with nothing ever having been tried.
    const live = job.state === "running" ? await wakeIfStale(ref, job) : job;
    const out = publicJob(live, now());
    if (live.state === "done" && !(request.data && request.data.light)) out.answers = await reveal(live);
    return { ok: true, job: out };
  }
  // The browser is open and the step has not moved: run it here (the trigger
  // may be late, or not deployed yet). Same claim, so it can never run twice.
  async function nudge(request) {
    const { job, ref } = await loadJob(request);
    let live = job;
    if (live.state === "running" && isStale(live, now())) live = await wakeIfStale(ref, live);
    if (live.state === "queued" && isStale(live, now())) await runStep(live.id, live.seq);
    const latest = (await ref.get()).data();
    return { ok: true, job: publicJob(latest, now(), { withResults: false }) };
  }
  async function list(request) {
    const a = requireAuth(request);
    const all = request.data && request.data.all === true;
    if (all && !isAdminAuth(a)) fail("permission-denied", "Only a teacher can see every pupil's worksheets.");
    const snaps = all
      ? await db.collection(SCANS).orderBy("createdMs", "desc").limit(150).get()
      : await db.collection(SCANS).where("ownerUid", "==", a.uid).get();
    const jobs = snaps.docs.map(s => s.data()).sort((x, y) => (y.createdMs || 0) - (x.createdMs || 0)).slice(0, 150);
    const t = now();
    return { ok: true, scans: jobs.map(j => listEntry(Object.assign({}, j, isStale(j, t) ? { said: stepWords(j) + " (waiting to carry on)" } : {}))) };
  }
  async function adjust(request) {
    const { a, job, ref, admin } = await loadJob(request);
    if (!admin) fail("permission-denied", "Only a teacher can change a mark.");
    const d = request.data || {};
    if (job.state !== "done") fail("failed-precondition", "Wait for the marking to finish.");
    const r0 = (job.results || {})[d.qid];
    if (!r0) fail("not-found", "That question is not on this worksheet.");
    let out;
    await db.runTransaction(async tx => {
      const latest = (await tx.get(ref)).data();
      const r = adjustResult(latest.results[d.qid], { answerMarks: d.answerMarks, workingMarks: d.workingMarks, note: d.note }, a.token && a.token.email || "teacher");
      const results = Object.assign({}, latest.results, { [d.qid]: r });
      const n = Object.assign({}, latest, { results, atMs: now() });
      n.totals = totalsOf(n);
      tx.set(ref, n);
      out = n;
    });
    return { ok: true, job: publicJob(out, now()), result: out.results[d.qid] };
  }
  async function remove(request) {
    const { job, ref } = await loadJob(request);
    if (job.state === "running" && !isStale(job, now())) fail("failed-precondition", "Wait for the marking to finish before deleting it.");
    await ref.delete();
    for (const p of job.pages || []) { if (p.path) { try { await bucket().file(p.path).delete(); } catch (_) { /* best effort */ } } }
    return { ok: true, removed: job.id };
  }

  // The trigger's body: a queued job runs its step.
  async function onWrite(after) {
    if (!after || after.state !== "queued") return { ran: false };
    return runStep(after.id, after.seq);
  }

  return { begin, page, start, get, nudge, list, adjust, remove, runStep, onWrite, _jobRef: jobRef };
}
