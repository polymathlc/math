// =====================================================================
// 📸 WORKSHEET SCAN — the page's pure half (v1.130.0)
//
// Zhi Kai (2026-12-17): pupils photograph a paper worksheet, the system
// recognises each question, marks the working and the answer, and produces a
// report with the marks, each question's details and the answer key; the
// photos get overlays showing the marks given for working and for answer.
//
// This module draws; it never talks to Firebase. index.html's block
// `📸 WORKSHEET SCAN` does the camera, the page-by-page upload and the
// callables, and hands what the server returns to these functions:
//   - overlayShapes(page, results, W, H): the rectangles, ticks and labels for
//     one photographed page, as plain shapes — drawn as an SVG over the photo
//     on screen (overlaySvg) and onto a canvas for "⬇ Save marked photo"
//     (drawShapes), so the two can never disagree;
//   - reportModel(job): the rows, totals and answer key the report shows;
//   - the HTML of the list, the run's progress and the report;
//   - sheetFromQr(text): the worksheet a scanned sheet QR names.
// tools/worksheet-scan-tests.mjs runs every function here in node.
// =====================================================================

export const WSCAN_VERSION = "1.130.0";

export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = n => {
  const v = Math.round((Number(n) || 0) * 2) / 2;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
};
export const fmtMarks = fmt;

// ── Verdicts: one colour and one word each, everywhere ────────────────
export const VERDICTS = Object.freeze({
  correct:   { icon: "✓", word: "Full marks",          color: "#15803d", soft: "#dcfce7" },
  partial:   { icon: "≈", word: "Part marks",          color: "#b45309", soft: "#fef3c7" },
  incorrect: { icon: "✗", word: "No marks",            color: "#b91c1c", soft: "#fee2e2" },
  blank:     { icon: "○", word: "Left blank",          color: "#b91c1c", soft: "#fee2e2" },
  missing:   { icon: "?", word: "Not on your photos",  color: "#6b7280", soft: "#f3f4f6" },
  unmarked:  { icon: "…", word: "Not marked",          color: "#6b7280", soft: "#f3f4f6" }
});
export const verdictOf = r => VERDICTS[(r && r.verdict) || "unmarked"] || VERDICTS.unmarked;
// The colour of a fraction of marks (a working mark or an answer mark).
export function fractionColor(got, outOf) {
  if (!(outOf > 0)) return "#6b7280";
  if (got >= outOf) return VERDICTS.correct.color;
  if (got > 0) return VERDICTS.partial.color;
  return VERDICTS.incorrect.color;
}

// ── Which worksheet a scanned sheet QR names ──────────────────────────
// The sheet QR encodes the overview page: `…/math/?ws=<id>&owner=<uid>`.
export function sheetFromQr(text) {
  const s = String(text || "").trim();
  if (!s) return null;
  let params = null;
  try { params = new URL(s, "https://example.invalid/").searchParams; } catch (_) { return null; }
  const wsId = params.get("ws"), wsOwner = params.get("owner");
  if (!wsId || !/^[^\/\\#?\[\]]{1,160}$/.test(wsId)) return null;
  if (wsOwner && !/^[A-Za-z0-9_-]{1,128}$/.test(wsOwner)) return null;
  return { wsId, wsOwner: wsOwner || "" };
}

// ── The printed numbers: exactly what the sheet printed ──────────────
// `questions` are the questions the sheet resolves to (in its order),
// `start` the number the first one prints as. Out-of-syllabus and locked
// questions never reach the paper, so the page passes the list it prints.
export function printedItems(questions, start = 1) {
  const s = Math.max(1, Math.floor(Number(start) || 1));
  return (questions || []).filter(q => q && q.id).map((q, i) => ({ qid: q.id, no: s + i }));
}

// ── The photo, ready to send ──────────────────────────────────────────
// Longest side at most `max` (the reader needs no more; a phone photo is
// 4000 px), never enlarged.
export function fitSize(w, h, max = 2000) {
  const W = Math.max(1, Math.round(Number(w) || 1)), H = Math.max(1, Math.round(Number(h) || 1));
  const k = Math.min(1, max / Math.max(W, H));
  return { w: Math.max(1, Math.round(W * k)), h: Math.max(1, Math.round(H * k)), scale: k };
}

// ── Overlay shapes ────────────────────────────────────────────────────
// A box is [ymin, xmin, ymax, xmax] out of 1000 of the photo; W × H is the
// photo's size in pixels. Every size is a fraction of the photo's width, so a
// phone photo and a scan of the same sheet carry the same-looking marks.
export function boxToRect(b, W, H) {
  if (!Array.isArray(b) || b.length !== 4) return null;
  const [y0, x0, y1, x1] = b.map(Number);
  if (![y0, x0, y1, x1].every(Number.isFinite)) return null;
  return { x: (x0 / 1000) * W, y: (y0 / 1000) * H, w: Math.max(1, ((x1 - x0) / 1000) * W), h: Math.max(1, ((y1 - y0) / 1000) * H) };
}
// Is this page the first one a question was seen on? Its score badge says
// "Q3 · 2/3" there and "Q3 (cont.)" on a later page.
function firstSighting(pages, qid, n) {
  for (const p of pages || []) for (const m of (p.marks || [])) if (m.qid === qid) return p.n === n;
  return true;
}
export function overlayShapes(page, resultsByQid, W, H, { pages = null, showWorking = true, showAnswer = true } = {}) {
  const out = [];
  if (!page || !(W > 0) || !(H > 0)) return out;
  const unit = W / 1000;                      // 1 unit = a thousandth of the width
  const line = Math.max(2, unit * 3.2);
  const font = Math.max(12, unit * 20);
  const small = Math.max(11, unit * 15.5);
  for (const m of page.marks || []) {
    const r = resultsByQid && resultsByQid[m.qid];
    const v = verdictOf(r || { verdict: "unmarked" });
    const qRect = boxToRect(m.box, W, H);
    if (qRect) {
      out.push({ kind: "rect", ...qRect, stroke: v.color, width: line, radius: unit * 10, opacity: 0.9, role: "question" });
      const isFirst = pages ? firstSighting(pages, m.qid, page.n) : true;
      const label = r
        ? (isFirst ? `Q${m.no} · ${fmt(r.marks)}/${fmt(r.outOf)}` : `Q${m.no} (cont.)`)
        : `Q${m.no}`;
      const bw = Math.max(font * 4.5, label.length * font * 0.6 + font * 1.2), bh = font * 1.6;
      const bx = Math.min(W - bw - unit * 4, Math.max(unit * 4, qRect.x + qRect.w - bw)), by = Math.max(unit * 4, qRect.y - bh * 0.55);
      out.push({ kind: "badge", x: bx, y: by, w: bw, h: bh, fill: v.color, color: "#ffffff", text: (r && isFirst ? v.icon + " " : "") + label, size: font, role: "score" });
    }
    if (!r || !isHomePage(pages, m, page)) continue;
    // WORKING: a dashed box round the pupil's working with its mark.
    const wRect = boxToRect(m.workingBox, W, H);
    if (showWorking && wRect && r.workingOutOf > 0) {
      const c = fractionColor(r.workingMarks, r.workingOutOf);
      out.push({ kind: "rect", ...wRect, stroke: c, width: Math.max(1.5, line * 0.7), dash: [unit * 9, unit * 6], radius: unit * 6, opacity: 0.85, role: "working" });
      const text = `Working ${fmt(r.workingMarks)}/${fmt(r.workingOutOf)}`;
      const tw = text.length * small * 0.58 + small * 1.2, th = small * 1.55;
      out.push({ kind: "badge", x: Math.max(unit * 4, Math.min(W - tw - unit * 4, wRect.x)), y: Math.min(H - th - unit * 4, wRect.y + wRect.h + unit * 4), w: tw, h: th, fill: "#ffffff", color: c, border: c, text, size: small, role: "working-label" });
    }
    // ANSWER: a tick or a cross beside the pupil's answer, with its mark.
    const aRect = boxToRect(m.answerBox, W, H) || (qRect && r.verdict !== "missing" ? { x: qRect.x + qRect.w * 0.72, y: qRect.y + qRect.h * 0.8, w: qRect.w * 0.2, h: Math.max(qRect.h * 0.12, font) } : null);
    if (showAnswer && aRect) {
      const good = r.answerMarks >= r.answerOutOf && r.answerOutOf > 0;
      const c = fractionColor(r.answerMarks, r.answerOutOf);
      const s = Math.max(font * 1.6, Math.min(aRect.h * 1.3, font * 3));
      const cx = Math.min(W - s * 0.6, aRect.x + aRect.w + s * 0.55), cy = aRect.y + aRect.h / 2;
      out.push({ kind: good ? "tick" : "cross", cx, cy, size: s, stroke: c, width: Math.max(3, line * 1.25), role: "answer" });
      const text = `Answer ${fmt(r.answerMarks)}/${fmt(r.answerOutOf)}`;
      const tw = text.length * small * 0.58 + small * 1.2, th = small * 1.55;
      out.push({ kind: "badge", x: Math.max(unit * 4, Math.min(W - tw - unit * 4, cx - tw / 2)), y: Math.min(H - th - unit * 4, cy + s * 0.6), w: tw, h: th, fill: "#ffffff", color: c, border: c, text, size: small, role: "answer-label" });
    }
  }
  return out;
}
// The working and answer marks are drawn ONCE per question: on the page
// where its answer box is (or the last page it is on).
function isHomePage(pages, m, page) {
  if (!pages) return true;
  const where = [];
  for (const p of pages) for (const x of (p.marks || [])) if (x.qid === m.qid) where.push({ n: p.n, answer: !!x.answerBox });
  if (where.length <= 1) return true;
  const withAnswer = where.filter(w => w.answer);
  const home = withAnswer.length ? withAnswer[withAnswer.length - 1].n : where[where.length - 1].n;
  return home === page.n;
}

export function overlaySvg(shapes, W, H, { className = "wscan-ov" } = {}) {
  const parts = (shapes || []).map(s => {
    if (s.kind === "rect") {
      return `<rect x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}" width="${s.w.toFixed(1)}" height="${s.h.toFixed(1)}" rx="${(s.radius || 0).toFixed(1)}" fill="none" stroke="${s.stroke}" stroke-width="${s.width.toFixed(1)}"${s.dash ? ` stroke-dasharray="${s.dash.map(d => d.toFixed(1)).join(" ")}"` : ""} opacity="${s.opacity || 1}" data-role="${s.role}"/>`;
    }
    if (s.kind === "badge") {
      return `<g data-role="${s.role}"><rect x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}" width="${s.w.toFixed(1)}" height="${s.h.toFixed(1)}" rx="${(s.h / 2).toFixed(1)}" fill="${s.fill}"${s.border ? ` stroke="${s.border}" stroke-width="${Math.max(1.5, s.size / 9).toFixed(1)}"` : ""} opacity="0.96"/>`
        + `<text x="${(s.x + s.w / 2).toFixed(1)}" y="${(s.y + s.h / 2).toFixed(1)}" fill="${s.color}" font-size="${s.size.toFixed(1)}" font-weight="700" font-family="system-ui, -apple-system, Segoe UI, sans-serif" text-anchor="middle" dominant-baseline="central">${esc(s.text)}</text></g>`;
    }
    if (s.kind === "tick") {
      const k = s.size / 2;
      return `<path d="M ${(s.cx - k).toFixed(1)} ${(s.cy).toFixed(1)} L ${(s.cx - k * 0.25).toFixed(1)} ${(s.cy + k * 0.7).toFixed(1)} L ${(s.cx + k).toFixed(1)} ${(s.cy - k * 0.8).toFixed(1)}" fill="none" stroke="${s.stroke}" stroke-width="${s.width.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" data-role="${s.role}"/>`;
    }
    if (s.kind === "cross") {
      const k = s.size / 2.6;
      return `<path d="M ${(s.cx - k).toFixed(1)} ${(s.cy - k).toFixed(1)} L ${(s.cx + k).toFixed(1)} ${(s.cy + k).toFixed(1)} M ${(s.cx + k).toFixed(1)} ${(s.cy - k).toFixed(1)} L ${(s.cx - k).toFixed(1)} ${(s.cy + k).toFixed(1)}" fill="none" stroke="${s.stroke}" stroke-width="${s.width.toFixed(1)}" stroke-linecap="round" data-role="${s.role}"/>`;
    }
    return "";
  }).join("");
  return `<svg class="${className}" viewBox="0 0 ${Math.round(W)} ${Math.round(H)}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${parts}</svg>`;
}
// The same shapes on a canvas (for "⬇ Save marked photo" and the print).
export function drawShapes(ctx, shapes) {
  for (const s of shapes || []) {
    ctx.save();
    if (s.kind === "rect") {
      ctx.globalAlpha = s.opacity || 1;
      ctx.strokeStyle = s.stroke; ctx.lineWidth = s.width;
      if (s.dash && ctx.setLineDash) ctx.setLineDash(s.dash);
      roundRect(ctx, s.x, s.y, s.w, s.h, s.radius || 0); ctx.stroke();
    } else if (s.kind === "badge") {
      ctx.globalAlpha = 0.96;
      ctx.fillStyle = s.fill; roundRect(ctx, s.x, s.y, s.w, s.h, s.h / 2); ctx.fill();
      if (s.border) { ctx.strokeStyle = s.border; ctx.lineWidth = Math.max(1.5, s.size / 9); ctx.stroke(); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = s.color; ctx.font = `700 ${s.size}px system-ui, -apple-system, Segoe UI, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(s.text, s.x + s.w / 2, s.y + s.h / 2 + 1);
    } else if (s.kind === "tick" || s.kind === "cross") {
      ctx.strokeStyle = s.stroke; ctx.lineWidth = s.width; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath();
      if (s.kind === "tick") {
        const k = s.size / 2;
        ctx.moveTo(s.cx - k, s.cy); ctx.lineTo(s.cx - k * 0.25, s.cy + k * 0.7); ctx.lineTo(s.cx + k, s.cy - k * 0.8);
      } else {
        const k = s.size / 2.6;
        ctx.moveTo(s.cx - k, s.cy - k); ctx.lineTo(s.cx + k, s.cy + k); ctx.moveTo(s.cx + k, s.cy - k); ctx.lineTo(s.cx - k, s.cy + k);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr); ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr); ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

// ── The report ────────────────────────────────────────────────────────
export function resultsMap(job) {
  const m = {};
  for (const r of (job && job.results) || []) if (r && r.qid) m[r.qid] = r;
  return m;
}
export function reportModel(job) {
  const results = resultsMap(job);
  const answers = (job && job.answers) || {};
  const rows = ((job && job.sheet) || []).map(it => {
    const r = results[it.qid] || null;
    const a = answers[it.qid] || {};
    let key = a.expected || (r && r.correctAnswer) || "";
    if (!key && Number.isInteger(a.correctOption)) key = `Option ${a.correctOption + 1}${a.options && a.options[a.correctOption] ? " (" + a.options[a.correctOption] + ")" : ""}`;
    else if (it.mcq && Number.isInteger(a.correctOption) && !/option/i.test(key)) key = `Option ${a.correctOption + 1}` + (key ? " — " + key : "");
    return { no: it.no, qid: it.qid, title: it.title || `Question ${it.no}`, mcq: it.mcq, r, key, answer: a, topic: a.topic || "" };
  }).sort((p, q) => p.no - q.no);
  const t = (job && job.totals) || null;
  return { rows, totals: t, title: (job && job.title) || "Worksheet", pupil: (job && job.ownerName) || "", doneMs: (job && job.doneMs) || 0 };
}
// What to look at first: the questions with marks lost, worst first.
export function focusList(model) {
  return model.rows.filter(x => x.r && x.r.marks < x.r.outOf && x.r.verdict !== "missing")
    .sort((a, b) => (a.r.marks / a.r.outOf) - (b.r.marks / b.r.outOf) || a.no - b.no)
    .slice(0, 5);
}
export function scoreLine(t) {
  if (!t) return "";
  return `${fmt(t.marks)} / ${fmt(t.outOf)}`;
}
export function gradeWord(pct) {
  if (pct >= 85) return "Excellent work";
  if (pct >= 70) return "Good work";
  if (pct >= 50) return "Getting there";
  return "Let's go through it together";
}

export function summaryHtml(model) {
  const t = model.totals;
  if (!t) return "";
  const chips = [
    t.correct ? `<span class="wscan-chip ok">✓ ${t.correct} full marks</span>` : "",
    t.partial ? `<span class="wscan-chip part">≈ ${t.partial} part marks</span>` : "",
    t.incorrect ? `<span class="wscan-chip bad">✗ ${t.incorrect} no marks</span>` : "",
    t.blank ? `<span class="wscan-chip bad">○ ${t.blank} blank</span>` : "",
    t.missing ? `<span class="wscan-chip grey">? ${t.missing} not on the photos</span>` : "",
    t.unmarked ? `<span class="wscan-chip grey">… ${t.unmarked} not marked</span>` : ""
  ].join("");
  return `<div class="wscan-score">
    <div class="wscan-score-big"><b>${esc(scoreLine(t))}</b><span>${t.percent}%</span></div>
    <div class="wscan-score-side">
      <div class="wscan-score-word">${esc(gradeWord(t.percent))}</div>
      <div class="wscan-score-split"><span>✍️ Working <b>${fmt(t.workingMarks)}/${fmt(t.workingOutOf)}</b></span><span>🎯 Answers <b>${fmt(t.answerMarks)}/${fmt(t.answerOutOf)}</b></span></div>
      <div class="wscan-chips">${chips}</div>
    </div>
  </div>`;
}
export function marksTableHtml(model, { teacher = false } = {}) {
  const rows = model.rows.map(x => {
    const r = x.r, v = verdictOf(r);
    const work = r && r.workingOutOf > 0 ? `<span style="color:${fractionColor(r.workingMarks, r.workingOutOf)}">${fmt(r.workingMarks)}/${fmt(r.workingOutOf)}</span>` : `<span class="wscan-na">—</span>`;
    const ans = r ? `<span style="color:${fractionColor(r.answerMarks, r.answerOutOf)}">${fmt(r.answerMarks)}/${fmt(r.answerOutOf)}</span>` : "";
    return `<tr class="wscan-row" data-wscan-q="${esc(x.qid)}" tabindex="0">
      <td class="wscan-no">Q${x.no}</td>
      <td class="wscan-ttl">${esc(x.title)}${x.topic ? `<small>${esc(x.topic)}</small>` : ""}</td>
      <td class="wscan-yours">${esc(r ? (r.studentAnswer || (r.verdict === "blank" ? "(blank)" : r.verdict === "missing" ? "(not found)" : "")) : "")}</td>
      <td class="wscan-key">${esc(x.key)}</td>
      <td class="wscan-num">${work}</td>
      <td class="wscan-num">${ans}</td>
      <td class="wscan-num"><b>${r ? fmt(r.marks) + "/" + fmt(r.outOf) : ""}</b>${r && r.adjusted ? ` <span title="Changed by the teacher">✎</span>` : ""}</td>
      <td><span class="wscan-pill" style="background:${v.soft};color:${v.color}">${v.icon} ${esc(v.word)}</span></td>
      ${teacher ? `<td><button class="btn btn-ghost btn-sm" type="button" data-wscan-adjust="${esc(x.qid)}">✎ Change</button></td>` : ""}
    </tr>`;
  }).join("");
  const t = model.totals;
  return `<div class="wscan-table-wrap"><table class="wscan-table">
    <thead><tr><th>No.</th><th>Question</th><th>Your answer</th><th>Answer key</th><th>Working</th><th>Answer</th><th>Marks</th><th></th>${teacher ? "<th></th>" : ""}</tr></thead>
    <tbody>${rows}</tbody>
    ${t ? `<tfoot><tr><td></td><td><b>Total</b></td><td></td><td></td><td class="wscan-num">${fmt(t.workingMarks)}/${fmt(t.workingOutOf)}</td><td class="wscan-num">${fmt(t.answerMarks)}/${fmt(t.answerOutOf)}</td><td class="wscan-num"><b>${esc(scoreLine(t))}</b></td><td>${t.percent}%</td>${teacher ? "<td></td>" : ""}</tr></tfoot>` : ""}
  </table></div>`;
}
// One question's details (the expanded row / the printed page).
export function questionDetailHtml(x, { extrasHtml = "" } = {}) {
  const r = x.r;
  if (!r) return `<div class="wscan-detail"><p>Not marked yet.</p></div>`;
  const v = verdictOf(r);
  const parts = (r.parts || []).length ? `<div class="wscan-parts">${r.parts.map(p => `<span class="wscan-part ${p.correct ? "ok" : "bad"}">(${esc(p.part)}) ${esc(p.studentAnswer || "—")} ${p.outOf ? `· ${fmt(p.marks)}/${fmt(p.outOf)}` : ""} ${p.correct ? "✓" : "✗"}</span>`).join("")}</div>` : "";
  return `<div class="wscan-detail" id="wscanq-${esc(x.qid)}">
    <div class="wscan-detail-head" style="border-color:${v.color}">
      <span class="wscan-detail-no" style="background:${v.color}">Q${x.no}</span>
      <div><b>${esc(x.title)}</b><div class="wscan-detail-marks">${v.icon} ${esc(v.word)} · ${fmt(r.marks)}/${fmt(r.outOf)} marks
        ${r.workingOutOf > 0 ? ` · ✍️ working ${fmt(r.workingMarks)}/${fmt(r.workingOutOf)}` : ""} · 🎯 answer ${fmt(r.answerMarks)}/${fmt(r.answerOutOf)}
        ${r.pages && r.pages.length ? ` · 📸 photo ${r.pages.join(", ")}` : ""}</div></div>
    </div>
    <div class="wscan-detail-grid">
      <div><div class="wscan-lbl">Your answer</div><div class="wscan-val">${esc(r.studentAnswer || (r.verdict === "blank" ? "(blank)" : r.verdict === "missing" ? "(not found on the photos)" : "—"))}</div></div>
      <div><div class="wscan-lbl">Correct answer</div><div class="wscan-val">${esc(x.key || r.correctAnswer || "—")}</div></div>
    </div>
    ${parts}
    ${r.working ? `<div class="wscan-block"><div class="wscan-lbl">✍️ Your working, as read</div><p>${esc(r.working)}</p>${r.workingNote ? `<p class="wscan-note">${esc(r.workingNote)}</p>` : ""}</div>` : ""}
    ${r.feedback ? `<div class="wscan-block"><div class="wscan-lbl">💬 Feedback</div><p>${esc(r.feedback)}</p></div>` : ""}
    ${(r.mistakes || []).length ? `<div class="wscan-block"><div class="wscan-lbl">🔍 What to check</div><ul>${r.mistakes.map(m => `<li>${esc(m)}</li>`).join("")}</ul></div>` : ""}
    ${r.nextStep ? `<div class="wscan-block"><div class="wscan-lbl">➡️ Next step</div><p>${esc(r.nextStep)}</p></div>` : ""}
    ${r.adjusted ? `<div class="wscan-block wscan-adjusted"><div class="wscan-lbl">✎ Changed by your teacher</div><p>${esc(r.adjustNote || "The marks were checked and changed by your teacher.")}</p></div>` : ""}
    ${r.fullAnswerKey || (x.answer && x.answer.markingGuide) ? `<div class="wscan-block wscan-key-block"><div class="wscan-lbl">🧾 Worked solution</div><p class="wscan-pre">${esc(r.fullAnswerKey || x.answer.markingGuide)}</p></div>` : ""}
    ${extrasHtml}
  </div>`;
}
// The answer key, every question, in order — printed at the back of the report.
export function answerKeyHtml(model) {
  return `<ol class="wscan-ak">${model.rows.map(x => `<li value="${x.no}"><b>${esc(x.title)}</b><div class="wscan-ak-ans">Answer: ${esc(x.key || "—")}</div>${x.answer && x.answer.markingGuide ? `<div class="wscan-ak-guide">${esc(x.answer.markingGuide)}</div>` : ""}</li>`).join("")}</ol>`;
}

// ── The run's progress, while it is in the cloud ──────────────────────
export function progressHtml(job) {
  const p = job.progress || { fraction: 0 };
  const pct = Math.round((p.fraction || 0) * 100);
  const failed = job.state === "failed";
  return `<div class="wscan-progress${failed ? " failed" : ""}">
    <div class="wscan-progress-top"><b>${failed ? "⚠️" : job.state === "done" ? "✅" : "☁️"} ${esc(job.said || "")}</b><span>${job.state === "done" ? "" : pct + "%"}</span></div>
    <div class="wscan-bar"><i style="width:${failed ? 100 : Math.max(4, pct)}%"></i></div>
    <div class="wscan-progress-note">${failed ? esc(job.error || "The marking stopped.") + " Your photos are saved — press <b>↻ Try again</b>." :
      job.state === "done" ? "" : "Your photos are saved. The marking carries on in the cloud — you can close this page and come back to <b>📸 Mark a worksheet</b> later."}</div>
  </div>`;
}
// ── The list of runs ──────────────────────────────────────────────────
export function listHtml(scans, { teacher = false, now = Date.now() } = {}) {
  if (!scans || !scans.length) return `<div class="empty-note">No marked worksheets yet. Press <b>📸 Mark a worksheet</b> above, choose the worksheet, and photograph each page.</div>`;
  return `<div class="wscan-list">${scans.map(s => {
    const t = s.totals;
    const when = s.createdMs ? new Date(s.createdMs) : null;
    const state = s.state === "done" ? `<span class="wscan-pill" style="background:${VERDICTS.correct.soft};color:${VERDICTS.correct.color}">✅ Marked</span>`
      : s.state === "failed" ? `<span class="wscan-pill" style="background:${VERDICTS.incorrect.soft};color:${VERDICTS.incorrect.color}">⚠️ Stopped</span>`
      : s.state === "uploading" ? `<span class="wscan-pill" style="background:#e0e7ff;color:#3730a3">📸 Photos being added</span>`
      : `<span class="wscan-pill" style="background:#e0f2fe;color:#075985">☁️ ${esc(s.said || "Marking")}</span>`;
    return `<button class="wscan-card" type="button" data-wscan-open="${esc(s.id)}">
      <div class="wscan-card-top"><b>${esc(s.title || "Worksheet")}</b>${state}</div>
      <div class="wscan-card-meta">
        ${teacher && s.ownerName ? `<span>👤 ${esc(s.ownerName)}</span>` : ""}
        <span>📸 ${s.pages} photo${s.pages === 1 ? "" : "s"}</span>
        <span>${s.questions} question${s.questions === 1 ? "" : "s"}</span>
        ${when ? `<span>${esc(when.toLocaleDateString())} ${esc(when.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</span>` : ""}
      </div>
      ${t ? `<div class="wscan-card-score"><b>${esc(scoreLine(t))}</b> · ${t.percent}%</div>` : ""}
    </button>`;
  }).join("")}</div>`;
}
// ── A CSV of the marks (teacher) ──────────────────────────────────────
export function marksCsv(model) {
  const q = s => `"${String(s == null ? "" : s).replace(/"/g, '""')}"`;
  const lines = [["No", "Question", "Pupil answer", "Answer key", "Working", "Working out of", "Answer", "Answer out of", "Marks", "Out of", "Result"].map(q).join(",")];
  for (const x of model.rows) {
    const r = x.r || {};
    lines.push([x.no, x.title, r.studentAnswer || "", x.key, r.workingMarks ?? "", r.workingOutOf ?? "", r.answerMarks ?? "", r.answerOutOf ?? "", r.marks ?? "", r.outOf ?? "", verdictOf(r).word].map(q).join(","));
  }
  const t = model.totals;
  if (t) lines.push(["", "Total", "", "", t.workingMarks, t.workingOutOf, t.answerMarks, t.answerOutOf, t.marks, t.outOf, t.percent + "%"].map(q).join(","));
  return lines.join("\r\n");
}

// ── The printable report (a whole document) ───────────────────────────
// `pagesHtml` are the photos with their marks (an <img> under the same SVG the
// page shows), so printing needs no canvas and no cross-origin read of the photo.
export function printDocHtml(model, { pagesHtml = [], css = "", logo = "" } = {}) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(model.title)} — marked</title><style>${css}
    body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#111827;margin:0;padding:14mm 13mm;}
    h1{font-size:22px;margin:0 0 4px;} .wscan-print-sub{color:#6b7280;margin:0 0 14px;font-size:13px;}
    .wscan-print-page{page-break-before:always;break-before:page;}
    .wscan-print-fig{position:relative;line-height:0;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;}
    .wscan-print-fig img{width:100%;height:auto;display:block;} .wscan-print-fig svg{position:absolute;inset:0;width:100%;height:100%;}
    .wscan-print-qs .wscan-detail{break-inside:avoid;page-break-inside:avoid;margin-bottom:12px;}
    .wscan-row button, .no-print{display:none!important;}
    @page{size:A4;margin:0;}
  </style></head><body>
    <div class="wscan-print-head">${logo ? `<img src="${esc(logo)}" alt="" style="height:34px;float:right;">` : ""}<h1>📸 ${esc(model.title)}</h1>
    <p class="wscan-print-sub">${model.pupil ? esc(model.pupil) + " · " : ""}${model.doneMs ? "Marked " + esc(new Date(model.doneMs).toLocaleString()) : ""}</p></div>
    ${summaryHtml(model)}
    <h2>📊 Marks</h2>${marksTableHtml(model)}
    <div class="wscan-print-qs"><h2>🔍 Each question</h2>${model.rows.map(x => questionDetailHtml(x)).join("")}</div>
    <div class="wscan-print-page"><h2>🔑 Answer key</h2>${answerKeyHtml(model)}</div>
    ${pagesHtml.map((html, i) => `<div class="wscan-print-page"><h2>📸 Photo ${i + 1}, marked</h2>${html}</div>`).join("")}
  </body></html>`;
}

// One photographed page with its marks, as HTML (the report and the print).
export function pageFigureHtml(page, resultsByQid, { pages = null, alt = "" } = {}) {
  const W = page.w || 1000, H = page.h || 1414;
  const shapes = overlayShapes(page, resultsByQid, W, H, { pages });
  return `<div class="wscan-print-fig wscan-page-img"><img src="${esc(page.url)}" alt="${esc(alt || "Photo " + page.n)}" loading="lazy">${overlaySvg(shapes, W, H)}</div>`;
}
