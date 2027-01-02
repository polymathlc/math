// =====================================================================
// 🚫 TOPICS TAKEN OUT OF THE SYLLABUS — hidden everywhere, deleted nowhere
// (v1.123.0)
//
// Speed (Distance, Time and Speed) is no longer in the Primary Mathematics
// syllabus. Zhi Kai's rule: every speed question is hidden and appears
// NOWHERE — the Question Bank, 📋 Vetting, practice, worksheets, 🎓 PSLE
// Papers, the games, the built-in card-game set, the 📐 Syllabus map — and any
// speed question added LATER is hidden the same way, with nobody having to
// remember to tag it.
//
// This file is the ONE place that decides what "a speed question" is. It is a
// pure ES module (no DOM, no Firebase) so the rules can be tested on their own
// with `node --test tools/syllabus-hide-tests.mjs`, and so `index.html` and
// `game.html` can share exactly the same answer.
//
// THE RULES (any ONE is enough):
//   1. A syllabus objective tag in the hidden range (`P6.RS.*` — the P6
//      "Distance, Time and Speed" objectives). `P5.RS.*` is RATE, which is
//      still taught, and is never touched.
//   2. A topic / concept / PSLE topic label naming the topic ("Speed",
//      "Average speed", "Distance and time", "Distance-Time-Speed" …).
//      … or its LEVEL label naming a level that is hidden (Secondary 1, below).
//   3. The question's own WORDS: the word "speed", or a speed unit with a
//      number in front of it (60 km/h, 12 m/s, 80 m/min, 5 cm/s), or a
//      speed written out ("metres per minute", "kilometres an hour").
//      Rule 3 is what catches a question nobody tagged at all — a screenshot
//      read by ⚡ Rapid add, a PDF page, a question typed by hand.
//
// REVERSIBLE: nothing is deleted or rewritten. A hidden question stays in
// Firestore exactly as it was; the app simply sets it aside at load time.
//   • Bring the whole topic back: set `enabled: false` on its row below (or
//     remove the row), bump the `?v=` on the import, ship.
//   • Bring ONE question back (a false match): the teacher presses
//     "↩ Show this one" in the 🚫 Hidden questions list, which stores
//     `syllabusShow: true` on the question. That flag always wins.
// =====================================================================

export const SYLLABUS_HIDE_VERSION = '1.1.0';

// The stored per-question override. Public half of the question (it is not an
// answer), so a pupil's browser honours it too.
export const SYLLABUS_SHOW_FIELD = 'syllabusShow';

// ---------------------------------------------------------------------
// The table. One row per topic taken out of the syllabus. Add a row to hide
// another topic; flip `enabled` to bring one back.
// ---------------------------------------------------------------------
export const SYLLABUS_HIDDEN_TOPICS = Object.freeze([
  Object.freeze({
    key: 'speed',
    label: 'Speed',
    icon: '🚗',
    enabled: true,
    since: '2026-12-11',
    note: 'Speed (distance, time and speed) is no longer in the Primary Mathematics syllabus.',
    // Rule 1 — syllabus objective ids. P6 "Rate and Speed" holds only the
    // Distance, Time and Speed topic; P5 "Rate and Speed" is RATE and stays.
    loRe: /^P6\.RS\./i,
    // Which topics to take off the 📐 Syllabus map, the objective pickers and
    // the AI's filing list (matched against the topic's own name).
    syllabusTopicRe: /\bspeed\b/i,
    // How a sub-strand name is tidied once the topic is gone from it
    // ("Rate and Speed" → "Rate" at P5).
    subNameStrip: /\s*(?:and|&)\s*speed\b/i,
    // Rule 2 — labels: topic, topics[], concept, psle.topic.
    tagRes: Object.freeze([
      /\bspeeds?\b/i,
      /\bdistance\s*[,\-–/&]?\s*(?:and\s+)?time\b/i,
      /\bd\s*[-–/]\s*t\s*[-–/]\s*s\b/i,
      /\bdst\b/i
    ]),
    // Rule 3 — the question's own words (title + every text/table block +
    // the plain-text fields the built-in and generated questions use).
    textRes: Object.freeze([
      // the word itself — "speed", "speeds", "average speed"; never
      // "speedboat" (one word), which is a noun in a story, not the topic
      /\bspeeds?\b/i,
      // a number with a speed unit: 60 km/h · 60km/hr · 12 m/s · 80 m/min ·
      // 5 cm/s · 3 km/min · 1.5 m / s
      /\d\s*(?:km|m|cm)\s*\/\s*(?:h|hr|hrs|hour|min|mins|minute|s|sec|secs|second)\b/i,
      // the unit on its own, as asked for in an answer line ("in km/h")
      /\b(?:km|cm)\s*\/\s*(?:h|hr|min|s)\b/i,
      /\bm\s*\/\s*(?:min|s)\b/i,
      /\bkmh\b|\bkph\b|\bmph\b/i,
      // written out: "kilometres per hour", "metres a minute", "cm per second"
      /\b(?:kilomet(?:re|er)s?|met(?:re|er)s?|centimet(?:re|er)s?|km|cm)\s+(?:per|an|a|each|every)\s+(?:hour|minute|second)\b/i
    ])
  }),
  // 🚫 SECONDARY 1 (2 Jan 2027). Zhi Kai: whatever app has Sec 1 questions, do
  // not show them any more, hide them. A LEVEL, not a topic: it goes by the
  // question's level label ("Sec 1", "S1", "Secondary 1", "P6 / Sec 1") and by
  // an `S1.` objective. Its words are never read: a P6 question that only
  // mentions a secondary school is a P6 question. The Science app, Study Buddy,
  // Ans Key and the trainer have the same rule in their own sec1 file.
  Object.freeze({
    key: 'sec1',
    label: 'Secondary 1',
    icon: '🏫',
    enabled: true,
    isLevel: true,
    since: '2027-01-02',
    note: 'Secondary 1 questions are hidden. This app is for primary school.',
    loRe: /^(?:S[1-5]|JC[12])\./i,
    levelRe: /(?:^|[^a-z0-9])(?:s\s*-?\s*[1-5]|sec(?:ondary)?\.?\s*-?\s*[1-5]?|jc\s*-?\s*[12]?)(?![a-z0-9])/i,
    // a topic filed as "Sec 1 Algebra" says the level too; "secondary" alone
    // ("Secondary colours") does not
    tagRes: Object.freeze([/\b(?:s|sec(?:ondary)?\.?)\s*-?\s*1\b/i])
  })
]);

// ---------------------------------------------------------------------
// Small pure helpers
// ---------------------------------------------------------------------
const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", times: '×', divide: '÷', minus: '−' };

// Markup → words, without a DOM. Good enough for matching: tags become
// spaces (so "<b>60</b>km/h" still reads "60 km/h"), the usual entities are
// decoded and whitespace is folded.
export function syllabusPlain(html) {
  return String(html == null ? '' : html)
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e) => {
      const k = e.toLowerCase();
      if (ENTITY[k] != null) return ENTITY[k];
      if (k[0] === '#') {
        const n = k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
        return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ' ';
      }
      return m;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function _cells(rows) {
  if (!Array.isArray(rows)) return [];
  const out = [];
  rows.forEach(r => {
    if (Array.isArray(r)) r.forEach(c => out.push(c && typeof c === 'object' ? (c.text || c.content || '') : c));
    else if (r && typeof r === 'object') out.push(...Object.values(r));
    else out.push(r);
  });
  return out;
}

// One block's words: a text block's content, a table's header + cells +
// caption. Pictures carry no words.
export function syllabusBlockText(b) {
  if (!b || typeof b !== 'object') return '';
  if (b.type === 'table') {
    return syllabusPlain([].concat(_cells([b.header || []]), _cells(b.rows || []), [b.caption || '']).join(' '));
  }
  if (b.type === 'image') return syllabusPlain(b.caption || b.alt || '');
  if (b.type === 'objectivesBox') return '';
  return syllabusPlain(b.content != null ? b.content : (b.text || ''));
}

// Everything a question SAYS, for rule 3. MCQ options are deliberately left
// out: "They ran at the same speed" as a distractor on a decimals question is
// not a speed question.
export function syllabusQuestionText(q) {
  if (!q || typeof q !== 'object') return '';
  const parts = [];
  if (q.title) parts.push(syllabusPlain(q.title));
  if (Array.isArray(q.blocks)) q.blocks.forEach(b => parts.push(syllabusBlockText(b)));
  // built-in card-game rows (`q`), generated / legacy questions
  ['q', 'text', 'questionText', 'stem', 'prompt'].forEach(f => {
    if (typeof q[f] === 'string' && q[f]) parts.push(syllabusPlain(q[f]));
  });
  // the game pools' pre-rendered stem
  if (typeof q.html === 'string' && q.html) parts.push(syllabusPlain(q.html));
  return parts.filter(Boolean).join(' \n ');
}

// Every label a question carries, for rule 2.
export function syllabusQuestionLabels(q) {
  if (!q || typeof q !== 'object') return [];
  const out = [];
  const push = v => { const s = String(v == null ? '' : v).trim(); if (s) out.push(s); };
  if (Array.isArray(q.topics)) q.topics.forEach(push);
  if (typeof q.topic === 'string') q.topic.split(/\s*[,;]\s*/).forEach(push);
  push(q.concept);
  if (q.psle && typeof q.psle === 'object') push(q.psle.topic);
  if (q.generatedForWeakness) push(q.generatedForWeakness);
  return out;
}

// Every objective id a question carries, for rule 1 — read RAW, never
// through the app's `qLos`, because that one drops ids the (pruned) syllabus
// no longer lists, which is exactly the ids this rule is looking for.
export function syllabusQuestionLos(q) {
  if (!q || typeof q !== 'object') return [];
  const out = [];
  if (Array.isArray(q.los)) q.los.forEach(id => { if (id) out.push(String(id)); });
  if (typeof q.lo === 'string' && q.lo) out.push(q.lo);
  return out;
}

// The level a question says it is for: one label, or a list of them.
export function syllabusQuestionLevels(q) {
  if (!q || typeof q !== 'object') return [];
  return [].concat(q.level == null ? [] : q.level, q.levels == null ? [] : q.levels)
    .map(v => String(v == null ? '' : v).normalize('NFKC').replace(/[\u2010-\u2015\u2212]/g, '-').trim()).filter(Boolean);
}

export function syllabusActiveTopics(topics = SYLLABUS_HIDDEN_TOPICS) {
  return (Array.isArray(topics) ? topics : []).filter(t => t && t.enabled !== false);
}

// ---------------------------------------------------------------------
// The verdict
// ---------------------------------------------------------------------
// Why a question is hidden, or null when it is not.
//   { key, label, icon, by: 'level' | 'objective' | 'topic' | 'wording', detail, note }
// `opts.topics` overrides the table (tests); `opts.ignoreOverride` reads past
// the teacher's ↩ Show this one (the hidden-list's own count of matches).
export function syllabusHideReason(q, opts = {}) {
  if (!q || typeof q !== 'object') return null;
  if (!opts.ignoreOverride && q[SYLLABUS_SHOW_FIELD] === true) return null;
  const topics = syllabusActiveTopics(opts.topics || SYLLABUS_HIDDEN_TOPICS);
  if (!topics.length) return null;
  const los = syllabusQuestionLos(q);
  const labels = syllabusQuestionLabels(q);
  const levels = syllabusQuestionLevels(q);
  let text = null;   // computed lazily — the slowest of the three
  for (const t of topics) {
    const base = { key: t.key, label: t.label, icon: t.icon || '🚫', note: t.note || '' };
    if (t.levelRe) {
      const hit = levels.find(l => t.levelRe.test(l));
      if (hit) return Object.assign(base, { by: 'level', detail: hit });
    }
    if (t.loRe) {
      const hit = los.find(id => t.loRe.test(id));
      if (hit) return Object.assign(base, { by: 'objective', detail: hit });
    }
    if (t.tagRes && t.tagRes.length) {
      const hit = labels.find(l => t.tagRes.some(re => re.test(l)));
      if (hit) return Object.assign(base, { by: 'topic', detail: hit });
    }
    if (t.textRes && t.textRes.length) {
      if (text == null) text = typeof opts.textOf === 'function' ? String(opts.textOf(q) || '') + ' \n ' + syllabusQuestionText(q) : syllabusQuestionText(q);
      for (const re of t.textRes) {
        const m = re.exec(text);
        if (m) return Object.assign(base, { by: 'wording', detail: syllabusSnippet(text, m.index, m[0].length) });
      }
    }
  }
  return null;
}

export function syllabusHidden(q, opts) { return !!syllabusHideReason(q, opts); }

// The words around a match, for the teacher's list ("…travels at 60 km/h for…").
export function syllabusSnippet(text, at, len, pad = 28) {
  const s = String(text || '');
  const a = Math.max(0, at - pad), b = Math.min(s.length, at + len + pad);
  return (a > 0 ? '…' : '') + s.slice(a, b).replace(/\s+/g, ' ').trim() + (b < s.length ? '…' : '');
}

// Split a list into what is shown and what is set aside. Order is kept.
export function syllabusPartition(list, opts) {
  const shown = [], hidden = [];
  (Array.isArray(list) ? list : []).forEach(q => { (q && syllabusHidden(q, opts) ? hidden : shown).push(q); });
  return { shown, hidden };
}

// A one-line human reason, for a tooltip or the hidden list.
export function syllabusReasonText(r) {
  if (!r) return '';
  if (r.by === 'level') return `Level “${r.detail}”`;
  if (r.by === 'objective') return `Filed under syllabus objective ${r.detail}`;
  if (r.by === 'topic') return `Topic “${r.detail}”`;
  return `Wording: “${r.detail}”`;
}

// Counts per topic key, for a banner.
export function syllabusCountByTopic(list, opts) {
  const out = {};
  (Array.isArray(list) ? list : []).forEach(q => {
    const r = syllabusHideReason(q, opts);
    if (r) out[r.key] = (out[r.key] || 0) + 1;
  });
  return out;
}

// ---------------------------------------------------------------------
// The syllabus tree. Takes the hidden topics OFF the MOE tree in place
// (levels → strands → subs → topics → los), so the 📐 Syllabus map, both
// objective pickers, the AI's filing list and the diagnostic builder never
// offer them. A sub-strand left empty is removed; one that still holds
// something has the topic's name trimmed out of its own ("Rate and Speed" →
// "Rate"). Returns the objective ids that were removed.
// ---------------------------------------------------------------------
export function syllabusPruneTree(tree, opts = {}) {
  const topics = syllabusActiveTopics(opts.topics || SYLLABUS_HIDDEN_TOPICS);
  const removed = [];
  if (!Array.isArray(tree) || !topics.length) return removed;
  tree.forEach(L => {
    if (!L || !Array.isArray(L.strands)) return;
    L.strands.forEach(s => {
      if (!s || !Array.isArray(s.subs)) return;
      for (let i = s.subs.length - 1; i >= 0; i--) {
        const sb = s.subs[i];
        if (!sb || !Array.isArray(sb.topics)) continue;
        let lost = null;
        for (let j = sb.topics.length - 1; j >= 0; j--) {
          const tp = sb.topics[j];
          const ids = (tp && Array.isArray(tp.los) ? tp.los : []).map(row => L.lv + '.' + sb.k + '.' + (Array.isArray(row) ? row[0] : ''));
          const hit = topics.find(t =>
            (t.syllabusTopicRe && t.syllabusTopicRe.test(String(tp && tp.t || ''))) ||
            (t.loRe && ids.length && ids.every(id => t.loRe.test(id))));
          if (!hit) continue;
          removed.push(...ids);
          sb.topics.splice(j, 1);
          lost = lost || hit;
        }
        if (!sb.topics.length) { s.subs.splice(i, 1); continue; }
        // The sub-strand's own name still names the topic ("Rate and Speed"
        // at P5, which only ever held Rate) — trim it, whether or not a topic
        // was removed from this level, so the map never says "Speed".
        if (typeof sb.n === 'string') {
          for (const t of (lost ? [lost] : []).concat(topics)) {
            if (!t.subNameStrip || !t.subNameStrip.test(sb.n)) continue;
            const n = sb.n.replace(t.subNameStrip, '').trim();
            if (n) { sb.n = n; break; }
          }
        }
      }
    });
  });
  return removed;
}

// A line for the AI prompts that build or file questions, so the engines stop
// writing (or suggesting) a hidden topic in the first place. Empty when
// nothing is hidden.
export function syllabusPromptRule(opts = {}) {
  const topics = syllabusActiveTopics(opts.topics || SYLLABUS_HIDDEN_TOPICS);
  if (!topics.length) return '';
  const subjects = topics.filter(t => !t.isLevel), levels = topics.filter(t => t.isLevel);
  const out = [];
  if (subjects.length) {
    const names = subjects.map(t => t.label).join(', ');
    out.push(`Out of syllabus: ${names}. Never write a question about ${names.toLowerCase()} and never use ${names.toLowerCase()} as a topic.`);
  }
  if (levels.length) out.push(`Never write a ${levels.map(t => t.label).join(' or ')} question: these are for primary school.`);
  return out.join(' ');
}
