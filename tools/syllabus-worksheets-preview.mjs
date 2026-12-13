// 🗺️ Syllabus Worksheets — print previews as PDF and PNG (v1.126.0).
//
// Prints a topic's worksheet through the REAL page and the REAL printer
// (index.html → 🗺️ Syllabus Worksheets → 👁️ Preview → wsBuildDocumentHtml),
// with Firebase stood in (tools/syllabus-worksheets-harness.mjs; set SW_SITE=https://polymathlc.github.io/math
// so the QR codes point at the live site), and saves
// what a teacher would get from the print dialog:
//   <out>/<topic id>.pdf          A4, exactly as Chrome prints it
//   <out>/<topic id>.html         the document the preview window held
//   <out>/<topic id>-pN.png       each PDF page as a picture (needs pdftoppm)
//
// The bank is empty unless --bank <file.json> gives one ([{ pub, key }]), so
// the problem sums are the topic's four Polymath built-ins — the same sheet a
// teacher gets for a topic their bank has no questions filed under yet.
//
//   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs CHROMIUM_PATH=/usr/bin/google-chrome \
//     node tools/syllabus-worksheets-preview.mjs [--out DIR] [--term P5:1] [--bank bank.json] [topic ids…]
//
// With no ids it previews every topic of P5 whose module exists. --term P5:1
// also prints that whole term as one document (<out>/P5-term-1.pdf).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { repo, loadChromium, chromePath, routeAll, seedOf, boot, openSylws, openTopic, capturePopup, QR_IS_REAL } from './syllabus-worksheets-harness.mjs';

const args = process.argv.slice(2);
const take = flag => { const i = args.indexOf(flag); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const OUT = take('--out') || '/home/user/math-previews';
const TERM = take('--term');
const BANK = take('--bank');
const ids = args.slice();
fs.mkdirSync(OUT, { recursive: true });

const eng = await import(pathToFileURL(path.join(repo, 'syllabus-worksheets.js')).href);
const topics = ids.length
  ? ids.map(id => eng.swTopicById(id)).filter(Boolean)
  : eng.swLevel('P5').topics.filter(m => fs.existsSync(path.join(repo, m.module)));
const bank = BANK ? JSON.parse(fs.readFileSync(BANK, 'utf8')) : [];

const chromium = await loadChromium();
const browser = await chromium.launch({ headless: true, executablePath: chromePath(), args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1360, height: 950 } });
await routeAll(context);
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('dialog', d => d.accept());
await boot(page, seedOf({ bank }));
await openSylws(page);

let pdftoppm = true;
try { execFileSync('pdftoppm', ['-v'], { stdio: 'ignore' }); } catch (_) { pdftoppm = false; }
async function save(popup, name) {
  const htmlOut = path.join(OUT, name + '.html');
  fs.writeFileSync(htmlOut, await popup.content());
  const pdfOut = path.join(OUT, name + '.pdf');
  await popup.emulateMedia({ media: 'print' });
  await popup.pdf({ path: pdfOut, format: 'A4', printBackground: true, preferCSSPageSize: true });
  let pngs = [];
  if (pdftoppm) {
    for (const f of fs.readdirSync(OUT)) if (f.startsWith(name + '-p') && f.endsWith('.png')) fs.unlinkSync(path.join(OUT, f));
    execFileSync('pdftoppm', ['-png', '-r', '70', pdfOut, path.join(OUT, name + '-p')]);
    pngs = fs.readdirSync(OUT).filter(f => f.startsWith(name + '-p') && f.endsWith('.png')).sort();
  }
  await popup.close();
  return { pdf: pdfOut, html: htmlOut, pngs };
}

const report = [];
for (const meta of topics) {
  if (meta.level !== 'P5') await page.evaluate(lv => window.swSetLevel(lv), meta.level);
  await openTopic(page, meta.id);
  const broken = await page.$('#swPanel .swp-error');
  if (broken) { report.push({ id: meta.id, error: (await broken.innerText()).trim() }); continue; }
  // Wait for the panel's QR (it is what the print will carry too).
  await page.waitForFunction(() => { const q = document.getElementById('swQr'); return q && !q.querySelector('.spinner'); }, null, { timeout: 15000 }).catch(() => {});
  const popup = await capturePopup(page, () => page.evaluate(id => window.swPrintTopic(id, false), meta.id));
  const out = await save(popup, meta.id);
  const pages = out.pngs.length;
  report.push({ id: meta.id, pdf: out.pdf, pages });
}
if (TERM) {
  const [lv, t] = TERM.split(':');
  await page.evaluate(l => window.swSetLevel(l), lv);
  await page.waitForTimeout(1500);
  const popup = await capturePopup(page, () => page.evaluate(([l, n]) => window.swPrintTerm(l, n), [lv, Number(t)]));
  const out = await save(popup, `${lv}-term-${t}`);
  report.push({ id: `${lv} term ${t}`, pdf: out.pdf, pages: out.pngs.length });
}
await browser.close();
console.log(JSON.stringify({ qr: QR_IS_REAL ? 'real' : 'placeholder (install qrcode-generator to /tmp/swqr)', pageErrors: errors.slice(0, 10), report }, null, 1));
