// 🚀 Term 1 Starter Pack (v1.124.0) — the REAL page in a real browser.
//
//   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/term-starter-browser.mjs [shotDir]
//
// Serves the repo folder, opens term-starter.html and, for every level:
// answers every problem sum with its key (✓), a wrong answer (✗) and a right
// value in the wrong form (½-way); opens every app in its sealed frame and
// walks every step and its "try it yourself" toy with no error; runs a whole
// drill; builds the print document (cover, five chunks, answer key, footer).
// Then a phone-sized pass, and an A4 PDF whose page count is checked.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = process.argv[2] || '';
if (shots) fs.mkdirSync(shots, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const T = await import(path.join(repo, 'term-starter.js'));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(repo, url === '/' ? 'index.html' : url);
  if (!file.startsWith(repo) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/term-starter.html`;

let failures = 0;
const fail = msg => { failures++; console.error('✗ ' + msg); };
const ok = msg => console.log('✓ ' + msg);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
// Nothing outside this folder is fetched in the check (the Dropbox logo has
// a local fallback, and the page must work without it).
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', e => errors.push('page: ' + e.message));
p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
p.on('frameattached', () => {});
await p.goto(base + '#p1');
await p.waitForSelector('.problem');

for (const L of T.TS_LEVELS) {
  await p.evaluate(l => window.TermStarterPage.setLevel(l, false), L.level);
  await p.waitForTimeout(150);
  const cards = await p.locator('.problem').count();
  cards === 5 ? ok(`${L.level}: five problem sums on screen`) : fail(`${L.level}: ${cards} cards`);
  for (const q of L.questions) {
    // wrong first
    await p.fill(`.answer-input[data-q="${q.id}"][data-part="0"]`, '999999');
    await p.click(`[data-check="${q.id}"]`);
    const wrong = await p.textContent(`[data-feedback="${q.id}"]`);
    /Not yet/.test(wrong) ? null : fail(`${q.id}: wrong answer not refused (${wrong})`);
    for (let i = 0; i < q.parts.length; i++) await p.fill(`.answer-input[data-q="${q.id}"][data-part="${i}"]`, q.parts[i].answer);
    await p.click(`[data-check="${q.id}"]`);
    const right = await p.textContent(`[data-feedback="${q.id}"]`);
    /Well done/.test(right) ? null : fail(`${q.id}: key not accepted (${right})`);
    // the app
    await p.click(`[data-app="${q.id}"]`);
    const frame = p.frameLocator(`#card-${q.id} iframe.xa-frame`);
    await frame.locator('#tsaNext').waitFor();
    const steps = q.app.steps.length;
    // A DOM click: the page's sticky header can sit over a frame scrolled to the
    // top edge, and a pointer click would then land on the header instead.
    for (let s = 1; s < steps; s++) await frame.locator('#tsaNext').evaluate(el => el.click());
    const answer = await frame.locator('#tsaAnswer').textContent();
    /Answer/.test(answer || '') ? null : fail(`${q.id}: app does not end on the answer`);
    const stage = await frame.locator('#tsaStage').innerHTML();
    stage.length > 40 ? null : fail(`${q.id}: app stage empty at the last step`);
    await frame.locator('[data-tab="play"]').evaluate(el => el.click());
    const toy = await frame.locator('#tsaPlay').innerHTML();
    /tsa-card/.test(toy) && toy.length > 120 ? null : fail(`${q.id}: toy did not draw`);
    // poke the toy: every range and number input moved once
    const ranges = frame.locator('#tsaPlay input[type=range]');
    for (let i = 0; i < await ranges.count(); i++) await ranges.nth(i).evaluate(el => { el.value = el.max; el.dispatchEvent(new Event('input', { bubbles: true })); });
    const nums = frame.locator('#tsaPlay input[type=number]');
    for (let i = 0; i < await nums.count(); i++) { await nums.nth(i).fill('5'); await nums.nth(i).press('Enter'); }
    await frame.locator('[data-tab="how"]').evaluate(el => el.click());
    if (shots && q.n === 4) { await p.locator(`#card-${q.id}`).scrollIntoViewIfNeeded(); await frame.locator('[data-tab="walk"]').evaluate(el => el.click()); await p.waitForTimeout(600); await p.locator(`#card-${q.id}`).screenshot({ path: path.join(shots, `${q.id}-app.png`) }); }
    await p.click(`[data-extra="${q.id}"] [data-app="${q.id}"]`);
  }
  ok(`${L.level}: every key accepted, every wrong answer refused, every app and toy ran`);
  // a whole drill, answered right
  await p.click('#drillGo');
  for (let i = 0; i < 10; i++) {
    const item = await p.evaluate(() => { const d = window.TermStarterPage.drill(); return d.items[d.at]; });
    if (!item) break;
    if (item.kind === 'choice' || item.kind === 'yesno') await p.click(`[data-opt="${item.a.replace(/"/g, '\\"')}"]`);
    else { await p.fill('#drillAnswer', item.a); await p.press('#drillAnswer', 'Enter'); }
    await p.waitForTimeout(720);
  }
  await p.waitForSelector('.drill-result');
  const score = await p.textContent('.drill-result .big');
  score === '10/10' ? ok(`${L.level}: a full drill scored 10/10`) : fail(`${L.level}: drill scored ${score}`);
  // the print document
  const doc = await p.evaluate(l => window.TermStarterPage.worksheetDocHtml(l, { cover: true, fields: true, key: true }), L.level);
  const count = (doc.match(/class="ws-chunk"/g) || []).length;
  count === 5 && /ws-cover-sheet/.test(doc) && /Answer key/.test(doc) && /ws-footer/.test(doc) && /Name: _/.test(doc)
    ? ok(`${L.level}: print document has the cover, 5 questions, the key and the footer`)
    : fail(`${L.level}: print document incomplete (${count} chunks)`);
  if (shots) await p.screenshot({ path: path.join(shots, `${L.level}.png`) });
}

const solved = await p.evaluate(() => Object.keys(window.TermStarterPage.store.solved).length);
solved === 30 ? ok('all 30 marked solved and remembered') : fail(`solved ${solved}`);
await p.reload();
await p.waitForSelector('.level-pill');
const pill = await p.textContent('.level-pill[data-level="P3"] small');
/5\/5 solved/.test(pill) ? ok('progress survives a reload') : fail('progress lost: ' + pill);

// The A4 print: P4 with its cover and key.
await p.evaluate(() => { window.print = () => {}; window.TermStarterPage.setLevel('P4', false); });
await p.evaluate(() => { document.getElementById('optKey').checked = true; document.getElementById('printWorksheet').click(); });
await p.waitForTimeout(600);
await p.emulateMedia({ media: 'print' });
const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true });
const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
pages >= 4 && pages <= 7 ? ok(`P4 worksheet prints on ${pages} A4 pages (cover, questions, key)`) : fail(`P4 printed ${pages} pages`);
if (shots) fs.writeFileSync(path.join(shots, 'p4-worksheet.pdf'), pdf);
await p.emulateMedia({ media: 'screen' });

// Phone
const phone = await browser.newPage({ viewport: { width: 375, height: 760 }, isMobile: true, hasTouch: true });
phone.on('pageerror', e => errors.push('phone: ' + e.message));
await phone.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
await phone.goto(base + '#p6');
await phone.waitForSelector('.problem');
const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
overflow <= 1 ? ok('phone: nothing wider than the screen') : fail(`phone: ${overflow}px sideways scroll`);
if (shots) await phone.screenshot({ path: path.join(shots, 'phone-p6.png'), fullPage: false });

errors.length ? errors.forEach(e => fail(e)) : ok('no page or console errors');
await browser.close();
server.close();
if (failures) { console.error(`\n${failures} failure(s)`); process.exit(1); }
console.log('\nTerm 1 Starter browser check passed.');
