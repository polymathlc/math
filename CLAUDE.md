# CLAUDE.md

Guidance for Claude when working in this repo.

## 🚫 Secondary 1 questions are hidden (v1.134.0, 2 Jan 2027)

- Zhi Kai: "For the /trainer, do not show [Sec 1] questions. And in CER and Tutor, whatever app that involves [Sec 1] question, do not show [Sec 1] questions anymore. Hide them."
- **A second row in `syllabus-hide.js`** (`key: 'sec1'`, `isLevel: true`), beside Speed, so it is applied at every door Speed is: the bank, vetting, practice, worksheets, the games, PSLE Papers. It goes by the question's LEVEL label (`levelRe`), an `S1.` objective or a "Sec 1 …" topic label; never by the words of the question. Nothing is deleted: 👁 View hidden lists them and ↩ Show this one brings one back.
- **Bring Sec 1 back**: `enabled: false` on that row and bump the import's `?v=` in index.html AND game.html.
- The same rule for the Science bank is `sec1.cjs` / `sec1.js` in cer, tutor and anskey.
- Run `node --test tools/syllabus-hide-tests.mjs` and `tools/syllabus-hide-browser.mjs`.

## 🧠 What Mr Chung taught ChungGPT, in `askOpenAi` and `askKimi` (2 Jan 2027)

- Zhi Kai: the trainer "should be for all apps whether generating answers, marking, live help, /tutor, /paper /cer all implement". The Science portal, Study Buddy and Papers send `taught: { app, use: 'answer'|'help'|'mark', subject, topic, text }`; `functions/taught.cjs` (BYTE FOR BYTE polymathlc/cer `trainer-function/functions/taught.cjs`, change it there first) reads `onlineSettings/trainer/private/taught` and the words go in as one more system message. **No browser ever holds them**: never return them, log them or put them in code (cer is public).
- Nothing taught, a topic not switched on, or not read within 0.6 s = the request is byte for byte what it was. `tools/ai-provider-tests.mjs` pins that. Maths has no lessons yet; the document is by subject, so it can join.
- `engine: 'gemini'` with `taught` runs the Gemini backup HERE, because the apps' own Gemini runs in the browser. `{ untaught: true }` tells the page to ask its own Gemini as always. Same daily allowance as ChatGPT.

## The premium look of Science and Math: `arcade-ui.css` (22 Dec 2026)

- Zhi Kai: "improve UI, make everything sleek and minimalist but premium". The navy menu, dotted canvas, yellow buttons and thick button ledges are gone.
- `arcade-ui.css` is the SAME FILE in polymathlc/cer and polymathlc/math: change both together and bump `arcade-ui.css?v=` (now 3) in both `index.html` files and `tools/interface-studio-tests.mjs`. Math green `#1F6B45`, also in this app's `:root`.
- White menu and cards, 1px `#E5E9EE` lines, one filled button (`.btn-primary`) per card. Menu colours are the `--side-*` variables, so a game's dark theme (`nova-protocol`) swaps them instead of fighting the rules.

## 📸 Mark a worksheet — a pupil photographs the paper, the cloud marks every question (v1.130.0)

`functions/worksheet-scan-core.js` (pure: `SCAN_LIMITS`, `cleanBox`, `splitMarks`, `startPlan`, `nextAfter`,
`readPrompt`, `cleanRead`, `markPrompt`, `cleanMark`, `mcqResult`, `finishResult`, `adjustResult`, `totalsOf`,
`publicJob`, …), `functions/worksheet-scan.js` (`createWorksheetScan(deps)` → begin / page / start / get / nudge /
list / adjust / remove / runStep / onWrite), the exports `worksheetScanBegin|Page|Start|Get|List|Adjust|Delete|Nudge`
and the Firestore trigger `worksheetScanWorker` in `functions/index.js`; in the browser `worksheet-scan.js` (pure:
overlays, report model, tables, answer key, CSV, print document), `worksheet-scan.css`, `page-fix.js` (BYTE FOR BYTE
polymathlc/cer `test/page-fix.js` — flatten + deskew; copy fixes across) and in `index.html` the block
`📸 WORKSHEET SCAN` (`wscan*`), `#page-wscan`, the 🧾 **Mark a worksheet** nav item, 📸 Mark my paper on a My
Worksheets card and 📸 Mark my whole paper on the overview page.

Zhi Kai (2026-12-17): pupils photograph a paper worksheet; the system finds each question, marks the working and the
answer, and gives a report with marks, each question's details and the answer key, with the marks drawn on the photos.
The /test pipeline in polymathlc/cer was the starting point.
- **The job is `mathWorksheetScans/{id}`, read and written by the ADMIN SDK only** (the browser goes through the
  callables), so there is NO rules change — `firestore.rules` is shared with Science. Photos are
  `math-scans/{uid}/{id}/page-N-*.jpg` with download-token URLs.
- **Each page is saved the moment it is taken** (`worksheetScanPage`), so a dropped connection loses one photo, never
  the pile. A retake replaces the file; nothing changes while a run is marking.
- **The run carries on with the browser closed**: ONE step per write (read a page → mark 4 questions → finish), and
  every write wakes `worksheetScanWorker` for the next step. A step is CLAIMED by `seq` in a transaction, so two events
  never run it twice. No Cloud Tasks (the CI account cannot create queues — the rapid-import deploy fails on that).
- **If the trigger is late or missing, the open page carries the run**: a queued step older than 45 s reads `stale`
  and the page calls `worksheetScanNudge`, which runs the same claimed step. `get` re-queues only a RUNNING step that
  died (8 min); it must NOT re-queue a queued one — that reset the clock on every look, hid the staleness from the page
  and failed the run after three looks (caught by the browser harness).
- **The reader never sees the answers**; the marker gets the key, the guide and the marks split. An MCQ is marked in
  CODE against `correctOption`. Marks: MCQ / 1-mark all answer, otherwise 1 answer mark + the rest for working; the
  marker can never give more than the allocation. A question on two photos is joined (`sightingsOf`).
- **Answers are revealed only when the run is done** (`reveal`: key, guide, key image, video, apps). Each marked
  question is recorded as a `mathPerformanceAttempts` row (`via: "worksheet-scan"`) for a pupil, never for staff.
- **Overlays** (`overlayShapes`): a frame and a score badge per question, a dashed working box with its marks, a tick
  or cross with the answer marks, drawn on the question's FIRST page (later pages say "(cont.)"). Boxes are
  [ymin, xmin, ymax, xmax] 0–1000 of the photo AS SAVED (after page-fix), so they line up.
- **A teacher can change a mark** (`adjust`, admin only); the totals follow and a re-mark keeps it.
- **Allowance**: pupils 8 runs a Singapore day, staff 120 (`scanDay` / `scanCount` on `serverStats/progress`), charged
  once per run.
- A change under `functions/` **needs the functions deploy** the merge triggers.
- Run `node --test tools/worksheet-scan-tests.mjs`, `node --test tools/page-fix-tests.mjs` and
  `PLAYWRIGHT_MODULE=… node tools/worksheet-scan-browser.mjs [shots dir]` (the REAL page with Firebase stand-ins and
  the REAL server factory behind the callables; trigger on, browser closed, no trigger, teacher, phone).
  CI: `.github/workflows/worksheet-scan.yml`.

## 🗺️ Syllabus Worksheets — the MOE syllabus in teaching order (v1.126.0)

`syllabus-worksheets.js` (pure ES module: `SW_LEVELS`, `SW_LEVEL_ORDER`, `swTerms`, `swTopicById`, `swValidateTopic`,
`swDrillItems`, `swDaySeed`, `swMatchBank`, `swMatchScore`, `swDefaultPick`, `swBuiltInDoc`, `swNotesSectionHtml`,
`swDrillSectionHtml`, `swDrillAnswersHtml`, `swSumsIntroHtml`, `swPrintCss`, …), `syllabus-kit.js` (the helpers every
topic's drill imports: `swRng`, `swInt`, `swFrac`, `swFmt`, `swMoney`, `swWords`, `swParse`, …), one module per topic in
`syllabus-topics/<level>/<nn>-<slug>.js` (notes, a seeded drill generator, four built-in problem sums), one interactive
concept app per topic in `concept-apps/<level>/<nn>-<slug>.html`, `syllabus-worksheets.css` (the page, `swp-*`), and in
`index.html` the block `🗺️ SYLLABUS WORKSHEETS` … `🗺️ END SYLLABUS WORKSHEETS` (`swOnNavigate`, `swRender`, `swPrintTopic`,
`swPrintTerm`, `swFileBuiltIns`, …), `#page-sylws` and the 🗺️ **Syllabus Worksheets** nav item (admin + employee).

Zhi Kai (2026-12-13): worksheets that follow the MOE syllabus in the order it is taught, each with a NOTES section whose
QR opens an interactive app for the concepts, a DRILL section and PROBLEM SUMS from this app's own bank. P5 first, then
P6, then P4.
- **The timeline** is the MOE 2021 syllabus (the same objective ids as `MOE_SYLLABUS`) ordered by the schools' 2025–26
  schemes of work (Tampines North, Henry Park). The SYLLABUS decides a topic's level, the school calendar its position
  (Ratio and Average stay in P5 with a note that many schools teach them in P6). Every P4–P6 objective except Speed is on
  it exactly once (`P5.FR.2.6` twice on purpose); Speed has no topic. Topic and built-in ids are PERMANENT — append only.
- **A level is `ready: false` until its apps and modules are built**; the page shows its timeline greyed "coming next".
- **Built so far**: every level is ready. **v1.129.0 re-levelled the timeline to MOE's 2021 syllabus** (CPDD, "Mathematics
  Syllabus Primary One to Six", updated 2023 — the one P4–P6 are taught and examined on): Ratio and Average moved P5 → P6
  (`p6-10-ratio`, one topic for all of P6 Ratio; `p6-11-average`), Pie Charts and Nets moved P6 → P4 (`p4-15-pie-charts`,
  fractions only — no degrees or %; `p4-16-nets`), P4 Angles lost turns and the 8-point compass, P4 Time (24-hour clock)
  is P3 now. P5 13 topics, P6 8, P4 15. The order follows Tampines North's 2026 schemes of work.
- **`SW_RETIRED`** lists the topics taken off the timeline (`p5-14`, `p5-15`, `p6-02`, `p6-07`, `p6-08`, `p4-13`). Their
  files STAY so a QR on an old print still opens; ids are never reused. **`SW_OLD_SYLLABUS_LOS`** maps the old-level
  objective ids the `MOE_SYLLABUS` tree still carries to their 2021 home; a topic's **`alsoLos`** lets bank questions
  filed under the old ids match (no level penalty). The 2021 ids were APPENDED to the tree (P6.RAT.1.3–1.9, P6.DA,
  P4.DRI.1.4–1.5, P4.GEO.4.1–4.4). The 📐 map itself is still the old tree — a full 2021 re-levelling of it is separate.
- **A topic's place is `meta.pos`** (its index in teaching order), never its id number: `p6-10-ratio` is P6 Topic 2.
- **The drill has working space** (Zhi Kai, 2026-12-13): `swDrillPagesHtml` prints each question in its own box with a
  dotted working area and an answer box, 6 on the first sheet then 8 a sheet (3 sheets for 20). **Every drill has an
  app**: `concept-apps/drill.html?t=<id>&s=<seed>` (`swDrillAppUrl`, QR on the first drill sheet) shows the SAME 20
  questions, marks typed answers (right / almost / wrong / pupil self-marks words), hints on a first miss, keeps
  progress on the device. Every drill item carries **`w`**, one line of working the app shows (the tests require it). A new level's apps
  and modules follow the same contract; flip `ready: true` and update the browser harness's timeline scenario.
- **A topic module keeps the contract `swValidateTopic` checks** (notes.big/learn/keyIdeas/example/vocab/watchOut,
  `drill.make(seed)` repeatable and ≥ 20 items, exactly four `problemSums` `sw27_<lv>_<nn>_qN` with 2–5 marks, bank
  notation, objectives at the topic's level, no speed). The page imports each module lazily and a module that fails
  to load or validate is shown as ⚠ and cannot be printed.
- **Problem sums are BANK questions first**: `swMatchBank` scores 3 per objective of the topic the question is filed
  under, +1 for a topic label naming it, −2 when filed at another level; MCQs, bare sums (< 25 characters) and anything
  `syllabusHideQ` hides are never offered. `swDefaultPick` ticks 6, bank first, the built-ins top up. The sheet prints
  the ticked ones easy → hard (fewer marks first). The teacher's ticks are the final word.
- **The print is the ONE worksheet printer**: `wsBuildDocumentHtml` gained `opts.preSections` (whole-page sections
  before the questions: notes, drill), `opts.postSections` (after the answer key: drill answers), `opts.extraCss`
  (`swPrintCss`) and, on the paper path, `g.covers` (several whole-page sections in front of a group). All four are
  absent from every other print, which is byte-for-byte unchanged. Order: Big M cover → 📘 notes (+ app QR 32 mm and its
  short address) → ⚡ drill (20, one page, time and score boxes, drill code) → 🧠 problem sums (header + band) → 🔑 answer
  key → 🔑 drill answers. The drill is seeded per topic per day (`swDaySeed`); ↻ New drill moves it on.
- **🖨️ Print whole term is ONE document** through the paper path: one group per ready topic (`covers: [notes, drill]`,
  a lead band, its sums), numbered `<topic>.<n>` so the single answer key reads unambiguously; every topic's drill
  answers follow. A topic not ready is left out and the toast says how many.
- **The QR points at the concept app on the site that printed the sheet** (`swAppUrl(meta, location.href)`), so
  github.io and polymathlc.com.sg prints each open their own copy. The apps are static pages: no sign-in, no network.
- **📥 File built-in sums into Vetting** (a topic, or every ready topic of a level) goes through `saveVettingDoc` and
  skips any id already in the bank or Vetting (hidden lists included) — a teacher's edit is never overwritten.
- Run `node --test tools/syllabus-worksheets-tests.mjs` and
  `PLAYWRIGHT_MODULE=… node tools/syllabus-worksheets-browser.mjs` (the REAL page, Firebase stand-ins; computer and
  phone). CI: `.github/workflows/syllabus-worksheets.yml`. **Previews for the owner**:
  `PLAYWRIGHT_MODULE=… CHROMIUM_PATH=… node tools/syllabus-worksheets-preview.mjs [--out DIR] [--term P5:1] [ids…]`
  prints each topic through the real page to PDF + HTML (+ PNG per page with pdftoppm); install `qrcode-generator` to
  `/tmp/swqr` (or set `QRCODE_JS`) so the QR is real.
- Bump `SW_ENGINE_MODULE` / `SW_TOPIC_VERSION` (the `?v=` on the engine and every topic import) with APP_VERSION.

## 🧪 Question Checker — every question, three checks, one table (v1.125.0)

`question-checker.js` (pure ES module: `qckRules`, `qckArithmetic`, `qckEvaluate`, `qckNormaliseExpr`,
`qckVerdict`, `qckReason`, `qckFilterMatch`, `qckSortRows`, `qckTally`, `qckCsv`, `qckStoreClean`,
`qckStoreEntry`, `qckConsensus`, …) + `question-checker.css`, and in `index.html` the block
`🧪 QUESTION CHECKER` … `🧪 END QUESTION CHECKER` (`renderQuestionCheckerPage`, `qckScope`, `qckRowOf`,
`qckRun`, `qckCheckOne`, `qckKeepLight`, `qckUseAnswer`, `qckWire`), `#page-qcheck` and the 🧪 nav item
(admin + employee). Zhi Kai asked for "a really solid question checker with a table showing the status of
each question checked … whether the question makes sense and work out the question".

- **Three layers, one status** (`qckVerdict`): 📏 **rules** run instantly on EVERY question in scope (no AI);
  🚦 **makes sense** is `aicRunCheck` — the SAME check as the vetting card and the editor; 🧮 **worked out**
  is `akcCheckQuestion` + `akcCompare` — ChatGPT and Gemini solve it separately, compared with the key.
  Red if anything is red, amber if anything is amber, green only when every layer asked for answered.
- **The arithmetic re-work (`qckArithmetic`) reads only what it can read COMPLETELY**: digits, operators,
  brackets, known units, `a% of b`, mixed numbers, "1 200" thousands. A piece with any other word
  ("3 units", "Total", "r 1"), two different units, a compound quantity ("2 h 30 min"), ≈ / about /
  rounded, or a ratio is skipped, and a skipped piece BREAKS the chain ("12 = 3 units = 36" never compares
  12 with 36). A false alarm costs the whole table its trust — keep every rule erring towards silence and
  add a "never flags" case to the tests for every new rule.
- **Nothing in a question changes without a press.** ✍️ Use this answer (both engines agree on an answer
  that is not the key) is behind a confirm. The only automatic write is the 🚦 light (toggle, default on):
  a vetting draft through `saveVettingDoc`, a bank question as a MERGE of `aiChecks` alone into
  `mathQuestionKeys/{id}` (the admin-only half) — never the public doc.
- **The two-engine result lives on the device** (`QCK_STORE_KEY`, newest `QCK_STORE_MAX`), signed with
  `aicSig`; an edited question shows 🔘 Changed since. No new Firestore collection (rules are shared).
- **Out of the syllabus is out of the checker**: `qckVisible` asks `syllabusHideQ` when it exists.
- **A run stops at the first outage** (the sense check walks every engine, so its outage is everyone's).
- Run `node --test tools/question-checker-tests.mjs` and
  `PLAYWRIGHT_MODULE=… node tools/question-checker-browser.mjs` (the REAL page, Firebase stand-ins, a
  scripted AI; computer and phone). CI: `.github/workflows/question-checker.yml`.

## 🚀 Term 1 Starter Pack — 5 problem sums a level, apps, drills, print (v1.124.0)

`term-starter.js` (pure ES module: `TS_LEVELS`, `TS_HEURISTICS`, `TS_DRILLS`, `TS_SPOTTER`, `tsDrillItems`,
`tsCheckAnswer`, `tsBankDoc`, `tsAppHtml`, `tsWorkingMm`, …), the page `term-starter.html` (🚀 **Term 1 Starter**
in the sidebar, every role, opens in a new tab), and in `index.html` the block `🚀 TERM 1 STARTER`
(`termStarterToVetting`, `#vettingTermStarterBtn` on 📋 Vetting).

Zhi Kai (2026-12-11): five problem sums per level from what is taught in Term 1, in his worksheet style,
focused on problem sums and heuristics, with drills and apps. The /online portal's worksheet PDFs live in
Firebase and could not be read from a session, so the style is Math Practice's own printer.
- **ONE source of truth.** The page, the Vetting button and the tests all read `term-starter.js`. Question ids
  (`ts27_p3_q2`) are permanent — they become bank doc ids, so a second press never mints copies. Append only.
- **Wording is the bank's plain-text notation** (`\n`, `3/4`, `1 1/6`); no `_x`/`^x`; never speed words.
- **Each question's app** is `tsAppHtml(q)`: a self-contained page for the sealed explanation-app frame (no
  network, no `<img>`): 👣 step player (bar models, tables, flows, sequences, pies, ribbons, number lines),
  🧪 a toy per question (`tinker.type` → a function in `tsAppRuntime`'s `play` map) and 💡 the heuristic.
- **🚀 Term 1 starter on Vetting** files the 30 through `saveVettingDoc` (never straight to the bank), skips any
  id already in the bank OR vetting (a teacher's edit is never overwritten), app cleaned by ExplanationApps.
- **Print** copies `wsPrintCss`'s rules scoped to `#printRoot`, the Big M cover via `WorksheetCover.render`, the
  green-ruled header and the copyright `<tfoot>`. A printed question shows only its number, never its heuristic;
  the answer key names the heuristic and the working. Drill sheets are seeded (sheet code on the answer page).
- Run `node --test tools/term-starter-tests.mjs` (re-works all 30 answers and every drill from scratch) and
  `PLAYWRIGHT_MODULE=… node tools/term-starter-browser.mjs` (CI: `.github/workflows/term-starter.yml`).
- Bump `?v=` on the page's module import, its explanation-apps tag and `TERM_STARTER_MODULE` with APP_VERSION.

## 🚫 Speed is out of the syllabus — hidden everywhere, deleted nowhere (v1.123.0)

`syllabus-hide.js` (pure ES module: `SYLLABUS_HIDDEN_TOPICS`, `syllabusHideReason`, `syllabusHidden`,
`syllabusPartition`, `syllabusPruneTree`, `syllabusPromptRule`, …) is the ONE rule for what is hidden, and in
`index.html` the block `🚫 OUT OF SYLLABUS` (`syllabusSweep`, `syllabusHideQ`, `syllabusVisible`,
`_syllabusHiddenBank` / `_syllabusHiddenVetting`, `syllabusOpenHidden`, `syllabusShowOne`, `syllabusRehideOne`),
`#bankHiddenNote` / `#vetHiddenNote` and `#syllabusHiddenOverlay`. `game.html` imports the same rule.

Zhi Kai (2026-12-11): Speed is no longer in the syllabus, so every speed question is hidden and appears nowhere,
and any speed question added later is hidden too.
- **A speed question is ANY of**: a `P6.RS.*` objective (P5.RS is RATE and stays), a Speed / Distance-and-time
  topic, concept or `psle.topic` label, or the WORDING (title + text/table blocks; never MCQ options): "speed",
  a number with km/h · m/s · m/min · cm/s, or a speed written out. The wording rule is what catches an untagged
  Rapid add / PDF / hand-typed question.
- **Nothing is deleted or rewritten.** Questions stay in Firestore; the app sets them aside at load. A pupil's
  `loadBank` drops one before the release / foundation gates; an author's load merges keys and then sweeps.
- **`syllabusSweep()` runs at every door**: end of `loadBank` / `loadVettingList`, `navigateTo`,
  `updateVettingBadge` (every route that adds a vetting card repaints it), `renderBank`. On top of that the pupil
  feed (`_studentFeedCandidates`), the game pools (`_tcgQuizPool`, both `getBank`s), `psleIndexPool` and
  `wsQuestionById` (a saved sheet prints without it) filter. A weakness question the AI writes on speed is refused.
- **The built-in set**: `TCG_QUIZ_ALL` is the written list; ids are stamped over ALL of it, THEN `TCG_QUIZ` is the
  filtered view every reader uses. 📥 Import to bank takes each doc id from `_tcgQuizIndex(x)`, never the position.
- **The syllabus tree** is pruned before it is indexed (`SYL_HIDDEN_LO_IDS = syllabusPruneTree(MOE_SYLLABUS)`):
  no Speed on the 📐 map, the pickers, ✨ Suggest, auto-filing or diagnostics; P5 "Rate and Speed" reads "Rate".
- **Reversible**: one false match → "↩ Show this one" in 👁 View hidden stores `syllabusShow: true` (public half,
  merge; `collectQuestion` carries it through an edit), "🚫 Hide again" removes it. The whole topic back →
  `enabled: false` on its row in `syllabus-hide.js` and bump the import's `?v=`.
- The reading prompts still name Speed as a topic example ON PURPOSE: a screenshot labelled Speed is hidden by rule 2.
- Run `node --test tools/syllabus-hide-tests.mjs` and `PLAYWRIGHT_MODULE=… node tools/syllabus-hide-browser.mjs`
  (CI: `.github/workflows/syllabus-hide.yml`).

## 🪪 The teacher billed as a pupil — the server checks its own records (v1.121.0)

Reported (2026-12-08) as Rapid add's amber card *Not read yet — this screenshot · ChatGPT daily allowance used up
(**120** calls a day on this account)* on the teacher's own account. 120 is the PUPIL cap: the token reached
`askOpenAi` with no `admin` claim and no verified allow-listed address, while the page still showed every admin tool
through `enterApp`'s `clientAdminFallback` (an email-and-password sign-in never verified, a claim wiped, a stale token).
PR #263 (v1.120.0) had also sat unmerged since 2026-12-04, so even a recognised admin was still on 3000.
- **`serverAllowanceRole(uid)`** (above `BACKUP_DAY_OFFSET_MS`) asks the server's own records when the token alone
  does not earn the owner allowance: `config/mathAdmin.uid` first, then the Auth user record's current claims and
  VERIFIED address (`roleFromUserRecord`). Cached per uid for 5 minutes; any failure answers null (old behaviour).
- **`backupAllowance(f, auth, serverRole)`** — the role can only RAISE an allowance; a pupil stays a pupil. A token
  that already says admin (`tokenIsOwner`) skips the lookup. A refusal's `details` now carries `owner` too.
- **The card says it in words** (`aiAllowanceMismatchNote`): a `daily-cap` refusal with `staff: false` shown to a page
  that believes it is admin/employee tells the teacher to sign back in with Google, naming the address.
- Tests: `node --test tools/ai-provider-tests.mjs` (the `recordsLookup` harness stubs Auth + Firestore).

## 🚦 "No AI engine could answer" on a traffic light — the admin allowance and the outage card (v1.120.0)

Reported (2026-12-04) as a vetting card reading *Couldn't finish the check: No AI engine could answer — ChatGPT
daily allowance used up · Gemini out of credit · Kimi not switched on*. Three separate causes, one in code:
- **ChatGPT's "daily allowance" is OUR cap, not OpenAI's.** `askOpenAi` counts per ACCOUNT, and every app in the
  family (Science portal's Red Light Fixer / PSLE key checker / Rapid add, Ans Key, Study Buddy, Scan, this app)
  spends the same teacher's `openAiCount`. Admins now get **`DAILY_OPENAI_ADMIN_CAP` / `DAILY_KIMI_ADMIN_CAP`
  (10000)** through `isOwnerAuth` (the `admin` claim or a VERIFIED `ADMIN_EMAILS` address) in `backupAllowance`;
  employees keep the 3000 staff cap and pupils 120. **Needs the functions deploy** (the merge runs it).
- **Gemini "out of credit"** is the `mathgen--app` prepaid balance (AI Studio → Billing). Not code.
- **Kimi "not switched on"** is the empty `MOONSHOT_API_KEY` secret. Not code.
- **The 🚦 card now reads the outage apart** (`_aicOutages`, `aicOutageOf`, `aicOutageHtml`): it says the question is
  fine and lists each engine with its fix through the shared `aiFailureHtml`. The editor's 🚦 lists the same fixes,
  and a **bulk check stops at the first outage** (`_aicBulk.outage`) instead of failing every question after it.
- Run `node --test tools/ai-provider-tests.mjs` and `node tools/vetting-traffic-light-tests.mjs`.

## ☑️ Picking questions across searches — then a practice or a worksheet (v1.119.0)

`bankOnlyPicked` / `_bankPick` / `_bankUnpick` / `_bankPickedQuestions` / `toggleBankPick(id, ev)` /
`_bankSelectionChanged` / `_qbSyncPicks` / `_bankSyncSelectAll` / `pickAllBankVisible` / `unpickAllBankVisible` /
`setBankOnlyPicked` / `_bankSuggestTitle` / `bankPicksToWorksheet` / `bankPicksToPractice` / `_renderBankPickBar` /
`_bankSyncPickSub` (search `☑️ PICKING QUESTIONS ACROSS SEARCHES`), `#bankSelectRow` (`#bankSelectAll`,
`#bankOnlyPicked`) and `#bankPickBar` on the Question Bank, `#wsOnlyPicked` on 📝 Create Worksheet.

Zhi Kai searches and filters the bank several times, ticking as he goes, then builds ONE practice or ONE
worksheet from everything ticked.
- **There is ONE selection: the builder's `wsSelectedIds` + `wsOrder`.** Searches, filters, sort and the
  list/grid switch only change what is SHOWN, never the picks. Tick order is print order.
- **"Shown" is always `_bankFilteredQuestions()`** (which also applies "Show selected only"). Select all
  (three-state, labelled with its count), ＋ Add all shown, − Untick shown and Shift-click ranges act on it only.
- **After any change call `_bankSelectionChanged()`**: it repaints ticks/badges in place (no list rebuild,
  thumbnails and scroll survive), except in "selected only", where it re-renders so an untick leaves the list.
- **The list row's checkbox click must NOT `preventDefault`** — a cancelled checkbox click restores the old
  state after the handler and undoes the repaint. Action buttons sit outside the pick targets.
- **The bar's 🔢 `#bankStartNumber` writes through to `#wsStartNumber`** and fires its events, so the two
  can never disagree; badges read `wsBuilderStart()`. The bar is not rebuilt while that box has focus.
- **📝 Create worksheet** ticks `#wsOnlyPicked`, offers a title from the shared level/topic/concept only into
  an EMPTY title box, and opens the builder. **✍️ Create practice** is `practiseCurrentWorksheet()`.
- The bar is sticky on a computer and in the flow on a phone (the phone's top bar wraps to two rows).
- Run `PLAYWRIGHT_MODULE=… node tools/bank-pick-browser.mjs` (CI: `.github/workflows/bank-picking.yml`).

## 🔢 Number from — a worksheet whose first question is not Question 1 (v1.118.0)

`WS_START_MAX` / `wsStartNumberClean` / `wsStartOf` / `wsNumberAt` / `wsNumberRangeText` / `wsBuilderStart` /
`wsSyncStartUi` / `qcOffsetPlan` / `qcPlanFirstNo` / `wseSyncStart` / `wseSetStart` (search `🔢 NUMBER FROM`),
`#wsStartNumber` under the extras on 📝 Create Worksheet and `#wseStartNumber` in the ✎ Questions drawer.

Zhi Kai prints a PORTION of work to slot into another worksheet, so the portion has to be numbered where it
lands: a sheet ending at Q20 is continued by one that starts at Q21.

- **One number, `startNumber`, the number the FIRST question prints as.** Nothing is stored per question, so
  reordering / adding / removing renumbers the sheet from that first number exactly as before. Saved on the
  worksheet doc only when it is not 1 (the drawer DELETES it at 1), so an ordinary sheet's doc is unchanged.
- **FAILS TO 1**: missing, empty, negative or junk is the ordinary sheet; capped at 999. A sheet saved before
  v1.118.0 prints byte-for-byte as it did.
- **Every number reads it — they must agree**: the printed chunk and the 🔑 answer key
  (`wsBuildDocumentHtml` → `wsNumberAt(i, startAt)`, `wsAnswerKeyHtml(questions, numbers, start)`), the 🧩
  related booklet (`qcRelatedDocumentOpts` shifts the plan with `qcOffsetPlan` BEFORE any ✗ / ✓ line is written,
  and the old hard-coded "Question 1" lines read `qcPlanFirstNo`), the 🎬 overview page (chips, `#wvq<n>` jump
  links, the reel's `no`), the builder's order badges and the drawer rows.
- **Reprints use the sheet's own value** (`openSavedWorksheet` → `po.startNumber = wsStartOf(ws)`); My Worksheets
  shows a `🔢 Q21–Q30` chip on such a sheet.
- **A paper's own `paper.numbers` still wins** (🗂️ Custom Paper, 🎓 PSLE export), so a booklet-numbered paper is
  never moved. **QR codes encode the question id, never its number**, so they need no change.
- Diagnostics do not use it (their marks record numbers off the printed questions as before).
- Run **`node tools/worksheet-start-number-tests.mjs`** (CI: `.github/workflows/worksheet-cover.yml`).

## 🧩 Explanation apps — shown to a pupil after their answer is marked (v1.117.0)

`explanation-apps.js` (classic script, `window.ExplanationApps`: `fromCode`, `fromFile`, `fromModelText`,
`clean`, `forPupil`, `problems`, `frameHtml`, `cardHtml`, `revealHtml`, `feedbackBlockHtml`, …), and in
`index.html` the block `🧩 EXPLANATION APPS` (`xaEditorSet` / `xaEditorCollect` / `xaShowReveal` / `xaReadFile` /
`xaRunAi` / `xaUseChartApp` / `xaWire`), `#xaField` in the question editor, `#xaRevealBlock` in the result, and
`cleanExplanationApps` in `functions/index.js`. The Maths twin of the Science portal's 🧩 Interactive app block.

- **A question FIELD, `q.explanationApps`** (up to 3 pages, 300 KB each, 600 KB together), never a block: blocks
  are printed, previewed, sent to the marker and copied into games, and an app is none of those.
- **It is in `QUESTION_KEY_FIELDS`** (the admin-only half), because an app that walks through the question ends
  on its answer. A pupil gets it ONLY from `markAttempt` / `markFromPhoto` (`markKnownQuestion`) and from
  `getWorksheetSolutions`, through `cleanExplanationApps` (id, title, html, height — never the brief or model).
  **A change there needs the functions deploy the merge triggers.** Its limits must equal the page's (tested).
- **Four ways in, one list**: ⌨ paste (a whole page, a piece of HTML, or bare JavaScript), 📂 upload an .html
  file (picker or dropped on the code box; a PDF/picture is refused by name), ✨ build with AI (the dependency
  chart's `qcAppPrompt` + `qcRequestApp`, told the question as it is in the editor now), 🧩 copy a chart's app.
- **One sealed frame everywhere**: `sandbox="allow-scripts"`, never `allow-same-origin`, inside a CSP that blocks
  every request (the four portals share one origin and the ChatGPT key in localStorage). The browser harness
  proves fetch and image beacons are blocked and the frame cannot read the page or its storage.
- Shown in `showResult` (after marking), 📸 Snap & Mark, the worksheet overview's solutions, and the admin
  preview. `hideResult` empties it, so the app stops with its result. State is `var` (`resetEditor` runs at
  module evaluation); the chart constants are only read at call time.
- `collectQuestion` carries the field; `resetEditor`, `loadQuestionIntoEditor` and `qcSpawnEditor` set it;
  `CPB_EDITOR_FIELDS` and the PSLE vetting save carry or drop it. QR printing of apps is not ported yet.
- Run `node --test tools/explanation-apps-tests.mjs` and
  `PLAYWRIGHT_MODULE=… node tools/explanation-apps-browser.mjs` (CI: `.github/workflows/explanation-apps.yml`).

## 🎓 PSLE export — question booklet, answer booklet, MCQ / open-ended, year by year (v1.122.0)

`psleExportCardHtml` / `psleExport(entries, title, choice)` / `_psle.exp` in `index.html`, and in `psle-math.js`
`PSLE_EXPORT_ONLY`, `PSLE_EXPORT_ORDERS`, `psleExportClean`, `psleExportFilter`, `psleExportCounts`,
`psleExportTitle`, plus `pslePrintPlan(entries, { order })`. The printer is `cpbBuildPsleDocumentHtml`.

- **Booklets**: ☑ Question booklet and ☑ Answer booklet (the answer one only for `canManageQuestions()`). Each
  ticked booklet prints with its OWN cover: the question booklet's usual covers, and `cpbAnswerBookletCover`
  ("ANSWER BOOKLET · TEACHER'S COPY", what is inside, marks) in front of the key. At least one stays ticked.
  `paper.questionBooklet === false` drops the questions; `paper.answerBooklet` gives the key a cover.
- **Questions**: All / MCQ only (Booklet A, `psleIsMcqEntry`) / Open-ended only (Booklet B + Paper 2).
- **Order** (only when the sheet spans 2+ years): MCQ first, then open-ended (the booklet layout) or Year by year
  (`byYear`: one section and `cpbYearCover` per year, MCQs first inside each, numbered per year; answer rows are
  labelled `PSLE <year> · …`). `psleExportClean` is the one door into the choice; answers never without the role.
- **Custom Paper passes none of these flags and prints exactly as before** (psle-paper-tests pins it).
- Run `node --test tools/psle-math-tests.mjs` and `node tools/psle-paper-tests.mjs`.

## 🎓 PSLE Papers — every past PSLE Maths paper by year and topic (v1.113.0)

`psle-math.js` (pure engine, ES module: `psleClean`, `psleDetect`, `psleBuildIndex`, `psleTrends`,
`pslePrintPlan`, `psleProgress`, `psleParseHash`, …) + `psle-math.css`, and in `index.html` the block
`🎓 PSLE MATH — THE PAPERS PAGE` … `🎓 END PSLE MATH` (`renderPslePage`, `psleWrite`, `psleAutoFile`,
`psleImportFiles`, `psleExport`, `psleStartExam`, the timer), `#page-psle`, the 🎓 **PSLE Papers** nav item
(every role; employees are redirected as usual), `#psleOverlay` / `#psleEditOverlay` / `#psleFileOverlay` and
the `#psleTimer` pill. The Mathematics twin of the Science portal's 🎓 PSLE Papers / Science PSLE pages
(polymathlc/cer, `SCIENCE PSLE — THE SIMPLE VIEW`).

- **A PSLE question is a BANK question carrying `q.psle`** = `{ year, paper: "P1A"|"P1B"|"P2", n, marks,
  diff?, topic?, marksGuess? }`, always read through `psleClean`. It is NOT a settings document: the Science
  app keeps its papers in `users/{admin}/settings/paperData` in the same Firebase project under the same admin
  uid, so writing that id here would wipe the Science papers (the novaArt lesson), and a new id would need a
  whole-project rules deploy. `psle` is printed on the paper, so it lives on the PUBLIC half and every pupil's
  browser builds the page from the bank it already loads.
- **`psleWrite` is the ONE write**: a `{ psle }` MERGE on `mathQuestions/{id}` (never `saveQuestionDoc` — the
  key half is not in hand), or a whole `saveVettingDoc` for a vetting draft. `collectQuestion` carries `psle`
  through an editor save (from the bank OR vetting) — drop that and fixing a typo takes a question off its paper.
- **Loading a paper** (🛠 Manage, admin): the PDF is renamed `PSLE-<year>-<P1A|P1B|P2|ALL> — <name>.pdf`
  (`psleCanonicalFileName`) and handed to `startRapidJob(file, "P6", { release: "" })`. Both the browser route
  and the cloud worker keep `sourcePdf` and `sourceQuestionNumber`, so `psleDetect` files each question from
  its name and number. **Canonical names are filed on sight** (`psleAfterRapid` after each page,
  `psleAutoFile(true)` on page open); a name that merely mentions "PSLE 2019" is only PROPOSED and filed
  on ✓ File. No number → never filed; a slot already held → a conflict for a person to settle.
  A whole sitting (`ALL`): MCQs are Booklet A, the rest Booklet B, and a numbering restart starts Paper 2.
- Marks: printed `[n]` brackets win; otherwise Booklet A 1 (Q1–10) / 2, Booklet B 2, Paper 2 Q1–5 2 and
  4 for the rest **as a guess** (`marksGuess`, listed under ❓ marks to confirm).
- **📄 Export** prints through Custom Paper's exam layout (`wsBuildDocumentHtml` with `paper.psle`). It borrows
  `cpbMeta` for that ONE synchronous build and puts it back in `finally` — the teacher's own draft must not come
  back wearing "PSLE". One sitting keeps the paper's numbers; a mixed set is renumbered (Paper 2 restarts at 1).
- **📈 My progress** reads the pupil's own `mathPerformanceAttempts` in one read; the BEST attempt counts
  (right ≥ 0.95, the tracker's floor). **⏱ Exam clock** state is in sessionStorage (`mathPsleExam_v1`).
- Deep links: `#psle`, `#psle/2019`, `#psle/2019/p2`, `#psle/topic/circles`, `#psle/trends`; `psleRouteFromHash`
  runs after sign-in for admins and pupils, and the hash is cleared when the page is left.
- **No PSLE paper ships in this repo.** Questions only arrive through the importer or by filing bank questions.
- Run `node --test tools/psle-math-tests.mjs` and `PW=…/playwright/index.mjs node tools/psle-math-browser.mjs`
  (real styles + markup + the shipped block, synthetic questions, computer and phone). CI:
  `.github/workflows/psle-math.yml`.

### 📥 Adding questions — a whole PDF, or one screenshot per question (v1.114.0)

`psleAddCardHtml` / `psleImportFiles` (THE ONE DOOR) / `psleImportPdfs` / `psleImportShots` / `psleShotRun` /
`psleShotPump` / `pslePdfState` / `psleJobsHtml` / `psleTick` / `psleIndexPool`, and in `psle-math.js`
`psleFileKind`, `psleSplitFiles`, `psleImportTarget`, `psleTakenNumbers`, `psleNextNumber`, `psleShotNumbers`,
`psleShotMeta`, `psleSlotHolder`, `psleShotSummary`.

Reported as "the upload of PDF doesn't work". It did: the paper was read and filed, and the questions sat in
📋 Vetting while the page still said **No PSLE papers loaded yet**.
- **A teacher's page counts filed questions still in Vetting** (`psleIndexPool`), badged 📋 In Vetting, with a
  count in the hero and on each year. A pupil's index is the bank alone. Practice drops vetting entries and
  says so.
- **The progress is live and on the page** (`psleTick`, every second while anything runs). It shows the
  page being read, the questions in so far and a failure with `aiFailureHtml` plus ↻ Retry (a PDF resumes
  where it stopped). Before, it was painted once, 300 ms after the drop.
- **The pickers are visually hidden, never `hidden`**, and opened with `.click()`. The drop box is a button,
  a file dropped on ANY tab is imported rather than opened by the browser, and a paste works on 🛠 Manage.
- **A PDF named after its paper** ("PSLE 2019 Paper 2.pdf") is filed under that year and paper whatever the
  pickers say (`psleImportTarget`).
- **📸 Screenshots: one question each, numbered when QUEUED.** "Starting at Q7" gives 7, 8, 9… in the order
  added, never in finish order. The start defaults to the first gap (`psleNextNumber`, counting shots in
  flight), and the next batch carries on. Two are read at a time through `startRapidJob(file, "P6",
  { release: "", source })`. Each is filed through `psleWrite` the moment it lands. A picture holding several
  printed questions keeps their printed numbers. A clash is confirmed before reading and flagged after. A
  failure's red card is moved from Vetting onto this panel, which carries the ↻ Retry.
- Run `PDFJS_DIR=…/pdfjs-dist/build PLAYWRIGHT_MODULE=… node tools/psle-math-upload-browser.mjs`. It loads
  the REAL page with Firebase stand-ins, a scripted AI and a real two-page PDF.

### ✏️ Editing a PSLE question — and back to the paper exactly as it was left (v1.116.0)

`psleEditQuestion` (THE ONE DOOR) / `psleEditScopeIds` / `psleViewSnapshot` / `psleRestoreView` /
`psleReturnFromEditor` / `psleEditSaveVetting` / `psleEditBarSync` / `psleEditCtx` (search `✏️ EDITING A
PSLE QUESTION`), `#psleEditBar` above the editor, and the `psle` branch of `qEditLeave`.

Reported as "I can't edit the questions added to a year from the PSLE papers page". The row's ✏️ only
changed the paper details.
- **✏️ opens the real editor; 🏷️ is the paper-details dialog.** Every row, every filed screenshot card,
  and ✏️ **Edit the questions** on a sheet (starts at the first question).
- **The view is photographed BEFORE the editor opens**: tab, search, open year/topic and filters, list
  shown, expanded rows, every scroll. Save, Cancel and ↩ Back all go through `qEditLeave` → put back, row
  flashed, hash restored.
- **💾 Save & next / ◀ Save & previous walk the list the ✏️ was pressed in**, in the order shown. The
  snapshot rides from question to question, so stopping lands on the view the walk started from. The
  direction is set by a CAPTURE listener on `#saveQBtn` (only a bar click sets it; plain Save and Cancel
  reset it), and the walk rides on `qEditReturn` because the save resets the editor first.
- **A question still in 📋 Vetting is saved BACK to Vetting**, never approved by the save; the vetting
  doc's own fields are kept and `psle` stays on.
- `psleEditCtx` is `var`, cleared in `resetEditor` AND `loadQuestionIntoEditor` — left set, the next
  question saved anywhere would be written into vetting.
- Run `node --test tools/psle-math-tests.mjs` and the upload browser harness (three ✏️ scenarios).

## 🚦 Traffic lights on the vetting cards, and 🔍± sizes in the 👁 peek (v1.111.0)

`aicRunCheck` / `aicEntryFromResult` / `aicAppend` / `aicHistory` / `aicLightOf` / `aicCardHtml` /
`aicCheckVetting` / `aicCheckMany` / `aicQuickSave` / `vetVisibleList` / `editorAiChecks` (search
`TRAFFIC LIGHTS ON THE VETTING CARDS`), and `pvsDecorateDoc` / `pvsReset` (search `PICTURE SIZE, FROM A PREVIEW`).

- **ONE check.** The editor's 🚦 Check with AI and every vetting card's 🚦 go through `aicRunCheck(q)` —
  same prompt, same models, same verdict rules. It takes a question, not the editor.
- **Every check is kept** on `q.aiChecks` (oldest first, `AIC_KEEP` = 12), each signed with
  `mathImportSignature` of what it read; a light from before an edit shows as ⚪ *changed since*.
  The PDF worker's `q.autoCheck` is shown as the first light. `aiChecks` is on
  **`QUESTION_KEY_FIELDS`** — it names answers, so it lives in the admin-only half of the bank.
  The editor loads the history (`aicShowEditorLatest`) and `collectQuestion` carries it through Save.
- **✏️ Quick edit** fixes title / answer / working / MCQ key on the card and can add the teacher's
  own light (`kind: "manual"`), signed against the question AS SAVED. **💾 Save & 🚦 check** re-checks it.
- **Bulk:** 🚦 Check ticked / Check unchecked run `AIC_PAR` (2) at a time, ask first over 25, and can
  be stopped; the 🚦 filter (red / amber / green / changed / not checked) also scopes **Select all**.
  A check re-resolves the question by id when it returns and writes nothing if it has gone.
- **The 👁 peek's iframe is sandboxed without scripts**, so the serialised `pvsPreviewRun` never ran
  there and the peek had no picture pills. Ported from polymathlc/cer: the parent hangs − / + / Auto
  into the frame with `pvsDecorateDoc` on load, bound to its own `pvsStep` / `pvsReset`. **Auto deletes
  `block.scale`** (back to 100%). The size is saved when the peek closes (`pvsFlush`), as before.
- Run `node tools/vetting-traffic-light-tests.mjs` and
  `PLAYWRIGHT_MODULE=… node tools/vetting-traffic-light-browser.mjs` after touching any of it
  (`.github/workflows/vetting-traffic-lights.yml` runs both).

## 🕹️ Arcade dropdown in the sidebar — v1.110.0

- Every game (Character, Leaderboard, Dungeon, Aetherfall, Show/Hide game, Hades, Pirate Rift, Crew Defense)
  sits inside `#navArcade` / `#navArcadeList`, opened by the `#navArcadeToggle` button. New games go in there,
  never loose in `.sidebar-nav`. Closed by default; the open state is per device (`mathArcadeOpen_v1` in
  localStorage) and `navigateTo` calls `arcadeSyncOpen()` so it opens itself when a game page is active.
  The functions live in a small classic `<script>` right after `</nav>`, not in the app module.
- `button.nav-item` is reset to a transparent face: a bare `<button>` kept the browser's white button face
  under the sidebar's white text (Hades / Pirate Rift / Crew Defense were unreadable). Keep that reset.
- Employees never see the Arcade (`body.role-employee .nav-arcade { display: none !important; }`).

## 📲 Installable app (Polymath install kit v2.0.0) — v1.108.0

- **The offline page carries its icon inline (sw 2.0.1, kit v2.0.1).** `sw.js` answers page loads only, so an
  icon file beside `offline.html` could never arrive with no connection (it showed as a broken picture).
  The icon is a `data:` URI inside `offline.html`, `PRECACHE` is just the offline page, and `SW_VERSION`
  went to 2.0.1 so installed copies re-cache it. The browser harness now checks the icon shows offline.

`index.html` installs as **Polymath Math** ("Math" under the icon) on PC, Android and iPhone/iPad. It is
a Progressive Web App, not a store app. Only `index.html` carries the kit — `game.html`, `hades-game.html`
(and its own `hades-game.manifest.json`, which is a build record, not a web manifest), `grand-line.html`
and `pirate-rift.html` are left alone.

- **The files.** `manifest.webmanifest` (relative `id` / `start_url` / `scope` = `./`, so the same file
  works at `polymathlc.github.io/math/` and `polymathlc.com.sg/math/`), the icons in `assets/app-icons/`
  (192/512 `any`, 192/512 `maskable`, 180 `apple-touch-icon`, 32 favicon), `sw.js`, `offline.html`,
  `pwa-install.js`, and the head tags in `index.html` (manifest, theme-color `#FFFFFF`, favicon,
  apple-touch-icon, apple-mobile-web-app-*, the inline hiding rule, and the installer's `<script defer>`).
  All of it is copied in by the kit's `install-into.mjs` (app key `math`); the app's name, icon and
  accent (`#2E7D32`) come from the kit's app registry, so change them there, not here.
- **`pwa-install.js` is byte for byte the kit shared with every Polymath app** (polymathlc/cer carries
  copies in `student/` and `online/`, and every other Polymath app that has the kit carries its own).
  Change it in all of them together — never fork it here. Its `?v=` on the tag is the KIT version
  (`2.0.0`), not `APP_VERSION`. It is a classic deferred script, never `type=module`; it takes the app's
  name, key, icon, accent, worker and floating mode from the tag's `data-*` attributes.
- **`sw.js` never caches the app.** It answers only same-origin GET navigations, network first, and
  shows `offline.html` when the network fails; scripts, Firebase, Storage, videos, POSTs and other origins
  get no `respondWith`, so releases still reach phones through the `?v=` query strings. Its scope is this
  folder (`/math/`). Every Polymath app lives on one origin and so shares ONE Cache Storage: this worker
  uses its own prefix, **`polymath-math-shell-`**, and only ever creates or deletes caches with that
  prefix — never the Science portal's `polymath-app-shell-` or any other app's.
- **Controls start `data-pwa-hidden`** (the hiding rule is inline in the head, before the installer
  runs), the installer shows them, and hides them again inside the installed app and inside another
  page's frame. Pressing one uses the browser's own prompt where there is one (Chrome / Edge on a
  computer, Chrome on Android), sends other Android browsers to Chrome (Play Protect warns on their
  packages), and otherwise shows the steps for that browser (iPhone/iPad: Share → Add to Home Screen).
- **Where the control is:** `#pwaInstallBtn`, "📲 Install app", the last chip in the top bar's
  `.topbar-actions` (after 🙋 Consults), for every signed-in role — never inside an `admin-only` block.
  It wears the Consults chip's shape (`.icon-btn.install-chip`); under 680px it keeps the 📲 and drops
  the words. Beside that CSS is `body.arcade-ui .topbar { padding-right: 74px }` under 680px:
  arcade-ui.css's phone rule reset the bar's padding, the corner the subject switcher floats over came
  back, and the last chip in the row sat under the pill — keep it. The sign-in screen has no control of its own, so the kit's floating button (bottom right,
  `data-floating="auto"`) covers it; once signed in the top-bar chip is on screen and the floating one
  stands down. Nothing of this app's sits at the bottom right of the sign-in screen, so it needs no
  nudge. Do not move the chip into the sidebar footer or an admin group.
- Run **`node --test tools/pwa-install-tests.mjs`** and
  **`PW=/path/to/playwright/index.mjs node tools/pwa-install-browser.mjs`** after touching any of it
  (the browser check asks Chrome's DevTools whether the page is installable, checks the offline page,
  the Chrome and iPhone steps, the installed app and a framed page). `.github/workflows/installable-app.yml`
  runs both on every pull request that touches these files.

## 🙋 Consults — shared with Study Buddy, Ans Key and the Science portal (v1.107.0)

`consult-answer.js` / `consult-answer.css` are byte for byte polymathlc/tutor's (copy fixes across, never
re-derive); `consult-bridge.js` is byte for byte the Science portal's. The bridge loads the SAME gstatic
modular SDK files this app imports (the `sdk` passed to `ConsultBridge.attach` must match the imports), wraps
them in the compat shape consult-answer.js reads, sets `window.ConsultEnv` and paints `#consultLogBtn`:
the teacher (chungzhikai@gmail.com only — not every portal admin) gets the log of every call and question
from all four apps with 📝 Answer / Join / 🗑; a student gets a box to ask (text + optional photo, emailed
through Study Buddy's `studyBuddyConsult` endpoint) and every video answer. Anonymous guests get nothing.
Run `node --test tools/consult-bridge-tests.mjs` after touching any of it.


## Current AI defaults — v1.132.0 (2 Jan 2027)
- Zhi Kai: "update all chatgpt models to astra 6.3 except decision and image models. gemini update to latest neon
  models", with every student screen unchanged. GPT 6.3 Astra (`gpt-6.3-astra`, $8/$40 per million tokens) is the

**Since v1.133.0 ChatGPT is GPT-6.1 Sol again** (value test, 2 Jan 2027: same marks as GPT-6.3 Astra at about a quarter of the price); what is written here about Astra as the default is older.

  default text, vision and thinking model. `OPENAI_MODEL` in `functions/index.js` answers the pupils of EVERY Polymath
  app, so putting `gpt-6.1-sol` back there is the way back.
- Gemini is `gemini-4-neon` with `gemini-3.8-flash` behind it. Neon takes low / medium / high / xhigh, refuses
  `minimal` and `thinkingBudget`, ignores temperature and ALWAYS thinks: `AI_THINK_ROOM` is added to every output cap
  so the thinking never cuts the answer off.
- Measured on made-up pages first with cer's "Try a newer AI model" workflow (`tools/model-trial`). Do that again
  before the next model.
  The default provider order is OpenAI, Gemini, Kimi. The earlier stack notes
  below describe the history; they do not override this current policy.
- Browser text calls try the authenticated `askOpenAi` server route first.
  A browser key is optional. The server allows reviewed model overrides for
  teachers, while pupil calls retain the server default — except
  `OPENAI_LIGHT_MODELS` (`gpt-6-luna`), which ANY signed-in caller may name
  because it costs less than the default. The Science portal, Study Buddy and
  Ans Key send it for their light jobs only (topic picks, tag suggestions, the
  paper read at upload, grammar fixes); never add a model dearer than
  `OPENAI_MODEL` to that list.
- `askGemini` in `functions/index.js` now shares the same provider policy for
  grading, hints, photo matching and tutoring. Deploy the functions as well as
  the page; all three secrets are bound, and missing keys fall to the next engine.
- The online PDF worker also has Gemini and Kimi backups. Speech and image
  generation retain their specialist models; independent answer cross-checks
  deliberately request Gemini with `skipOpenAi`.
- Reasoning effort is low by default, high for extended-thinking requests.
  No temperature is sent to reasoning models. `exactOutputBudget: true` on
  `askOpenAi` preserves an explicit total completion-token ceiling.
- Run `node --test tools/ai-provider-tests.mjs` for provider routing checks.

## 🧑‍🏫 Staff are not pupils, and 🩺 a failure says WHY (v1.109.0)

Reported as a vetting list of red cards reading *"Couldn't read this screenshot … try a clearer
screenshot"* while no engine had looked at any of them: the teacher's own account had used the
**pupils'** 120-a-day ChatGPT allowance, Gemini's prepaid credits on `mathgen--app` were empty, and
`MOONSHOT_API_KEY` had never been set.

- **The server throttle asks who is calling** (`reserveBackupSlot(uid, slot, auth)`, `backupAllowance`,
  `isStaffAuth` in `functions/index.js`). Pupils keep `cap` / `interval` exactly as before. Staff —
  the `admin` claim, the `employee` claim, or a **verified** address on `ADMIN_EMAILS` /
  `EMPLOYEE_EMAILS` — get `staffCap` (`DAILY_OPENAI_STAFF_CAP` / `DAILY_KIMI_STAFF_CAP` 3000,
  `DAILY_OPENAI_IMAGE_STAFF_CAP` 1500) and `staffInterval: 0`: Rapid add reads two pages at once and
  files questions alongside, so the 1.5 s gap bounced every other call of the teacher's own import to
  the next engine. **Every call site passes `auth`** — one that does not throttles the teacher like a
  pupil, and the harness fails on it. A caller with no auth is a pupil (fail safe).
- **The day is Singapore's** (`backupDayKey`, `backupDayResetsAt`): it used to be the UTC day, which
  turned over at 8 am here. Refusals carry `details` — `reason` (`interval` / `daily-cap`), `engine`,
  `cap`, `used`, `staff`, `resetsAt`, `retryAfterMs` — and the message keeps the words "daily limit"
  because the sibling apps match on them.
- **The page waits out the interval** (`_aiServerCall`, `AI_INTERVAL_RETRIES`) instead of treating
  "one request at a time" as ChatGPT failing. A daily-cap refusal is NOT waited out.
- **An account that is OUT is not transient** (`AI_NOT_TRANSIENT_RE`, word for word on the page and
  the server): prepay / quota / spending cap / daily limit all answer 429 and must not be retried as busy.
- **`aiFailureReport(err)` reads a failure engine by engine** (🩺 WHY THE AI SAID NO, in the AI ENGINE
  block). `runTextEngines` now hangs `engineFailures` (engine, message, code, details) on its error;
  the report falls back to reading the `openai: … | gemini: … | kimi: …` sentence and walks `cause`,
  so a PDF's "Stopped at page 3" still reads as the engines inside it. Kinds: `daily-cap`, `billing`,
  `not-configured`, `key-refused`, `unsupported`, `busy`, `network`, `unreadable`. **Billing is
  matched before busy** — a prepay refusal is a 429. `outage` is true when no engine got as far as
  reading the input; **only then may a surface skip "try a clearer picture"** (`aiBlamesInput`).
  `aiFailureHtml` is the one rendering, shared by Rapid add's card and the answer key scanner's.
- **⚡ Rapid add's card** (`failRapidJob(jobId, err, extra)`, `rapidErrorCardHtml`,
  `rapidRetryStripHtml`): an outage is an AMBER card that names each engine's fix and never blames the
  screenshot; a real unreadable read stays red with the old advice. Both carry **↻ Retry**
  (`retryRapidJob`) and, with two or more, **↻ Retry all / Dismiss all**. A retry runs with the level
  and release date the job was QUEUED with. **A PDF resumes at the page it stopped on**
  (`_rapidExpandPdf(file, level, release, resume)`; `resume` = `startPage`, `pending` — the question
  held open across the break —, `previous`, `added`), back through the ONE PDF queue; pages already
  in vetting are not read or paid for again. A PDF page's failure is handed back to its paper
  (`{ failed, error }`) and leaves no card of its own — a page retried alone would publish half a
  question. A PDF that is too long or will not open offers no retry.
- Run `node --test tools/ai-provider-tests.mjs` and `node tools/rapid-pdf-tests.mjs` after touching
  any of it (CI runs both on every change to `index.html` or `functions/`). A change under
  `functions/` **needs a functions deploy** — the workflow does it on merge to main.
- **Not code:** an empty Gemini prepay balance is topped up in AI Studio (`ai.studio/projects` →
  mathgen--app → Billing); Kimi needs `MOONSHOT_API_KEY` set in Secret Manager (the deploy workflow
  only creates an EMPTY placeholder for a missing secret).

## Apps
- `index.html` — **"Math Practice"**, the whole product in one file: question authoring
  (block editor, AI build-from-screenshot, image crop / touch-up, vetting → bank),
  student practice, worksheets, an RPG layer (hero, Dungeon, leaderboard) and
  **🌌 Nova Protocol**, the collectible card game. Markup, CSS and the entire
  application JavaScript live in this one file (one `<script type="module">`).
  - Functions referenced from inline `onclick`/`on*` handlers MUST be assigned to
    `window` near the bottom of the module — the module has its own scope.
- `game.html` — the standalone RPG preview.
- `functions/` — Cloud Functions (marking, hints, XP, admin claims). Anything a
  student could otherwise forge lives here, not in the browser.
  - **`askOpenAi` is the whole family's BACKUP AI, and it is here because of
    where a key can safely live.** Every Polymath app answers through Gemini
    on the shared `mathgen--app` project, so when that project's billing cap
    is hit they all die at once and identically. ChatGPT is the second engine;
    the Science portal, the Scan app and the three other portals each carry a
    browser-side `askOpenAI` reading a key out of `localStorage`, which
    rescues the teacher's laptop and **no student's phone** — and a key cannot
    be shipped in those pages instead, because they are public static sites
    served to every student's browser. So the key is a Firebase secret
    (`OPENAI_API_KEY`) behind this callable, and a browser only ever asks.
    - **It needs `firebase functions:secrets:set OPENAI_API_KEY` and a deploy**
      before it answers. Until then it returns `failed-precondition`, named
      precisely so the calling app can tell "not set up yet" (a deploy) from
      "the key was refused" (a bill) — the apps print those as different
      sentences, and one that reported both as *AI error* would send the
      teacher looking in the wrong place.
    - **The guards are all here rather than in any page, because it is the
      centre's own OpenAI bill**: sign-in required, the model chosen
      SERVER-side (a client that could name a model could name an expensive
      one), the same image caps the marking call uses, `MIN_OPENAI_INTERVAL_MS`
      between calls and `DAILY_OPENAI_CAP` a day per account — for PUPILS; staff get their own
      allowance (see 🧑‍🏫 Staff are not pupils, v1.109.0).
    - **`reserveOpenAiSlot` uses its OWN fields** (`openAiDay` / `openAiCount`
      / `lastOpenAiAt`) on the server stats document. Sharing `dailyKey` /
      `dailyCount` with the marking cap would let a scanned paper spend a
      student's marking allowance, and they would be told they had finished
      for the day by a limit they had never reached.
    - The gap between calls is deliberately small (a scan sends its pages up
      in batches, back to back, and a 15-second interval would break a run of
      one paper); the DAILY cap is what actually bounds the bill.
    - `polymathlc/scan` calls it through `askOpenAiServer` — **ship a change to
      the argument shape in both repos together.**
  - **`askKimi` is the THIRD engine, and it is here for the same reason.**
    Gemini and ChatGPT are two suppliers on two bills, so the morning the
    Firebase project is capped AND the OpenAI balance is at zero used to
    leave every app in the family dead at once. Kimi (Moonshot AI) is a
    third company on a third bill.
    - **It needs `firebase functions:secrets:set MOONSHOT_API_KEY`** and a
      deploy, and until then it returns `failed-precondition` — named
      precisely, so an app in front of it says *the key is not switched on
      yet* rather than *AI error*.
    - **It is the ONE call here that takes the MODEL from the client**, which
      `askOpenAi` deliberately refuses. Moonshot renames its flagship with
      every release (`kimi-k2-…`, `kimi-k3-…`) and a teacher cannot redeploy a
      Cloud Function to follow it, so an id frozen here is a 404 on every call
      a few months from now with a fix nobody knows they need. What keeps it
      from being "a client naming an expensive model on the centre's bill" is
      **`KIMI_MODEL_RE`**: it can only ever be a Moonshot id, and anything
      else falls back to `KIMI_MODEL`.
    - **A PDF is refused by name.** A PDF is an OpenAI `file` part and
      Moonshot has no such part, so a request that silently lost its pages
      would come back fluent and about nothing at all.
    - **`reserveBackupSlot` is now the ONE throttle** and each engine passes
      its own field names (`openAiDay…` / `kimiDay…`). Sharing them would let
      a capped ChatGPT day silently close Kimi too — on exactly the day Kimi
      is the one engine still answering. `reserveOpenAiSlot` is kept as a thin
      wrapper so its call site is unchanged.
    - `AI_ENGINES` in `aiEngineConfig` gained `"kimi"`, or the shared setting
      would refuse the very engine the apps can now be switched to.
- `firestore.rules` / `storage.rules` — **the Firebase project is SHARED with the
  Science app (`polymathlc/cer`)**. Deploying either file replaces the rules for the
  WHOLE project; paste the Science app's rules into the marked section first.
  - They also carry the rules for the **Scan app** (`polymathlc/scan`), which has no
    rules file of its own — one shared file, one source of truth. Three blocks:
    `users/{uid}/scanMistakes` (a student's own mistake book), `scanPapers`
    (a worksheet made out of it, read by `cer/mistakes.html`) and
    `scan-mistakes/{uid}/…` in Storage (the cropped figures).
  - **`mail/{mailId}` is no longer admin-only on create**, and the widening is
    deliberately narrow: `mailToSelf()` lets a signed-in user enqueue a message
    **only to the address on their own token**, with no other fields on the
    document. That is what lets the Scan app email a student the link to their
    own worksheet without a backend. Reading the queue back stays admin-only —
    it is every address the centre has ever written to. Do not relax the `to`
    comparison: taking it off the token and onto the document is what would turn
    this into an open relay.

## Versioning convention — applies to EVERY change (do this every time)
1. **Bump the version.** Update `const APP_VERSION = 'vX.Y.Z'` (search `APP_VERSION`).
   Patch bump for fixes / small tweaks, minor bump for new features.
2. **Keep it visible.** The version renders in the sidebar footer for admins only.
   This is how the user confirms the latest build is actually deployed.
3. **Report it.** When summarising an update in chat, always state the new version
   number (e.g., "Shipped in **v1.12.0**").

The whole point: the user checks the version shown in the app's sidebar against the
number reported in chat to know whether the upload/deploy went through.

## Design convention — breathing space (applies to EVERY UI you build/touch)
- Give elements room to breathe: generous, consistent padding inside cards/banners,
  clear vertical spacing between title → description → meta → buttons, comfortable
  line-height. Never cram content edge-to-edge or stack lines tightly.
- Cards/banners are rounded rectangles constrained to a sensible max-width and
  centred — not a dense, full-bleed block.
- When the user says something is "too big/thick/messy", the fix is usually *more*
  whitespace and a tighter width, not shrinking fonts until it's cramped.
- Keep the spacing scale consistent across the whole app.

## MCQ options are NUMBERED — 1) 2) 3) 4) (v1.30.0)
Never A / B / C / D. `mcqLabel(i)` → `"1)"` (a label sitting inline with the
option text) and `mcqNumber(i)` → `"1"` (the round badges, and prose like
"option 2" where a bracket would read as a typo) are the only two places the
label is made — point new option UI at them rather than formatting an index.
- **The label is DERIVED from the option's position and never stored.**
  `q.correctOption` is the 0-based index it always was, so every MCQ already in
  the bank re-labelled itself with no migration and no document changed. Do not
  introduce a stored label — an answer key written as "B" in a saved doc is
  exactly what this avoids.
- **`functions/index.js` carries its own copy** and the two MUST agree: the
  student reads the option off the screen and then reads the marker's feedback
  about it ("you chose option 4, but the correct answer is 2) 48 m"). A change
  here **needs a functions deploy**, not just a page upload.
- **Every AI prompt lists options the same way** and asks for the option
  *number*, so a generated `expected` / marking guide matches what everyone
  sees. Existing AI-built questions may still hold a letter in `expected` —
  that is teacher-owned free text, and the authoritative answer everywhere is
  `correctOption`.
- The card game's trainer, 🌋 Orbital Siege, ⚔️ Nova Legends and the syllabus
  ▶ Try panel were already numbering their options; this brought the editor,
  practice, worksheets, the answer key, the overview page, vetting and the duel
  into line with them.

## The AI stack
The Science app (`polymathlc/cer`) and this app share ONE Firebase project
(`mathgen--app`), one App Check registration (reCAPTCHA v3) and one AI Logic
backend, so the model calls are byte-for-byte the same requests. Search
`AI ENGINE` for the block:
- **`AI_MODEL` and `AI_THINK_MIN` move TOGETHER, and `_thinkingConfigFor` picks
  the shape PER MODEL** (v1.32.0). How much a model may think is configured
  differently on either side of the 3.x line and the fallback list deliberately
  **spans** it: `gemini-2.5-flash` takes a numeric `thinkingBudget` and 400s on
  a named level; 3.x takes the named level and 400s on the budget.
  `gemini-3.7-flash` then narrowed the named scale again, **dropping the
  `"minimal"` that 3.5/3.6 accepted**, and `gemini-3.8-flash` keeps that
  narrower scale — both are `low` / `medium` / `high`, so the floor is
  `AI_THINK_MIN` (`"low"`). A level a model does not know is **not a worse
  answer, it is a failed call**, so building one config for the whole request
  would break whichever model it was not written for. The `-1` "think as much
  as you need" budget the regen/checker paths pass maps to `"high"`.
  **`functions/index.js` carries its own copy** of all of this and the two must
  agree — a change there **needs a functions deploy**, not just a page upload —
  and so do `game.html` and the three sibling repos (`cer`, `english`, `anskey`).
- `askGemini` / `askGeminiCached` — plain text calls, primary model only, so
  they take `AI_THINK_MIN` directly rather than going through the per-model shape.
- `askGeminiVision` — text + images/PDF, with model fallback and retry. This is
  the one that spans the 3.x line, so its config is built inside the loop.
- `_parseAIJson` / `_repairAIJson` — the TOLERANT parser. It handles the two
  opposite failures separately, and both are real:
  - **Too little.** `_repairAIJson` escapes unescaped inner quotes and raw
    newlines, closes an unterminated string, drops a dangling half-written key
    and balances brackets, so a TRUNCATED response still parses.
  - **Too much** (v1.29.1). A model asked for JSON often puts something AFTER
    the value — a second object, a stray closing ``` fence the leading-fence
    strip can't reach, a line of commentary — and `JSON.parse` then fails on the
    whole string with *"Unexpected non-whitespace character after JSON"* even
    though the value at the front is fine. `_jsonFirstValueEnd` finds where that
    first value closes (tracking strings, so a `{` inside one can't close it
    early) and the front is parsed alone. Repair cannot fix this: there is
    nothing missing.
  - `parseAIJson` / `repairAIJsonText` is a SECOND copy of the same pair, used by
    the question-building paths. A fix to one belongs in both — and in cer's copy.
- **A caller that can check its own results should not die on a parse error.**
  `sylSuggestLos` reads objective ids straight out of the raw text with a regex
  when the JSON is unreadable: every id is validated against `SYL_LO_BY_ID`
  anyway, so the fallback can only ever yield REAL objectives.
- `generateImageDataUrlGemini` — image generation / editing (a reference PNG makes
  it an edit).
- The optional **ChatGPT engine** (`openAiActive`, `askOpenAI`,
  `openAiGenerateImageDataUrl`) is admin-only and device-local: the key lives in
  `localStorage` on one machine. When active it goes FIRST and falls back to Gemini
  on any failure, so a student with no key is never affected.
- The optional **Kimi engine** (`kimiActive`, `askKimiEngine`, `askKimiServer`,
  `askKimiDirect`, `kimiListModels`) is the THIRD one, and it differs from
  ChatGPT here in one way that matters: **its real key is on the SERVER**
  (`askKimi` in `functions/`), so choosing it needs no key on the device at
  all — a key in this browser is only the route behind that one. It goes FIRST
  when chosen and falls back to Gemini on any failure, exactly as ChatGPT does,
  and `skipOpenAi` skips it too — that flag means "this caller wants real
  Gemini", which is what keeps 🔍 Answer key cross-check comparing two
  different models rather than one twice.
- **The Kimi model is a FIELD, not a constant.** Moonshot renames its flagship
  with every release, so an id hard-coded in this file is a 404 on every call a
  few months from now with nothing on screen to say the id is merely out of
  date. 🔄 **Load models** asks the account itself.
- **A REASONING MODEL IS A FAMILY, NOT ONE ID** (`OPENAI_REASONING_RE`,
  v1.65.0). ChatGPT runs on **`gpt-6-astra`** now, and gpt-5.x and gpt-6-astra
  want the same request SHAPE — `reasoning_effort` yes, `temperature` never.
  A gate written as `/^gpt-5/` therefore does not merely miss the newer model,
  it sends it a temperature it answers with a **400**: not a worse answer, no
  answer at all, on every call. `functions/index.js` carries its own copy for
  the server route and **that half needs a functions deploy**, not just a page
  upload — the two must move together or the browser and the server are
  answering on different models.
- **A DEFAULT NOBODY CHOSE IS NOT A CHOICE** (`OPENAI_SUPERSEDED_MODELS` /
  `OPENAI_MODEL_GEN` / the one-shot lift). The stored model is written every
  time the AI Engine dialog is saved, so almost everyone is carrying
  yesterday's default pinned in their own settings — and a NEW default then
  reaches nobody who has ever opened that dialog, on a screen still naming the
  old model. That is the whole upgrade silently not happening. A model that was
  only ever a default is lifted ONCE, per device; the flag is what makes a
  DELIBERATE pick of the old model stick, because it is still in the dropdown
  and choosing it there has to mean something. Bump `OPENAI_MODEL_GEN` and add
  the outgoing id to `OPENAI_SUPERSEDED_MODELS` on the next flagship.

## 🌌 Nova Protocol — the trading card game
Ported whole from the Science app's Realm of Embers and re-themed as science
fiction (v1.12.0). `TCG_*` / `tcg*`, `DUEL_*` / `duel*`, `EMS_*` / `ems*`,
`ELG_*` / `elg*`. **The identifiers are deliberately unchanged from cer's** — that
is what lets a fix in one app be copied to the other. Only the *world* differs.

- **The world is an INTERGALACTIC WAR.** The **Nexus** is the lattice of jump-gates
  a machine at the galactic core — the **Singularity** — built and then went quiet
  inside; its broken reactor scattered **ignition cores** across a hundred thousand
  worlds. The alien **Xenocline Dominion** woke on the roads first; the human
  **Aegis Vanguard** arrived ninety generations late; Book Three is their war and
  the **Titan Accord** that ended it. Modes: 🎴 **Nexus Duel** (Hearthstone-style
  card duel), 🌋 **Orbital Siege** (lane defence), ⚔️ **Nova Legends** (arena
  survival), the Battle Arena and the infinite **Derelict**. The lore is 📜 **The
  Nexus Codex** (`TCG_LORE_SAGAS`) — 4 books, 31 illustrated pages.
  - **A chapter names its cast by exact card name** and the prose calls the same
    characters by their bare personal name, so a rename has to move both. The
    chapter `id` is the art slot (`lore:<saga>:<id>`) — rewrite a chapter around it,
    never rename it.
- **Two expansions, 101 cards.** `TCG_GEN1` (c001–c051, 51 xeno war-forms, *The
  Prime Index · Xenocline Dominion*) then `TCG_GEN2` (c052–c101, 50 defenders of
  humanity, *Aegis Vanguard · Rise of Humanity*). **Ids are positional and live in
  every student's save** (`s.cards`, `merges`, `levels`, `team`, the `tcgArt`
  overrides) — a new set must be APPENDED and gen 1 flattened first, or every
  collection re-points at different cards.
- **The top two tiers are KAIJU SCALE and the prompts say so.** 6★ is a
  kaiju-class titan, 7★ is a galaxy-scale apex power — three star-eating
  cybernetic void-drakes in gen 1 (`Solvorax Prime`, `Vhorrukhaal`, `Aeternax`)
  and the two kilometre-tall Titan Engines humanity built to stand in front of
  them (`Ferrovax Omega`, `Cryovast Aegis`). `_tcgTierMood` carries the scale and
  `TCG_ART_WORLD` demands a city, a fleet or a star in frame to measure it by —
  without something beside it, a model draws a big animal, not a titan.
  - **Say "void-drake", never "dragon".** `TCG_FANTASY_PROMPT_RE` flags the word
    and it drags the whole picture medieval; "cybernetic void-drake" gets the
    star-eater without the castle.
  - **An art note is a 6th column on a gen 1 row / an 8th on a gen 2 row**, and on
    a CREATURE it REPLACES the `TCG_EM_WORD` phrase (on a human it is added to the
    class look). That is how a row says which drake, at what size, eating what.
  - **`cls: 'titan'` on a gen 2 row sets `human: false`** so the Titan Engines go
    down the creature branch of `tcgCardArtPrompt`. Leave it off and the generator
    draws a person in armour instead of a war-engine.
- **Every name in the card tables is written for the ART GENERATOR.** Designations
  and strain names for the xenos (`Vexil-9`, `Sludgeform-04`, `Cogitor-Zero`), rank
  plus call-sign for the humans (`Castellan`, `Marshal`, `Archmagos`, `Arch-Psion`)
  — never a fantasy honorific, never an earthly animal. A name is half the prompt,
  so a "Sir" or a "Magus" in the table puts chainmail in the picture no matter what
  `TCG_ART_WORLD` says afterwards. The same rule binds `TCG_SKILLS`, `TCG_ARTIFACTS`
  and `DUEL_SPELLS`, which also feed prompts.
- **The Nexus Codex names its cast by NAME** (`cards: [...]` per chapter, resolved
  against `TCG_CARDS` by `tcgLoreCards`). Rename or retire a card and its chip
  silently disappears from the story page — so a rename has to be carried into
  `TCG_LORE_SAGAS` too. Chapter `id`s are the lore ART SLOT (`lore:<saga>:<id>`)
  and must never be renamed with the character.
- **Adding a skill `kind` touches FIVE places** and `tcgStats` **throws** if you miss
  one: `TCG_SKILLS`, `TCG_ROLE_MODS[kind]` (the one that throws), the arena
  resolver's chain in `_tcgAct`, `ELG_ROLE_BY_KIND` and `EMS_SKILL_FX[kind]`.
  `DUEL_ABILITIES` needs a row too — it fails silently to `strike` instead.
- **The questions are MATHS, and there are 1 600 of them** (`TCG_QUIZ`, v1.27.0)
  — MOE syllabus MCQs across every P4, P5 and P6 learning objective, replacing
  the science set this layer was ported in with. Written as two sets of 800,
  twelve to fourteen per objective over the same 129 objectives.
  - **Which POSITION holds the answer is kept level** — 400 each of A/B/C/D per
    set. Nothing shuffles `q.opts` at render (every caller maps it straight into
    buttons in array order), so a lopsided set teaches guessing, not maths. `_tcgQuizPool` **merges** them with
  the bank's own auto-gradable questions rather than using them as a fallback: a
  bank holding a dozen approved MCQs must not narrow the trainer, 🌋 Orbital
  Siege and ⚔️ Nova Legends back down to those dozen on repeat.
  - **Ids are POSITIONAL** — `tcgq:<index>`, stamped on by the `TCG_QUIZ_BY_LO`
    build loop — and they live in the per-student rotation (`tcgTrainServed_*`)
    and the daily points ledger (`ptsSeen`). APPEND rows and edit them in place;
    re-ordering or splicing one out of the middle re-points every stamp.
  - **Every row carries `lo`**, the syllabus objective id it assesses. That is
    what files it on the 📐 Syllabus page (`TCG_QUIZ_BY_LO` → `sylQuizFor`), and
    what caps it to the pupil's level through `qWithinStudentLevel`, the same
    gate the bank's questions go through. A row with no `lo` reaches no page.
  - They stay `db: false`, so they never write a `questionAttempts` row or a
    teacher-visible mark — a built-in question is practice, not an attempt.
  - **📥 Import to bank** (`sylImportQuizToBank`, v1.23.0) writes the whole set
    into the bank as REAL questions, so they reach worksheets, the practice
    queue and the marking record too. Ids are derived from the positional qid
    (`tcgq:<n>` → **`tcgq_<n>`**), which is what makes a second press rewrite
    the same 1 600 documents instead of minting a copy of every one.
    - **The prefix is a DEDUPE KEY in two places**, and both are load-bearing:
      `_tcgBankQuestions` skips `tcgq_<n>` (in the games the built-in row is
      canonical — it carries the rotation's qid and stays `db: false`), and
      `sylQuizFor` drops a row whose twin is in the bank (or every badge on the
      map doubles the moment an admin imports).
    - The answer goes in the ADMIN-ONLY half: `correctOption`, `expected` and
      the worked explanation in `markingGuide`. `blocks` and `options` are
      student-readable, so an explanation showing the working may never be
      written into a block.
    - It calls `saveQuestionDoc` and nothing else — not the editor's
      `notifyQuestionSubscribers` (800 notifications) or `graphOnQuestionSaved`.
  - **A bank question keeps its MCQ on the QUESTION** (`options` +
    `correctOption`), which is what the editor writes — there is no `mcq` block
    type. `correctOption` is a `QUESTION_KEY_FIELD`, so `_tcgBankQuestions`
    only ever yields anything for an admin. That is the point: a student's
    browser must not hold the answer to a question they can be marked on, which
    is why the built-in pool has to stand on its own.
- **6★ and 7★ shoot DIFFERENTLY, not just harder** (`TCG_APEX_PATHS`, v1.24.0).
  Thirteen apex signatures fly one of five paths in 🌋 Orbital Siege — 🌀 an
  orbital ring that circles the body it reaches, 🪃 a boomerang, ↔️ a to-and-fro
  sweep, 🏹 a piercing lance and 🔥 a flamethrower jet.
  - **Keyed on `skillId`, gated on `stars >= 6`.** SkillIds are shared down the
    tiers — a 1★ Servitor Whelp is `aegis` too — so the gate is what stops it
    inheriting the Grand Castellan's weapon. `chorus` and `aegis` are absent on
    purpose: a Field medic and a Wall never call `emsFire`, so a path on either
    would be a tooltip promising something the battlefield never does.
  - **A path is MOTION only.** What a hit does is still the unit's mode, so an
    orbiting poisoner still poisons. `emsApexMove` moves, `emsShotStrike` is the
    one contact function every shot in the game shares.
  - **Two damage multipliers per path, and that is not redundancy.** `dmg` is
    for a mode that stopped at the first body; `dmgMulti` for one that already
    reached past it (`splash` / `pierce` / `chrono` — see `tcgModeMultiHit`).
    Tuned on the single-target number alone, the extra passes left Aeternax and
    Thalgrath measurably WEAKER than before they had a signature. Every apex
    card now sits between 0.96× and 2.00× of its own pre-path output.
  - **One apex projectile per defender at a time** (the `s.owner` gate in the
    fire step). A sweep lives 3.2s; without it a unit firing every second ran
    three at once and a single 7★ held the lane alone.
  - **The burst is spent on first contact** (`s.burst`). An ordinary splash shot
    already bursts once, because it dies there — saying it explicitly is what
    stops a sweep carpet-bombing three lanes on each of its five passes.
  - `laneOff` is a FRACTIONAL lane handed to `emsPositionUnit`, which is how the
    ring swings above and below its host and a flame jet fans out.
  - **⚔️ Nova Legends flies the same five** (`elgFireApex` / `elgApexMove`,
    v1.25.0), off `r.apex` resolved once at `elgStart` — the hero is one card,
    so it cannot change mid-run. The identity table is shared; the GEOMETRY is
    per-game (`ELG_APEX_REACH`, `ELG_ORBIT_*`, `ELG_FLAME_*`), because the two
    games have completely different enemy density and one set of numbers cannot
    serve both. `elgFireApex` takes the hero's multi-shot count — drop it and a
    whole skill node silently stops working for every apex hero.

## ✂️ What counts as INK, and the sentence above the figure (v1.52.0)

`_inkThreshold` / `INK_RATIO` / `_expandRectToWhitespace` / `_trimEdgeTextLines` /
**`_trimBlankEdges`** / `EDGE_INK_MIN` / `EDGE_INK_FRAC` / `EDGE_SPECK_RUN` /
`MAXRUN_FRAC` / `RUNS_MIN` / `RULE_FRAC` / `RULE_GROUPS` (in `index.html`, search
`WHAT COUNTS AS INK`). **`polymathlc/cer`, `polymathlc/english` and `polymathlc/chinese` carry the
same block byte-for-byte — ship a change to all
four together**; `polymathlc/scan` carries the same statistic under its own
names (`_mbInkLevel`, `_mbTrimTextRows`).

Both pixel passes asked *"is this pixel darker than 190?"*, and on a SCREENSHOT
— white at 255 — that is exactly right. **⚡ Rapid add has taken camera
photographs since v1.35.0, and it had NONE of these passes at all**, and a photograph of the same worksheet is grey:
the paper measures 180–200, the light slopes across the sheet, and 190 reads the
whole page as ink. Both passes then find one band covering everything and do
nothing at all — on every photograph, with nothing on screen to say they have
stopped working, and the crop quietly back to being whatever rectangle the model
happened to draw.

- **So the line is MEASURED.** `_inkThreshold` takes the paper's own white as
  the **98th percentile** of the luma over the rectangle being worked on, and
  ink is `INK_RATIO` of that or darker. The top 2% is given away deliberately:
  one specular highlight off a glossy sheet is 255 and is not what the page is
  made of, so the maximum would put the line highest on exactly the photographs
  that need it lowest. It is measured **locally**, over the crop rather than the
  sheet, which is also what makes it survive a shadow gradient across the page.
  On a clean screenshot it lands within a few levels of the old 190, so nothing
  about the screenshot path changes; a region it cannot read falls back to
  `INK_DEFAULT`, which IS the old 190.
- **A band is prose on FIVE counts now, and the last two are what stop a table
  or a graph being eaten a row at a time.** `MAXRUN_FRAC`: every scanline
  through print crosses letters, so the longest unbroken run of ink in a line is
  a few pixels — while an axis, a table border, a leader line or the top of a
  rectangle lays a run right across the band. **Density alone cannot see that**:
  a hairline rule across a wide crop is a fraction of a percent of its row's
  pixels, so the old "not solid" test passed it happily and the top came off the
  table. `RUNS_MIN`: a line of print breaks into dozens of separate runs, a
  stroke or a blob into one or two.
- **A FRAMED TABLE is not trimmed at all.** `RULE_GROUPS` full-width rules in
  one crop is a ruled table, whose every row is short, wide and full of letters —
  prose on every count that reads a row on its own, and trimmed row by row it
  comes back as its own bottom two thirds, which is the one wrong crop that
  looks completely convincing. **Four rules and not three**: an ordinary boxed
  diagram is a rule top, a rule bottom and a divider across the middle, and at
  three this would stand down on half the figures it was written to clean.
- **A RUN OF CONSECUTIVE LINES goes together.** Two lines of a question sit a few
  pixels apart, far less than the clear band that separates the wording from the
  figure — so insisting on clear paper after the FIRST line finds none, stops,
  and leaves both lines on the picture. The cut is remembered only where a run
  reached real whitespace, so a band with nothing but figure after it is still
  never touched.
- **AND THEN THE BLANK PAPER ITSELF** — `_trimBlankEdges`, below, which is the
  ONE place that pull-in happens now. `_trimEdgeTextLines` used to carry a
  vertical-only copy of it at its foot; that is gone, so a sentence trimmed off
  the top and the empty paper it exposes are removed by two functions that
  cannot disagree about what ink is.
- **`_aiRefineCrop` runs on top of them now** (v1.55.0), the way the Science app
  and the two language portals have always followed these passes with a second
  vision call that tidies each crop. The pixel passes are free, instant and
  deterministic and cannot tell a sentence of question wording from a caption
  that belongs to the figure; that call can, and on a small already-roughly-
  right picture it is a far easier question than on the whole page. Neither
  replaces the other. `cropBox2dFromImage` is still the ONE place the pixel
  passes run, and it is reached through `autoDiagramIntoBlock` — see 🔍 THE
  FIGURE IS FOUND, CUT OUT AND CLEANED.

### 📐 …and the LEFT and RIGHT edges, which were never pulled in at all

`_trimBlankEdges(ctx, W, H, r, thr, axes)` / `EDGE_INK_MIN` / `EDGE_INK_FRAC` /
`EDGE_SPECK_RUN`, and the `'x'` → `_trimEdgeTextLines` → `'xy'` order inside
`cropBox2dFromImage`.

**The pull-in was vertical only**, buried at the foot of `_trimEdgeTextLines`,
so `r.x` and `r.w` were never touched by any pixel pass. What reached the
question was therefore the model's own rectangle plus its margin plus however
far `_expandRectToWhitespace` had grown it sideways — a figure sitting in the
middle of a band of paper on every crop in the app, and nothing on any screen
to say the passes had only done half their job.

- **IT IS THE ONE MOVE HERE THAT CANNOT BE WRONG**, which is why it is allowed
  all four edges: it removes measured empty paper and nothing else. It is also
  what `_expandRectToWhitespace` structurally cannot do, because that one only
  ever GROWS.
- **A SPECK IS NOT INK, and this is the guard that makes it work at all.** JPEG
  ringing, a dust mote and a scanner's edge noise put one or two dark pixels in
  an otherwise empty row — and a single-pixel test then finds ink on the very
  first row it looks at and the whole pull-in silently does nothing, on exactly
  the photographs it was written for. A row is real when it holds
  `EDGE_INK_MIN` (or `EDGE_INK_FRAC` of its span, whichever is larger) inked
  pixels **AND** a run of at least `EDGE_SPECK_RUN` touching. **Both halves are
  needed and they do different jobs**: three scattered pixels are noise however
  many there are, and two touching pixels are a stroke however few.
  `EDGE_SPECK_RUN` is 2 rather than 3 because a 1px hairline rule is real ink
  and must survive.
- **A REGION WITH NO INK ANYWHERE COMES BACK `null`, never a white rectangle.**
  The rectangle landed on blank paper — it is not a figure, so the caller
  returns null and falls back to the whole page, which is one ✂️ crop away from
  right. Cropping the paper instead would file a blank picture that looks
  exactly like a figure nobody has got round to cropping.
- **THE SIDES ARE PULLED IN FIRST, BEFORE THE SENTENCE TRIM** (`axes: 'x'`),
  and that ordering is the reason the argument exists at all. Every fraction
  `_trimEdgeTextLines` measures — `MAXRUN_FRAC`, `RULE_FRAC`, the density and
  the solidity gate — is *of the crop's width*, so a band measured against the
  blank paper beside the figure reads as thinner and sparser than it is, and a
  line of question wording slips under the prose test. With the sides in first
  those fractions describe the FIGURE. Then the trim runs, then `'xy'` takes
  every edge including the paper the trim has just exposed.
- **It never eats into the figure**: ink on an edge stops the walk there, and a
  result under 8px on an axis is refused rather than collapsing the crop.
- **A tainted canvas, or a box under 16px, is handed back UNCHANGED.**
  `getImageData` throwing is not a reason to stop cropping.
- Run **`node tools/crop-tighten-tests.mjs`** after touching any of it.

### 🔢 Picture answer options are ONE picture

`_rectangleRules()` said, flatly, to EXCLUDE the answer options from every
rectangle — right when the options are words, and the reason a question whose
four choices are little DRAWINGS came out of Rapid add with its choices missing
altogether. The rule now has two cases, and the picture case asks for **ONE
rectangle round all four together** with their (1) (2) (3) (4) labels. Four
separate rectangles would lose the row they were printed in, come out at four
different sizes, and stop reading as a set of choices — a student answering
"(3)" cannot see which one (3) was. This app keeps ONE `diagramBox` per question, so the options go into it beside
the figure and nothing downstream changes.
`polymathlc/scan` sends the same thing as a block wearing `role: 'options'`,
because its viewer prints a word list underneath and has to know to stop.

## 🎯 The siege squad — three per role, chosen before the gate opens (v1.49.0)

`EMS_SQUAD_PER_ROLE` / `emsSquadClean` / `emsSquadDefault` / `emsSquadSaved` /
`emsSquadStore` / `emsOpenSquad` / `emsLaunch` (search `CHOOSING A SQUAD`), plus
the `.ems-pick-*` CSS and `siege.squad` on the save.

A collection past 200 cards turned 🌋 Orbital Siege's deck column into a scroll:
six shelves, forty tiles on some of them, and a wave walking on the gate while
the student hunts for the medic they meant to deploy. Shelving by role was the
first half of that fix; this is the second — **a run is fought with a SQUAD
chosen before it starts**, at most three from each role, so the deck is a dozen
tiles that all fit without scrolling.

- **It is a FILTER on the deck and nothing else.** Every unit is still owned,
  still levels, still fights in the arena, a duel and ⚔️ Nova Legends. What the
  squad decides is which of them are on the bench for this siege.
- **The cap is PER ROLE, never a flat total.** "Three of each" is a line-up a
  student can reason about; a flat eighteen is the same hunt with a shorter
  list, and it lets somebody field eighteen attackers and no medic — which is
  the mess this exists to end, wearing a tidier heading.
- **`emsSquadClean` is the ONE place the cap and the ownership test are
  applied**, and every read goes through it: the saved squad, the pick screen's
  ⚔️ Start, and the run itself. A card merged away, sold, or carried in from
  another account's save drops out rather than sitting on the bench as a tile
  that costs mana and deploys nothing.
- **A squad is never EMPTY.** The deck column is the only way to deploy
  anything, so an empty one is a game that renders perfectly and cannot be
  played. `emsSquadDefault` fields the best three of every role (by
  `tcgCardPower`, so BOTH progression tracks count), `emsSquadSaved` falls back
  to it, and `emsRenderDeck` falls back to it again.
- **The squad is REMEMBERED** on `siege.squad`, so a student who has settled on
  a line-up is not made to re-pick it every run. `tcgHydrateState` is a
  **WHITELIST**, so that field has to stay in its `siege` literal or it is
  dropped on the next load — and it validates OWNERSHIP only: the per-role cap
  is applied on the way out, because the `EMS_*` constants sit far below the
  hydrator (the same temporal-dead-zone trap as `var editorLos`).
- **The pick screen is its own overlay, shown BEFORE the battlefield exists.**
  The field, the FX preload and the wave timer all start on ⚔️ Start
  (`emsLaunch`, which is the old `emsOpen` body), so nothing is running behind a
  student who is still choosing.
- **A full role REFUSES a fourth rather than swapping one out.** Which of the
  three to drop is the student's decision, and a silent replacement takes a unit
  off the bench they never asked to lose.
- It reuses the deck column's own tiles (`.ems-role` / `.ems-role-grid` /
  `.ems-card`) rather than forking a second set, so a unit looks the same being
  chosen as it does being deployed — and it carries the same 👁, which is how a
  student reads what a unit does in the Siege before committing to it.
- ↻ **Play again** keeps the squad (it is the same fight); 🎴 **Change squad** on
  the result card goes back to the picker, because a siege that just fell is
  exactly when a student knows what they wanted instead.
- **`polymathlc/cer` carries the same block** for 🌋 Ember Siege — keep the two
  in step.
- Run **`node tools/siege-squad-tests.mjs`** after touching any of it.

## ⚔️ Nova Legends — the skill wheel (v1.28.0)
Each role's tree is **~55 nodes over 6 rings**: 21-22 hand-written notables
(`ELG_TREES`, with `ELG_REQS` naming each one's parent) plus `ELG_SMALL_TIERS`
generated passives fanned around them. Three separate things decide whether it
is readable, and the old layout got all three wrong at once:
- **`ELG_SMALL_TIERS` is NOT flat** (`[3,5,7,8,7,4]`). Ring 1 is the shortest
  circle on the wheel and ring 4 is three times longer, so an even split
  crushed the inner rings while the outer ones sat half empty.
- **Node size is a fraction of the MAP, not a fixed px** (`--nsz:
  clamp(26px, 4.6cqw, 48px)` on `.elg-tree-map.radial`, which carries
  `container-type: inline-size`). The ring radii are percentages, so a fixed
  46px node stopped matching them the moment the window narrowed — at the old
  720px cap the radial gap between rings was 45px against a 46px node, so
  every ring overlapped the one outside it however few nodes were on either.
  Everything inside the wheel (heart, icon, level pill) scales off `--nsz`.
- **`ELG_RING`/`ELG_RING0`/`ELG_NODE_SPAN` are the geometry.** `ELG_RING` is
  the radial gap and must stay wider than a node; `ELG_NODE_SPAN` is the width
  one node claims along its ring, turned into an angle per ring by dividing by
  that ring's radius — which is why an outer ring can hold branches closer to
  their parents than an inner one.
- **A node is placed under its PARENT, then pushed apart** — not evenly spaced
  from an arbitrary start, which is what made every link cross its neighbours.
  The ring degrades to even spacing only when it is too full to do better.
- **Generated smalls attach to whichever parent has the FEWEST children.** A
  fixed stride (`(i * 3 + tier) % prev.length`) lands on the same parents
  repeatedly whenever the stride and the ring size share a factor; once a node
  is drawn sitting under its own parent, that piling bunches the branches into
  one quarter of the wheel.
- The map is bounded by `82vh` as well as by width (it is square, so an
  unbounded width pushes the bottom rings off-screen) and never shrinks below
  500px — `.elg-tree-maprail` scrolls instead of letting the rings merge.

### Extra projectiles and chain jumps (v1.28.0)
- **`fx: { shots: n }` adds n projectiles to every auto-attack.** It is in
  `ELG_UNIQUE_FX`, so each node is max level 1 and stacking means taking
  another node. Every role has one; striker and arcanist reach 4 shots total.
- **They fly as a FAN** (`elgFanAngle`), not the old random jitter, which read
  as a misfire past three shots. `ELG_FAN_MAX` caps the spread: wider than
  that and the outer shots miss a single target, so more projectiles would
  mean *less* damage to the thing in front of you.
- **`elgFireApex` uses the same fan** and still takes the multi-shot count —
  drop that argument and every apex hero silently stops firing extras.
- **`fx: { chain: n }` adds jumps to EVERY chain active** (`Arc Cascade`). It
  is read once, in the `a.kind === 'chain'` branch of `elgUseSkill`, as
  `a.jumps + (p.chain | 0)` — added, not multiplied, so one point is worth the
  same on a small chain as on a big one. A new `chain` key also has to be
  declared in the `elgPassives` accumulator or it never totals.

## ⚔️ Nova Legends — the swarm (v1.26.0)
Waves are `ELG_SWARM_COUNT`× the old horde (wave 1 fields **~167**), each body a
third the size of a full enemy, with a tenth the hit points and double the old
scratch for damage. The four numbers move TOGETHER — change one alone and the
mode breaks:
- **A multiplied horde at the old HP is a wave that never ends** (the clear
  gate wants `!enemies.length`), so `ELG_SWARM_HP` came with the count.
- **`ELG_SWARM_COUNT` is fractional (`10 / 3`)** — `elgWaveCount` rounds, so
  never treat its result as an exact product or index anything by it.
- **Enemies have no separation from one another.** They always overlapped;
  with fifty it was invisible. A hundred and sixty bodies all walk to the same
  35px contact ring and STACK inside it, and every body in there swings on its
  own timer. `ELG_SWARM_HITCAP` is a shared bucket of landed hits per second
  for the swarm — bosses and kings sit outside it and always connect. Without
  it the hero dies in the first second of every wave, whatever its stats. The
  bucket is NOT retuned when `ELG_SWARM_DMG` moves: the cap is a rate of hits,
  so doubling the damage doubles incoming DPS, which is the point.
- **`ELG_MAX_ALIVE` caps live bodies, not wave size.** The queue waits. It is
  what bounds the DOM, the frame cost and the O(shots × enemies) sweep — wave
  20 is a thousand strong.
- **A swarm member does not stop a projectile** (the `!e.swarm` term in the
  shot collision). A bolt that stops at the first body is one kill per shot,
  and one kill per shot against a hundred and sixty is a wave that never ends —
  the mode would be unplayable for every hero that has not bought pierce.
  Bosses still catch a shot, so pierce is still worth having.
- **A swarm member wears its own CARD ART** (v1.26.0) — the same keyed cut-out
  a boss gets, via `elgSpriteArt`, sized from `e.r` through `--sz`. What it
  still does NOT get: a health bar (fixed 26px, it would dwarf a 25px enemy),
  a `star7` class (that rule outweighs the swarm's own and would blow a
  rank-and-file body up to legend size), a status skin, or `will-change` (a
  couple of hundred compositor layers is a GPU-memory problem). `e.bar` is
  looked up ONCE at creation for the ones that keep a bar.
  - `.elg-unit.swarm .elg-sprite` must stay **after** `.elg-unit.foe
    .elg-sprite` — the selectors weigh the same, so only order decides it — and
    carries ONE `drop-shadow`, not the chained pair everything else uses.
- **`elgPop` and `elgImpactFx` are rationed** (`ELG_POP_MAX`, `ELG_HITFX_MAX`),
  and swarm deaths skip the popup entirely. Each carries a timer, and a lance
  through forty bodies would otherwise start dozens at once.
- `e.r` is the single source of truth for size: gameplay reads it, and the body
  is drawn at `e.r * ELG_SPRITE_K`. The old sprite sizes were CSS literals that
  only coincidentally matched the radius. `ELG_SPRITE_K` runs a shade over the
  radius on purpose — keyed card art carries empty margin around its silhouette.
- **The theme is ONE class on `<body>`.** `navigateTo` toggles `nova-protocol` and
  everything else is CSS: the tokens (`--surface` / `--border` / `--text` /
  `--primary`) are redefined inside `#page-tcg`, which re-skins every `.tcg-*`
  surface that was already using them. Don't fork a component to theme it.
  - **`body.nova-protocol .main` must keep `position: relative; z-index: 1`.** The
    galaxy and the starfield are `position: fixed` layers at `z-index: 0`, and a
    fixed positioned element paints ABOVE ordinary in-flow content — without that
    rule the tab bar and every other unpositioned element sits under the sky.
- **The art direction is SCIENCE FICTION, and every prompt says so** (v1.14.0).
  `TCG_ART_WORLD` is one paragraph — starships, powered armour of the
  space-marine kind, energy sabres, alien species and war-machines; **no**
  wizards, knights, dragons, castles, wands or robes — and **every** art prompt
  opens with it: card art, avatars, artifacts, hero portraits, the logo, set
  banners, pack frames, both FX sets and the lore plates. Naming the genre once
  is not enough: "science fiction" and "warrior" in the same prompt still
  produces a man in chainmail, so the fragment also gives each fantasy shape its
  replacement (a staff is a beam-lance, a robe is a hooded void-cloak over an
  exo-frame). Point new prompts at the fragment; never restate it.
  - `TCG_EM_WORD` is where a card's BODY comes from — the emoji is the only clue
    the row carries — so every entry is a xeno-form or a construct. An emoji with
    no entry falls through to "an unclassified alien war-form", never to a beast.
  - **`TCG_FANTASY_PROMPT_RE` is checked on the way out**, beside the
    chequerboard guard in `tcgGenArtImage`, and warns rather than refuses: it
    points at the table that needs rewording. The world fragment names the banned
    words in order to forbid them, so a scan must cut it out before testing the
    rest.
  - **♻️ Reset ALL art** (`tcgResetAllArt`) clears the whole `overrides` map so
    the set can be redrawn under the current direction. Press it *before* a
    redraw whenever the DIRECTION changes — redrawing alone leaves work drawn
    under the old direction sitting in the slots beside the new.
- **Nothing that stands on nothing may keep a background** — battle avatars,
  element projectile frames, booster-pack frames, artifacts, hero portraits and the
  logo. Enforced at GENERATION: `_screenRules` briefs one flat named chroma wall and
  `_screenKeyOut` keys exactly that hue. **Never ask a model for a transparent
  background** — it has no alpha channel, so it paints the word as a chequerboard or
  a plate. `TCG_BANNED_PROMPT_RE` flags the words. 🧼 Remove background is the
  manual override.
- **✏️ Touch up is the SAME editor as the question adder's.** `_annotOpenSrc(src,
  target, title)` opens it on any picture; `target` says where **Apply** writes it
  back — `{ blockId }` for a question's image block, `{ artSlot }` for a game art
  slot. Add a destination by adding a branch in `applyAnnotTool`, never by forking
  the tool.
  - **🗑️ Delete cuts pixels OUT, so the editor's canvas can be genuinely
    see-through** — 🪄 Wand the background, press Delete, Apply, and the slot gets
    a PNG with a transparent background, which is the manual twin of 🧼 Remove
    background. `_annot.hasAlpha` is the flag every "put something behind it" site
    asks first (`_annotScanAlpha` on the way in, set true by `annotSelDelete`):
    the hole Move leaves and the ground `_annotXformPreview` lays down are paper
    **white** on a scan and **another hole** on a cut-out. Paint white
    unconditionally anywhere in this editor and one rotate silently fills in
    every cut. The checkerboard under `#annotCanvas` is what makes the
    transparency visible, and its tile is sized from `_annotUpdateTransform` so
    it stays put on screen at any zoom.

## 🎨 Nova Protocol's art store is this app's OWN document (v1.47.0)

`TCG_ART_DOC` / `TCG_ART_DOC_LEGACY` / `TCG_ART_RESET_CHUNK` / `_tcgArtLoadFailed`
/ `tcgArtLegacyOffer` / `tcgArtAdoptLegacy` (search `NOVA PROTOCOL'S ART LIVES IN
ITS OWN DOCUMENT`).

Every picture in the game — card art, `:av` battle avatars, `fx:` / `dfx:` frames,
`pk:` pack frames, `arti:`, `hero:`, `logo:`, `set:`, `lore:` — is one key in ONE
Firestore document's `overrides` map. That map is the index; the pictures
themselves are in Storage.

**This app and the Science app (`polymathlc/cer`) share one Firebase project, one
sign-in and therefore one admin uid** — and Nova Protocol is a port of that app's
Realm of Embers with the identifiers *deliberately* kept identical, which is what
lets a fix in one be copied to the other. So both games number their cards
`c001`, `c002`, …, both name a battle avatar `<id>:av` — and both used to write
`users/{uid}/settings/tcgArt`.

One map, two games, the same keys. **It cost a complete set of Realm of Embers
artwork**: every Nova picture drawn replaced the Ember picture in the same slot,
and one press of ♻️ Reset ALL art blanked both games at once.

- **The document name is a CONSTANT and it is this app's own.** `TCG_ART_DOC` is
  `novaArt`; the Science app keeps `tcgArt`. The identifiers stay shared on
  purpose — only the STORE is split, so a fix still copies across.
- **`TCG_ART_DOC_LEGACY` is READ-ONLY, always.** The Science app is still serving
  from that document, so writing to it or deleting out of it would repeat the
  original fault from the other direction. It is read exactly once, to offer its
  contents back.
- **The old map is OFFERED, never adopted silently.** Nothing anywhere records
  which game a given `c001` belonged to, and the likeliest answer is the wrong one
  — Realm of Embers was drawn there first and in far greater quantity. So the
  Card Art tab says what the old document holds and the admin decides.
  `tcgArtAdoptLegacy` **copies** into empty slots only, and never touches the
  source.
- **A reset is SURGICAL — `deleteField()` under `{ merge: true }`, chunked.**
  Never `setDoc({ overrides: {} })`: a whole-document overwrite takes out every
  field the document holds, *including any this app did not put there*, and that
  one call is what destroyed the other game's collection. The document is this
  app's own now; the write stays surgical anyway, because being blunt is what
  made the damage possible.
- **A failed read is NOT an empty store.** An empty map looks exactly like a
  wipe, so `tcgLoadArt` records `_tcgArtLoadFailed` and ♻️ Reset ALL art refuses
  to run on top of one — otherwise it clears a set the app cannot currently see.
- **The pictures were never in danger.** This app uploads to `mathImages/` and
  the Science app to its own `cer-images/`, so the two have always been separate
  in Storage. What collided was the index, which is why a wiped map is
  recoverable at all — see the Science app's 🛟 Art safety panel.
- Run **`node tools/art-store-tests.mjs`** after touching any of it.

## 🗑️ The Bin — deleting a question is a MOVE (v1.34.0)
Both delete buttons — 📋 Vetting's `🗑 Delete` (`vetDelete`) and the Question
Bank's `Delete` (`removeQuestion`) — write a bin copy FIRST and only then drop
the question, so a failed write leaves it exactly where it was. `bin*` is the
prefix; the page is `#page-bin`, admin-only, and it restores to wherever the
question was deleted FROM.
- **The bin lives in `users/{uid}/mathVetting`, flagged `binned`**, and that is
  load-bearing rather than a shortcut. `firestore.rules` is shared with the
  Science app, so a new subcollection would fall through to the default deny and
  cost a **whole-project rules deploy** for one feature — the same trap the
  pupil's level dodges by living on `mathLearningProfile`. `mathVetting` is
  already admin-only on BOTH read and write, which a binned question needs: it
  still carries its answer key.
- **A bin entry is a WRAPPER, not a question** — `{ id, binned, deletedAt,
  deletedFrom, deletedBy, question }`. The doc id is `bin__<question id>`, so it
  can never collide with a live vetting draft of the same question, and
  `question.id` is the real id `binRestore` writes back to. `loadVettingList`
  reads the collection ONCE and sorts the two shapes apart — `vettingList` never
  sees a binned entry, so the 📋 badge and ✅ Approve all are unaffected.
- **`deletedFrom` decides where Restore puts it**, never what looks sensible: a
  draft that was still being checked goes back to Vetting (students must not
  meet it because someone un-deleted it), a live question goes back to the bank.
- **The 7 days are swept client-side, by the admin's own load** —
  `binPurgeExpired` runs from `loadVettingList` and again on every
  `renderBinList`. There is no scheduled function, and adding one would be a
  functions deploy for something only the admin can see anyway.
- **An entry with no readable `deletedAt` is never swept.** A date that will not
  parse is not a reason to destroy someone's question; the badge says so and
  🗑 Empty the bin still clears it.
- Restoring calls `saveQuestionDoc` / `saveVettingDoc`, so the public/private
  split is re-applied on the way back in — a restored question is not a
  pre-split doc. Deleting never touched Storage, so diagrams and answer-key
  images survive the round trip untouched.

## 🎬 Video amendments
A recorded explanation goes stale the moment a question is corrected, so the fix
is drawn OVER the film (`vo*`, `q.videoOverlays`) rather than cut into it: a note
or a scribble at a given second, at a given spot, for a given number of seconds.
- **Positions are FRACTIONS of the frame, never pixels.** The same video is shown
  in the practice panel, the worksheet overview and the share card at three
  sizes, and one authoring pass has to be right in all of them.
- **Overlays are gated exactly like the video** — `videoOverlays` is in
  `QUESTION_KEY_FIELDS`, because "the answer here should be 24" *is* an answer.
  That means students only get them via the marking / shared-solutions Cloud
  Functions, so `cleanVideoOverlays` in `functions/index.js` has to stay in step
  with `voClean` — **a change here needs a functions deploy**, not just a page
  upload.
- **`videoExplanationFrameHtml` is the ONLY place video markup is built**, and
  every caller must run `voBindIn(container)` after its `innerHTML` or the layer
  never starts. A video with no amendments emits no canvas and no frame id, so
  the well-tested embed is byte-for-byte what it always was.
- **An iframe never reports its playhead.** `kind: 'video'` (Dropbox, direct
  files) is exact. Google Drive is the one case worth fighting for: when a video
  HAS amendments the frame tries Drive's `directUrl` stream first and falls back
  to the `/preview` iframe on `error`, and an iframe player gets the ⏱ stopwatch
  the student starts by hand. Videos with no amendments never take that path.

## 📖 The worksheet overview page — 🎬 Solutions & videos
`?ws=<id>&owner=<uid>` **is** the page: `openWorksheetOverview` puts that address
in the bar (and `navigateTo` takes it out again on the way to any other page), so
the link a teacher shares, the sheet's QR and a refresh all land in the same
place. `wvLoadSolutions` gates it — an admin's own bank already holds the private
half, a student goes through `getWorksheetSolutions` and gets nothing when the
owner turned sharing off.
- **▶ The reel (`wvReel*`) is a PLAYLIST, not a concatenation.** The files live on
  Dropbox and Drive; nothing in a browser splices them without re-encoding. One
  player, one video at a time, advanced on `ended`.
- **Only a real `<video>` reports that it ended**, so only `kind: 'video'` hands
  over by itself — an embedded player (YouTube, a Drive preview) needs the Next
  button, which is why it is always on show.
- **A chip carries the question's number on the SHEET, not its index in the
  reel** — the numbers have to agree with the page you scroll to. Questions with
  no video are named in one line rather than silently missing.
- `wvReelShow` checks `_wvReel.idx === i` before advancing: a superseded player
  firing `ended` late must not drag a student back to where they were.

## ✍️ The printed answer fields — one per part, never on the next page (v1.43.0)

`wsQuestionParts` / `wsAnswerBlankHtml` / `wsBodyEstimateMm` / `wsAnswerRowsMm`
/ `wsWorkingSpaceMm`, plus `.ws-answer-box` and `.ws-answer-parts` in
`wsPrintCss`.

Two faults on one printed question, and both of them silent — the sheet prints
either way and nobody finds out until a class is sitting in front of it.

- **The working area is asked for in MILLIMETRES and a page only has so many.**
  The allowance is sized from the model answer, so a long marking guide asked
  for the maximum however tall the question already was; the chunk then
  outgrew the page, `break-inside: avoid` could not be honoured, and the
  browser broke at the last opportunity — stranding the *Answer: ____* line at
  the top of the next page under nothing at all.
  - **`WS_PAGE_WORK_MM` is what one A4 page actually holds** after the page
    margins and the band the repeating copyright `<tfoot>` reserves.
    `wsWorkingSpaceMm` now takes the SMALLER of what the answer wants and what
    the page has left once `wsBodyEstimateMm` and `wsAnswerRowsMm` have taken
    theirs.
  - **`wsBodyEstimateMm` deliberately OVER-estimates**, reserving every picture
    the full `WS_IMG_MM` its max-height allows. Reserving too much costs a
    little blank space; reserving too little puts the answer field on the next
    page, which is the bug.
  - **`.ws-answer-box` is `break-inside: avoid`** — the last line of defence. A
    question that still cannot fit takes its working AND its answer rows to the
    next page together, rather than leaving the answer behind.
- **A question in parts gets an answer field PER PART**, labelled *Answer (a):*
  … Three answers cannot be written on one line.
  - **The parts are READ OFF the wording** (`wsQuestionParts`), never stored:
    nothing about a question records how many parts it has, and a teacher
    editing the wording must not have to update a count somewhere else.
  - **A marker only counts at the START of a line and only in sequence from
    (a)**, with at least two of them. "…the area (a) in cm² and (b) in m²" is
    prose; a lone (a) is one answer, which the plain blank already gives.
  - **`wsQuestionTextLines` puts the line breaks back before reading.**
    `stripHtml` goes through `textContent`, which welds
    `(a) …</p><p>(b) …` into one line — and then no marker is at the start of
    anything.
  - An MCQ and an annotation question never get part fields: their options and
    their diagram ARE the answer space.
- Run **`node tools/worksheet-answer-fields-tests.mjs`** after touching any of it.

### Question parts always start on their own line (v1.105.0)
`splitQuestionParts` / `questionPartMarks` / `Q_PART_MARK_RE` / `Q_PART_LINE_STYLE`, inside `renderMathBlock`.
- Zhi Kai's rule: wherever **(a) / a) / (b) / b)** sit in a paragraph (mid-sentence,
  after a full stop), each part is drawn on its own line under the main paragraph,
  with **line-height 1.6** on the part rows.
- Done at RENDER time only; the stored wording is never rewritten.
- Markers must stand alone (start, or after a space or punctuation, then a space or
  the end) and run in sequence from (a), at least two. `f(a)`, `2(b)`, `(a)+(b)`
  and a lone "(a)" are untouched.
- The printed per-part answer fields (`wsQuestionParts`) still read only line-start
  markers, as before.
- Run **`node tools/question-part-lines-tests.mjs`** after touching any of it.

### …and NO question may exceed one page (v1.44.1)

`wsHeadEstimateMm` / `wsPageRoomMm` / `wsEffectiveImgMm` / `WS_IMG_MIN_MM`, and
`--ws-img-mm` on `.ws-chunk`.

v1.43.0 sized the working area against a whole page. The first question on a
sheet does not GET a whole page — the sheet header prints above it — and three
smaller under-estimates on top of that were enough to push a question with a
diagram over, stranding its *Answer (a):* / *Answer (b):* fields alone on page 2.

- **Only question 1 has less than a page**, and it is the one that kept
  spilling. Every other question starts on a fresh page's share, because
  `.ws-chunk` refuses to break and the browser moves a question that will not
  fit whole. So `reserveMm` is passed to the FIRST chunk only, and it is
  **measured from what the header actually holds** (`wsHeadEstimateMm`) rather
  than guessed at once: the Name / Class / Date line is only there when the
  teacher asked for it, the QR only on a sheet that has an overview page.
- **`WS_BODY_LINE_MM` is the LINE height, not the font size.** It said 5.8mm —
  the bare 12pt — while `.ws-q-body` sets `line-height: 1.55`, so the real line
  is 6.6mm and every line of every question was under-reserved by three
  quarters of a millimetre. `WS_BODY_CHARS` came down to 80 for the same
  reason. Both numbers err UPWARDS on purpose: over-reserving costs a little
  blank space, under-reserving is the bug.
- **The order things give way in is the whole rule**, and it is the order a
  teacher would choose: the **working space** goes first, down to
  `WS_WORK_MIN_MM` — that is what "let the diagram eat into the working space"
  means, the picture takes its room out of the blank area rather than making
  the page longer — and only when there is no blank area left to eat does the
  **diagram** shrink (`wsEffectiveImgMm` → `--ws-img-mm` on the chunk). The
  wording and the answer rows never give way, because those are the question.
- **`WS_IMG_MIN_MM` (45) is where the one-page promise gives way, deliberately
  and last.** Below it a diagram stops being readable, and an unreadable
  diagram is worse than a slightly long question.
- **An ordinary question carries no inline style at all** and prints at the CSS
  cap exactly as it always did — the variable is only written when the picture
  has really had to give way. `.ws-chunk-annot .ws-q-body img` still outweighs
  it, and an annotation question is skipped anyway: it has no working area to
  trade.
- Rounding the picture height DOWN hands a millimetre or so back to the
  student's blank area. That is the right way round; don't "fix" it into the
  picture.

## 🔍 Answer key cross-check — TWO engines at once (v1.42.0)

`akc*` (search `ANSWER KEY CROSS-CHECK`), plus `#akcOverlay`, the `#akcBankBar`
on the Question Bank and 🔍 Check answer keys on a 📄 My Worksheets card.

✅ **Check with AI** in the editor asks ONE model whether a question hangs
together. This asks **two** — ChatGPT (`gpt-6-astra` by default) and Gemini
(`AI_REGEN_MODEL`) — to solve every question from scratch **simultaneously**,
and reports their two answers beside the teacher's own key, with a
recommendation. Admin-only; the answer key is admin-only to begin with.
**The Science app (`polymathlc/cer`) carries the same block — keep the two in
step.** Its copy differs in exactly two places, both deliberate: the answer
lives in BLOCKS there rather than on the question, and a science answer is
usually a sentence, so its worded comparison leans on each engine's own
`statedAnswerVerdict` instead of on numbers.

- **The two calls are `Promise.all`ed and neither model is shown the other's
  answer.** That independence is the only reason an agreement between them
  means anything — chain them and the second is just agreeing with the first.
- **`skipOpenAi: true` on the Gemini call is load-bearing.** `askGeminiVision`
  routes through ChatGPT whenever the sidebar's engine toggle says so, so
  without it both columns are the same model twice: they would then agree
  constantly and the report would read as a clean bill of health.
- **Both engines get the identical prompt**, built once per question. A
  comparison between two models asked different questions compares the
  questions.
- **It READS ONLY — no path here writes a question.** Every row ends in a
  recommendation. A model that is confidently wrong must not be able to
  overwrite a teacher's key; ✎ Edit opens the question in the editor instead.
- **`akcCompare` is PLAIN CODE, never a third AI call.** The same two answers
  must always produce the same advice. Its statuses: `agree` (green),
  `guide` (answer right, working flagged), `split`, `no-key`, `single`,
  `key-wrong` and `split-none` (both red), `failed`.
- **`compare.tone` is the ONLY thing that colours, tallies and sorts a row.**
  One status can carry two colours — a lone engine agreeing with the key is
  amber, a lone engine contradicting it is red — so a lookup table keyed on
  `status` would be a second opinion about the first.
- **`akcAnswersAgree` answers what a TEACHER would.** Numbers first, then
  units through `AKC_UNIT_CANON`: "24" and "24 m" agree (one side left the unit
  off), "24 m" and "24 cm" do **not**. Too loose and every row is green, which
  certifies wrong keys; too tight and every row is amber, which is a report
  nobody reads. An MCQ is compared by **option number**, never by the words.
- **The bank's window is a filter ON TOP of what the bank is showing**, so the
  count on the button is the set the eye can see. An undated question (saved
  before `createdAt` existed) can only ever appear under "any time".
- **Which rows are expanded is state (`_akc.open`), not a class on a div** —
  the report re-renders on every result that lands, so a panel opened mid-run
  would snap shut under the teacher reading it.
- Guards: `AKC_PAR` questions in flight, `AKC_MAX` per run, a confirm over
  `AKC_CONFIRM_OVER`, ⏹ Stop honoured between questions, and closing the
  overlay stops the run rather than leaving model calls billing away behind it.
- Run **`node tools/answer-key-check-tests.mjs`** after touching any of it.

## One ChatGPT key for all four portals (v1.44.0)

`AI_ENGINE_STORE` / `AI_ENGINE_STORE_LEGACY` (search `ONE KEY, ALL FOUR
PORTALS`).

The four apps are sibling folders on ONE GitHub Pages origin
(`polymathlc.github.io/{math,english,chinese,cer}`), so they have always shared
a localStorage — they were simply writing **different slots** in it, which meant
the same ChatGPT key had to be pasted once per subject.

- **It is not a convenience.** 🔍 Answer key cross-check needs ChatGPT and
  Gemini BOTH live to be worth running, so an app missing the key runs it with
  one column and reports "no second opinion" forever — which looks exactly like
  a working feature rather than a missing key.
- **The slots are `sq_ai_engine` / `sq_openai_key` / `sq_openai_model` /
  `sq_openai_image_model` in ALL FOUR apps** — the Science app's original
  names, because that is where the key already was. A tidier subject-neutral
  name would read better and would sign every app out on the day it shipped.
- **`AI_ENGINE_STORE_LEGACY` is this app's own old `mq_` slots, adopted ONCE
  and only into an EMPTY slot.** A key saved here is a real key somebody
  pasted, but the shared one may be newer, and overwriting it would sign the
  other three apps out in order to rescue this one.
- **The key is NEVER in this repo.** These are public, static sites served to
  every student's browser, so a key committed here is a key handed to the whole
  school. It lives in the admin's own browser; the harness fails on an
  `sk-`-shaped string anywhere in `index.html`.
- Run **`node tools/answer-key-check-tests.mjs`** after touching any of it.

## ✏️ The sheet header is retyped ON the preview (v1.41.0)

`wsHeadFieldHtml` / `wsHeaderEditScript` / `wsPreviewHeaderSave` /
`wsHeaderOrgOf` / `WS_HEADER_ORG` (search `EDITING THE SHEET HEADER FROM ITS OWN
PREVIEW`), plus the `.ws-edit` / `.ws-editnote` rules in `wsPrintCss`.

👁️ Preview and 🖨️ Print open the sheet as it will print — which is exactly
where a wrong title is noticed, and the only way to fix it was to go back, find
the sheet, and rebuild it. **The title and the line under it are now typed on
the preview itself** and saved to the worksheet.

- **Two fields and no others** — `title` (the worksheet doc's own `title`) and
  `org` (`ws.headerOrg`, the line under it). `wsPreviewHeaderSave` is a door
  another window calls through, so it names the two fields it accepts rather
  than writing whatever key arrives.
- **The cover and the sheet header carry the SAME field names**, because they
  print the same two values twice; one edit updates every element wearing the
  name. Rename one and the document silently prints two different titles.
- **The preview is a window this app WROTE** (`window.open` + `document.write`),
  so it is same-origin and calls back through `window.opener` — nothing is
  posted anywhere and the parent tab does the write, as its own signed-in user.
  `wsPreviewHeaderSave` is therefore on `window` for the same reason the inline
  handlers are. With the app tab closed the edit still stands in the preview
  (it is in the DOM, so it prints) and the bar says it was NOT saved.
- **Ownership is re-checked on the way in**, never trusted from the flag the
  preview was built with: a student can open the teacher's sheet from the same
  My Worksheets list, and a preview opened an hour ago is not proof of anything.
  A non-owner's preview is the plain header it always was.
- **An emptied line is not a missing one.** `headerOrg: ""` is a teacher who
  cleared it and prints nothing there; a sheet saved before the field existed
  has no field and prints `WS_HEADER_ORG`. `wsHeaderOrgOf` keeps them apart —
  `|| DEFAULT` would bring a cleared line back on the next print. An emptied
  TITLE does fall back, because a headless sheet is nobody's intention.
- **A failed write puts the in-memory copy back** and the preview reverts with
  it, so the tab and the database cannot sit there disagreeing.
- A diagnostic **is** a saved worksheet, so `dgPrintTest` hands the same two
  fields over and gets the same editable header.
- Run **`node tools/worksheet-header-tests.mjs`** after touching any of it.

## 🎨 The worksheet cover is the Big M design (v1.106.0)

`worksheet-cover.js` (window.`WorksheetCover`: `render`, `edit`, `printStyles`,
`fitScript`, `titleSize`), loaded as a CLASSIC script in `<head>` before the
module; in `index.html` search `THE BIG M COVER` (`wsCoverHtml`,
`wsCoverSheetCss`, `wsCoverLevel`, `wsCoverStyleOf`, `WS_COVER_KEYS`) and
`EDIT COVER` (`wsEditCover`, `wsCoverSettingsFrom`). The artwork is
`assets/worksheet-covers/math-pixel-icons.png` (a 672 × 672 RGBA sheet of
sixteen 168px pixel maths symbols) and `assets/branding/polymath-learning-centre.png`.

Every cover this app prints is the design the Science portal (`polymathlc/cer`,
v1.438.0) prints, drawn with pixel maths symbols: the faceted Polymath M across
the top-right corner, the level and **Mathematics** pills, a small heading, a
left-aligned title over the magenta bar, the line under it, a Name / Date /
Score card and a footer naming the centre — over 31 faint symbols and pastel
shapes placed where the approved A4 design put them.

- **The cover is a whole A4 sheet, edge to edge, printed IN FRONT OF the footer
  table.** `wsBuildDocumentHtml` puts the `<section class="ws-cover-sheet">`
  before `.ws-sheet`, on its own margin-free named page (`@page ws-cover`,
  210mm × 296.5mm — half a millimetre short so PDF rounding never spills it).
  Do NOT move it back into the table: inside the 13mm page margins the sheet is
  184mm wide, and the design is only right on the full 210mm (see the next
  point). The price is that the cover page carries no copyright `<tfoot>`; every
  sheet behind it still does — the same as the Science portal.
- **The icons never sit on words, and that rests on three things together.**
  Icon placements (`M_ICONS`) are percentages of the SHEET; type is sized in
  `cqw` of the space inside the padding, and the padding is a percentage of the
  sheet's width. So on any box of A4 proportions — the paper, the on-screen
  preview, the editor, a phone — the words land where the design put them. The
  card is held above the footer by `.wc-tail`, so a long title only eats the
  gap ABOVE the card, and long titles step down (`fitSize`). There are no
  `max(7px, …)` floors on the card or footer type any more: on a phone they made
  the card taller than the design and it rode up into the icons. Icon size stops
  at **1.35** (`M_SCALE_MAX`): at 1.4 the corner symbol turns into the logo.
- **The two retypeable header fields keep their names.** `title`, and `org` —
  the line printed with the title — which on the cover is the small heading
  ABOVE it (where the plain cover printed it too). `render()`'s `bind` option
  hands the cover the same `data-ws-edit` attributes as the sheet header, so one
  edit on the owner's preview updates both. A binding can only ADD checked,
  escaped attributes and classes — never markup, `on*`, `style`, `class`, `src`
  or `href`. A bound field is drawn even when empty, so a cleared heading can be
  typed back into; an unbound cleared heading prints nothing (not the default).
  `fitScript()` re-fits a title retyped on the preview, typed or set by the
  edit script, with the same steps as `render()`.
- **The sheet QR moves onto the cover** when there is one: the third column of
  the fields card (`qrSvg`, `wc-has-qr`), or a small card of its own with the
  student fields off (`wc-qr-only`). It stays inside the card's band, so the
  icons stay clear of it as they do of the card. `qrSvg` must BE an `<svg>`;
  anything else is dropped.
- **🎨 Edit cover** (`WorksheetCover.edit`) is beside 📄 Cover page on Create
  Worksheet (held in `wsCoverSettings` / `wsBuilderOrg` until the sheet is
  saved, dropped on another sign-in) and **🎨 Cover** on every sheet in My
  Worksheets the user OWNS (saved straight to the doc, re-checking ownership,
  rolled back if the write fails, refused if the account changed while the
  dialog was open). The title and heading it edits are the worksheet's own
  `title` / `headerOrg`, never cover settings. What it stores in `ws.cover` is
  reduced to `WS_COVER_KEYS` and to what the teacher CHANGED: a level pill, a
  "12 questions" line or a footer note still equal to what the sheet prints by
  itself is left out, so it keeps following the questions. A cleared pill, line
  or note IS stored (as `""`). Every print path hands `ws.cover` over as
  `coverSettings`: the builder, a saved sheet, a diagnostic and the 🧩 related
  booklet — and the booklet now carries the sheet's own heading too, on its
  cover AND its first header (it used to print `WS_HEADER_ORG` there).
- **A title or heading the editor did not touch is kept exactly as it was** —
  never cut to `WS_HEADER_MAX` just by opening the editor; a retyped one is
  cleaned and capped like a retype on the preview. Text typed into the editor's
  preview is read with `textContent`, NOT `innerText`, which would store the CSS
  capitals ("NAME") the heading and labels are drawn in. Every field is one line.
- **`dgSaveTest` writes the whole doc**, so it carries the test's `cover` and
  `headerOrg` over; rebuilding a diagnostic's questions must not throw either
  away. `dgPrintDraft` previews a test being rebuilt with them (`dgDraftCoverOpts`).
- **The builder's cover belongs to the sheet being built**: clearing the picks
  (`clearBankPicks`) starts a new one, and the button reads **🎨 Cover edited**
  while one is set (`wsSyncCoverBtn`), so it is never carried onto the next
  sheet unseen. On paper an editable field has no minimum size, so the owner's
  print is the same sheet as anybody else's.
- **The level pill** starts from the questions (`wsCoverLevel`: the highest
  level that `parsePracticeLevel` reads cleanly) and the footer note follows
  the pill (`Primary Mathematics` / `Secondary Mathematics`). A saved level wins.
- **Nothing else moved.** A print without a cover is byte-for-byte what it was,
  and if `worksheet-cover.js` fails to load, `wsCoverPlainHtml` — the cover
  every print used before — is printed as the table's first section, exactly
  as before. Custom Paper's PSLE booklets keep their own covers.
- Run `node tools/worksheet-cover-tests.mjs`, `node tools/worksheet-header-tests.mjs`
  and, with Playwright (and poppler's `pdftoppm` for the margin-free corner
  check), `tools/worksheet-cover-browser-tests.mjs` — which builds the REAL print
  documents and checks every cover variant on screen, on a phone and on paper,
  the retyped title, the editor and the app's `wsEditCover` wiring. CI:
  `.github/workflows/worksheet-cover.yml`.

## 📝 Worksheets — the ✎ Questions drawer
A saved worksheet is an ordered **list of question ids**, so `wsEditOverlay`
(`wse*`) edits that list and nothing else. Both its columns share one row
component, `wseRowHtml` — expand to read the question, ✎ to edit it.
- **The drawer is not admin-only.** A student can own a worksheet and open it, so
  `wsePreviewHtml` gates the answer, the marking guide, the answer key and every
  ✎ button behind `canManageQuestions()`. The blocks themselves are the public
  half of the bank and are safe to show.
- **✎ Edit leaves the list and changes the QUESTION**, everywhere it is used —
  the one thing in this drawer that does. `qEditReturn` is what brings the
  teacher back: `wseEditQuestion` sets it *after* `loadQuestionIntoEditor`,
  because every entry into the editor clears it, and `qEditLeave` (Save **and**
  Cancel) consumes it. Clearing it on the way in is what stops a later,
  unrelated save bouncing to a worksheet someone abandoned an hour ago.

## 📐 The syllabus map
`MOE_SYLLABUS` is the **Content** column of the MOE Primary Mathematics Syllabus
(Primary 1 to 6, 2021), read out of the published PDF: 6 levels → strands →
sub-strands → topics → **240 learning objectives**. **Foundation is deliberately
excluded** — this app serves the standard syllabus, so a Foundation objective in
the tree would be one nobody here could ever fill.
- **A question carries `q.los`**, an array of objective ids. An id is
  `<level>.<sub-strand key>.<code>` — `P5.FR.2.6`. **Those ids live in the bank**,
  so the level letters, the sub-strand keys (`WN FR MON DEC PCT RAT RS ALG MEA AV
  GEO DRI DA`) and the codes are permanent: re-key or renumber anything and every
  tag points at a different objective. Append, never renumber.
- `SYL_LOS` / `SYL_LO_BY_ID` are built once at load and are what the page, both
  pickers, the search and the AI prompt read — nothing else walks the tree.
  `qLos(q)` drops a tag whose objective no longer exists at READ time rather than
  deleting it, so a mistaken edit to the tree loses nothing.
- **Two pickers, and they are not the same job.** `loPickerOverlay` picks the
  OBJECTIVES for one question (in the editor; nothing is written until Apply).
  `qTagOverlay` picks the QUESTIONS for one objective (on the Syllabus page; each
  tick writes immediately, because a teacher filing thirty questions should not
  have to remember to save).
- **Tagging writes `los` and nothing else** (`sylSaveLos` → `setDoc(…, { los },
  { merge: true })` on the public half). The answer key lives in its own document
  and is never in hand on that page, so re-saving the whole question there could
  only ever lose something. `los` is not in `QUESTION_KEY_FIELDS`, so it stays in
  the student-readable doc — which is what lets a student browse the map.
- **`var editorLos`, not `let`** — the syllabus block sits at the END of the
  module and `resetEditor()` runs during module evaluation, so a `let` would still
  be in its temporal dead zone and the whole app would fail to start.
- ✨ **Suggest** sends the question plus the objectives for its own level (the
  whole syllabus when it has no level) and reads the reply through
  `_parseAIJson`, so a truncated response still parses. Ids the model invents are
  dropped; the result is re-sorted into syllabus order.
- **⚡ Rapid add and the paper import file themselves** (`sylAutoFileLos`,
  v1.33.0). Both drop questions straight into Vetting without an editor stop, so
  ✨ Suggest is never pressed on them — thirty screenshots used to be thirty
  untagged questions on a map that exists to show what is covered. Auto-filing
  runs the *same* `sylSuggestLos` call as the button, per question, as it lands.
  - **It can never fail its caller.** A question that could not be filed is still
    a question worth keeping, so every path swallows its error and returns `[]`;
    `processRapidJob` starts the call and awaits it at the BOTTOM, so it overlaps
    the diagram crop and upload and costs the job no extra wall-clock.
  - **It never overwrites objectives that are already there** — the flag is
    "unfiled", not "re-file".
  - **The vetting card shows what was filed** (📐 badges, or a *No objective*
    warning beside the existing *No answer key* / *Diagram missing* ones). Filing
    without an editor stop is only safe because the result is visible before
    ✅ Approve; ✎ Edit opens the editor with the tags already in place.
  - **The paper import files AFTER the questions have landed**, not inside the
    import (`rapidAutoFileBatch` → `sylAutoFileMany`, `SYL_AUTOFILE_PAR` at a
    time), re-saving each vetting doc as its own call returns. Forty more AI
    calls must not be something the teacher waits on. `_rapidFilingIds` is what
    lets a card say *Filing…* instead of looking like one that matched nothing.
  - The switch is on the Rapid add pad, default ON, device-local in
    `localStorage`. `openRapidAdd` reads it — **never at module-evaluation
    time**, because the helpers sit in the syllabus block at the END of the
    module (the same temporal-dead-zone trap as `var editorLos`).
- **The map counts the card game's questions too** (v1.22.0). `sylQuizFor(loId)`
  reads `TCG_QUIZ_BY_LO`, and the badge, the sub-strand tally, the *Only gaps*
  filter and the coverage headline all add it to the bank's own — a P4–P6
  objective is never shown as a gap a student can already practise. They are NOT
  bank questions (no marking guide, no answer key, no attempt record), so the
  ▶ Try panel (`sylQuiz*`, its own overlay reusing the `.tcg-quiz-*` skin) only
  teaches the working — and it deliberately **pays nothing**: the faucet lives
  inside the games, never on a page a student can reopen at will.
  - …until an admin presses **📥 Import to bank** in the coverage card, which
    makes them ordinary bank questions and retires the card-game panel for
    every objective it covered. See `sylImportQuizToBank` under Nova Protocol.

## 🩺 Diagnostic tests (v1.29.0)
A diagnostic test **IS a saved worksheet** — same `users/{uid}/mathWorksheets`
collection, same doc shape — carrying two extra fields: `kind: 'diagnostic'` and
`segments: [{ lo, questionIds }]`. That is the whole trick: printing, preview,
✍️ Practise, the ✎ Questions drawer, the overview page and the student's own
📄 My Worksheets list all work on one **unchanged**, and **no `firestore.rules`
deploy is needed** — which matters, because that file is shared with the Science
app. `dg*` is the prefix; the page is `#page-diagnostic`, admin-only.
- **`questionIds` stays the flat, ordered, authoritative list**; `segments` only
  records which objective each id was picked under. Sheet order IS print order,
  so a question's number on the paper is its index in `questionIds` — and those
  same numbers are the report's column headings.
- **`dgTestSegments` resolves drift at READ time**, the way `qLos` does. The ✎
  Questions drawer edits `questionIds` and knows nothing about segments, so an
  id with no segment falls back to the question's own first `los` tag and then
  to an "Unfiled" group. Never try to keep the two lists in sync by hand.
- **The FIRST attempt on each question is the diagnosis** (`dgReduceAttempts`).
  A re-try after the objective has been taught measures the teaching, not what
  the pupil walked in knowing, so it must never rewrite the report; the retry
  count is kept and shown (`2×`).
- **Results come from `users/{uid}/mathPerformanceAttempts`** — the
  server-written record, so a mark cannot be forged — read per student with
  `where('questionId','in', chunk)` in tens. No `orderBy`, so no composite index
  is needed. The games' own `questionAttempts` rows are deliberately NOT read: a
  question answered inside Nova Protocol is practice, not a test sitting.
- **A skipped question counts as a miss on the student's row AND in the class
  average**, because the two numbers are printed side by side and have to agree.
  What a skip must not do is hide — `missing` is reported beside every bar.
  Students who never sat the paper are excluded from the class figures entirely
  and hidden behind the *Show students who haven't sat it* toggle.
- **📊 The marks record** (`wsScoreTableHtml`, v1.31.0) is a page at the back of
  the exported paper: one row per question under the objective it tests, a ✓/✗
  pair, a marks box, an objective subtotal and a grand total. **One mark per
  question, subtotalled per objective** — the same arithmetic `dgReportModel`
  does, so a teacher marking on the grid and a teacher reading the on-screen
  report cannot disagree.
  - `opts.scoreTable` on `wsBuildDocumentHtml` is the ONLY diagnostic-shaped
    thing the worksheet builder knows about, and it is a plain
    `[{ code, text, items: [{ n, title }] }]`. An ordinary worksheet passes
    nothing and the page is not emitted.
  - **The rows are numbered off the questions ACTUALLY PRINTED**
    (`dgScoreSegments` walks the resolved question list, not `questionIds`).
    `wsSavedQuestions` drops an id whose question has left the bank, so
    numbering from the test's own list puts the grid out of step with the paper
    the moment one goes missing.
  - The flag (`includeScoreTable`) is a property of the TEST, so 🖨️ Print from
    📄 My Worksheets honours it too — the same test must not come out
    differently depending on which button was pressed. A test saved before the
    field existed reads a missing flag as ON, like the other extras.
- **`dgReportModel` is the single source of the numbers.** The table, the
  per-objective bars, the written breakdown, the CSV and the printed report are
  all rendered from that one object, so no two of them can disagree.
- The page re-renders from state on every change, so it uses **one delegated
  click/change handler** on `#diagnosticBody` rather than per-element listeners.

## The pupil's level — the cap on which questions the games ask (v1.27.0)
A pupil practises at their own level and everything BELOW it, never above: P4
meets P4, P5 meets P4–P5, P6 meets the whole P4–P6 set. Revision downwards is
the point — a P6 pupil who has forgotten how to round to the nearest 1000
should still be asked.
- **`qWithinStudentLevel` is the whole gate**, and it bites INSIDE the games
  only: both halves of `_tcgQuizPool` (the bank's auto-gradable questions and
  the built-in `TCG_QUIZ` rows) run through it and nothing else does. The 📐
  Syllabus map stays browsable at every level on purpose — reading ahead is not
  being tested on it.
- **`qLevelCeiling` takes the HIGHEST level a question declares**, across its
  own `level` field and the front of every `los` tag. Highest, not lowest: a
  question tagged across two levels is as hard as its hardest objective, and the
  promise is that a P4 pupil never meets P5 content.
- **No level declared → not withheld.** A bank whose questions were never
  levelled would otherwise vanish from the games the moment a pupil chooses a
  level. Admins and guests are never capped either (`studentLevelsAllowed`
  returns null) — a full pool beats a silently empty one.
- **The level is IN the `_tcgBuiltIn` cache key**, not just the uid. Keyed on
  the uid alone, a pupil who changes level mid-session keeps the old pool until
  a reload.
- **It lives on `mathLearningProfile`, not a settings doc of its own.** The
  rules allow-list `users/{uid}/settings/{docId}` writes BY DOCUMENT ID, and
  `firestore.rules` is shared with the Science app — a new id would cost a
  whole-project rules deploy for one string. Mirrored onto
  `studentProfiles/{uid}` so the teacher sees it on the Student Results roster.
- It changes WHICH questions are asked, never how much they pay — see the
  economy rules below — so re-declaring a level cannot be farmed for points.

## ⚡ Rapid add on a PHONE (v1.35.0)
The pad was a paste target and nothing else, so on a phone it was **a box that
could not be filled**: no Ctrl/⌘+V, nothing on the clipboard to paste, nothing
to drag. The camera and the gallery are the way in there.
- **`(pointer: coarse)` is the whole gate**, in the CSS (`.rapid-desk` /
  `.rapid-touch`) and in `rapidTouch()` for the JS half. On a mouse the pad is
  the box it always was — same wording, same paste, same drop, same hover-paste
  — and a touchscreen laptop driven by a trackpad reports a FINE pointer, so it
  keeps the paste pad too.
- **Both routes end at `startRapidJob`**, the ONE queue entry point, so a photo
  is read, cropped, filed on the syllabus map and dropped into Vetting exactly
  as a pasted screenshot is. Do not give the phone its own pipeline.
- **The picker's `value` is cleared BEFORE the files are queued.** An `<input
  type=file>` still holding last time's file fires no `change` for the same
  photo picked twice, so the second tap does nothing at all — a button that
  looks like it works and does not.
- A camera photo needs no shrinking step of its own: `imageFileToInlineMedia`
  already caps every image at 1800px and re-encodes it as JPEG on the way to the
  model, so the phone route inherits that for free.

## 📄 A whole PDF in ⚡ Rapid add — every page read as its own screenshot (v1.58.0)

`_loadPdfJs` / `_pdfRenderPage` / `PDF_PAGE_MAX_SIDE` / `RAPID_PDF_MAX_PAGES` /
`RAPID_PDF_PAR` / `rapidAddFiles` / `_rapidQueuePdf` / `_rapidPdfPump` /
`_rapidExpandPdf` / `_rapidPageFile` / `failRapidJob` (search
`A PDF IS EXPLODED INTO PAGES`), plus `startRapidJob`'s turn-away,
`processRapidJob`'s `blankOk`, `rapidPayloads` and `autoDiagramIntoBlock`'s
`opts.sharePage`. **All four portals carry the same block — ship a change to all of
them together.**

Paste, drop or pick a pile of PDFs on the pad and every question in every one of
them lands in Vetting. Each PDF is rendered to page images by pdf.js and **each
page is queued as an ordinary rapid job** — which is exactly what a pasted
screenshot is — so the reader, the diagram rectangle, the pixel passes, the
batch level, the syllabus auto-filing, the duplicate warning, the vetting card
and the red failure card all follow for free.

- **A PDF IS NEVER SENT TO THE MODEL WHOLE from the pad**, and both halves of
  that failure are silent. There is no single page to measure a rectangle on,
  so **every figure in the paper is lost** — which is precisely what 📄 Choose
  a paper has always had to say about itself. And a whole paper asked for in
  one reply runs out of room, which does not error: it TRUNCATES, and
  `parseAIJson` repairs it into a perfectly valid-looking reply with the last
  questions not in it. The turn-away lives **inside `startRapidJob`**, not only
  in the door, so a caller added later cannot bring that read back.
- **📄 Choose a paper is still there and is still a different thing.** It reads
  the WHOLE file in one pass, which is faster and cheaper and is the only way a
  question running from the foot of one page to the top of the next comes back
  as one question — and it cannot crop a figure. The pad's PDF route is the
  other trade: a call per page, and every figure cut out. Do not merge them;
  the panel now says which to use when.
- **`rapidAddFiles` is the ONE DOOR** every route hands its files to — paste,
  drop, the picker and the camera. A route with a pipeline of its own is a
  route that drifts, and the drift shows up as "PDFs work when I drop them and
  not when I paste them".
- **A PDF copied in Explorer or Finder arrives on the clipboard as a FILE**, so
  `rapidPaste` reads `kind === "file"` rather than an image mime type. Matching
  on `image/` alone makes "paste a pile of PDFs" a paste that silently does
  nothing at all.
- **THE BATCH LEVEL IS CAPTURED WHEN THE FILE IS QUEUED** and carried to every
  page of it, and to every question on every page. Rendering a forty-page paper
  takes real time and the pad stays open the whole while, so a level read inside
  the render loop files the back half of a P3 paper at P4 the moment the author
  moves the picker on — and both halves look perfectly right on their cards.
- **ONE PDF IS RENDERED AT A TIME** (`_rapidPdfQueue` / `_rapidPdfPump`): ten
  papers at once is a canvas per page of all of them, held in memory, on a
  school Chromebook. **At most `RAPID_PDF_PAR` pages are in flight**, because a
  page is an AI call and forty at once is a rate limit rather than a fast
  import — the render loop waits on them, which is also what keeps the
  questions arriving in the paper's own order.
- **A PAGE WITH NO QUESTIONS ON IT IS NOT A FAILURE** (`blankOk`). Cover sheets,
  instruction pages and blank backs are most of what the front of a paper holds,
  and a red card for each of them is a wall of red that makes the one real red
  card get clicked past. An empty page is counted and named in the paper's
  summary instead. **A page that DID fail names its paper and its page**
  (`job.source`) — "Couldn't read this screenshot" on a forty-page paper leaves
  the author with nothing to go back to. `failRapidJob` is that one shape of
  failure, lifted out of `processRapidJob`'s catch so the PDF expander shares it.
- **`_pdfRenderPage` is the ONE renderer.** It paints the canvas white first: a
  PDF page is transparent where nothing is drawn and a JPEG has no alpha, so
  the paper would otherwise come out black.
- **pdf.js is loaded ON DEMAND** from two CDNs (the second for a school network
  that blocks the first), the first time a PDF reaches the pad — never at first
  paint. A blocked load is not remembered, so the next attempt tries again.
- Run **`node tools/rapid-pdf-tests.mjs`** after touching any of it.

### …and a PAGE holds several questions (v1.58.0)

`rapidPayloads` and the `many` argument to `aiQuestionReadPrompt`.

⚡ Rapid add read exactly ONE question out of whatever it was given, which is
right for a screenshot somebody took of one question and **wrong for a rendered
PDF page**: a sheet of a maths paper carries four or five, and four of the five
were silently thrown away on a page that still produced a perfectly good vetting
card.

- **ONE prompt, one extra paragraph.** `aiQuestionReadPrompt(isPdf, withBox,
  many)` is still the single wording Rapid add and ✨ Build with AI share — a
  fix reaches both. `many` is passed only by Rapid add; ✨ Build with AI leaves
  it off and its prompt is byte-for-byte what it was, because the editor holds
  ONE question.
- **`rapidPayloads` is the ONE place a reading becomes a list.** The
  single-question shape is still accepted, so a screenshot of one question comes
  out exactly as it always did.
- **The rule is the shared stimulus, not the numbering.** Numbered questions
  that share nothing are SEPARATE; a figure, table or instruction line followed
  by numbered questions about it is ONE question with its parts inside it. The
  prompt gives the model the test in one line: *if you deleted every other
  question on the page, would this one still make complete sense?*
- **The paper's own number is a title PREFIX and never part of the wording** —
  the same rule, in the same words, as the 📄 paper import: a bank question
  stands on its own, and one that opens at "24." reads as though twenty-three
  are missing.
- **Each question crops from ITS OWN rectangle** (`row.diagramBox`), or five
  questions on one page share the first one's picture.
- **EVERY QUESTION ENDS UP WITH A PICTURE, and the page is prepared ONCE**
  (v1.58.0, `autoDiagramIntoBlock`'s `opts.sharePage`). A figure printed above
  two questions belongs to both, so the prompt says in as many words that every
  entry setting `hasDiagram` carries its OWN `diagramBox` and that two
  questions sharing one figure repeat the SAME rectangle. When a question's
  rectangle still comes back unusable it falls back to the WHOLE PAGE, which is
  one ✂️ crop away from being right.
  - **v1.57.0 held that backup off a multi-question page**, reasoning that five
    identical whole-sheet pictures were worse than none. **They are not**, and
    that is what the reported bug was: a shared pie chart above Q7(a) and Q7(b)
    left both with an empty slot and a *Diagram missing* badge, and the only
    way back is to go and find the paper again.
  - The page is cleaned and uploaded **on the first question that needs it**
    and the URL handed to the rest (`sharePage`, memoised on `_pagePromise` in
    `processRapidJob`). Five clean-ups of one sheet is five image-model calls
    for one picture, and five uploads is five copies of it in Storage. The DOOR
    asks for the page each time; the CALLER is what memoises it.
  - **`q.diagramWhole` marks it and the vetting card SAYS so** (🖼 Whole page —
    crop it). A whole page in a picture slot looks exactly like a figure
    somebody has already cropped, which reads as finished work and is approved
    into the bank uncropped.
- **Each question is saved as it is built**, not batched at the end: a failure
  on question 4 must not lose the three that already read perfectly.

## 🧭 All the apps under one roof (v1.89.0)

`POLYMATH_TOOLS` / `polymathToolFor` and the tools half of `subjectRenderMenu` (search
`ALL THE APPS UNDER ONE ROOF`). The subject switcher lists 🔑 Ans Key and 📖 Study Buddy under
*Your tools* — the same two blocks the Science portal (`polymathlc/cer`) carries byte for byte,
and the six rows Ans Key and Study Buddy carry as one `POLYMATH_APPS`. Same keys, same RELATIVE
urls, the folder is the REPO name (Science is `cer`, Study Buddy is `tutor`). The click handler
that opens a tool's embedded page is the same text too; this app has no `#page-tutor` /
`#page-anskey`, so the guard leaves the row the plain link it is. **Ship a change to the table to
every app** — a menu that differs between two of them is a menu one has let drift. Run
`node tools/subject-level-tests.mjs` after touching it: it still pins the four subjects and their
urls, and `SUBJECT_APPS` must stay four — the tools are the OTHER table.

## The subject switcher — four apps, one student (v1.36.0)

`SUBJECT_APPS` / `subject*` in the module, plus `#subjectSwitch` and the
`.subject-*` CSS. A pill in the **top-right of every page** naming the subject
you are in; click it and the other three are one tap away.

Polymath teaches four subjects through four separate apps — this one,
`polymathlc/english`, `polymathlc/chinese` and `polymathlc/cer` — and they share
a Firebase project and a sign-in and **nothing else**: four question banks, four
sets of progress, four syllabuses. A pupil taught three of them had one bookmark
per subject on a school Chromebook, and the subject they never bookmarked is the
one they stopped using.

- **It is a LINK, not a router.** Four `<a href>`s and no JS navigation: each app
  stays reachable at its own URL exactly as before, nothing here redirects or
  gates anything, and middle-click / open-in-new-tab behave the way a pupil
  expects — which a `location.href =` handler would quietly break.
- **The URLs are RELATIVE (`../cer/`), and that is load-bearing.** The four are
  GitHub Pages project sites — `polymathlc.github.io/{math,english,chinese,cer}`
  — so they are sibling folders on one host, and a relative hop resolves there,
  on a local checkout with the four repos side by side, and on a custom domain
  later, without this file ever naming a host. An absolute
  `https://polymathlc.github.io/…` works perfectly until the centre moves to a
  domain of its own and then sends every pupil back to the old one.
- **Science lives at `../cer/`** — the repo name, not the subject name.
  `../science/` is a 404 for the whole school at once and reads as a link
  somebody forgot to finish.
- **`SUBJECT_KEY` says which of the four THIS app is**, and it is the ONE line
  that differs between the repos — the rest of the block is identical in all
  four, so a fix copies straight across (the same reason the Nova Protocol
  identifiers are unchanged from cer's). `subjectCurrent()` falls back to the
  first entry, so a `SUBJECT_KEY` naming nothing does not throw: it labels this
  app as the wrong subject and offers a link back to where you already are.
- **The menu is built from `SUBJECT_APPS`**, never written out in the markup, and
  the current subject is shown and MARKED rather than dropped — a menu that
  silently omits where you are leaves a pupil unable to tell which app they are
  looking at. It is a `<div>` rather than an `<a>`, because a link back to the
  page you are on reloads the app and loses whatever was half-typed.
- **It is turned on from `enterApp`**, the one function every signed-in path goes
  through, and hidden until then or it floats over the login card.
- **`z-index: 150` sits in a deliberate gap**: above the sidebar (100) and the
  sticky `.topbar` (40) so it is always reachable, below every `.overlay` (300)
  so a dialog covers it, and below the two announcement banners (1200/1201),
  which are top-centre and unaffected.
- **`.topbar` gives up its right-hand corner** (`padding-right`), because that is
  where the hero chip, the bell, the flag inbox and the AI badge live and the
  switcher floats over them. The block is fixed to the viewport rather than
  dropped into `.topbar-actions` so that it stays byte-for-byte the one the
  other three portals carry — they have no global top bar at all.
- **It must be a direct child of `<body>`, and that is the one thing that broke
  it.** From v1.36.0 to v1.45.0 the markup sat INSIDE `#tcgLoreBook` — the Nova
  Protocol lore-book overlay, which is `display:none` until a pupil opens the
  Codex — because that overlay was never closed and the browser auto-closed it
  at `</body>`, swallowing everything appended after it. So the pill was in the
  file, wore the right label, listed the right four urls, passed every case in
  the harness, and **no pupil ever saw it**: the other three portals were
  connected and this one silently was not. Being `position: fixed` makes it
  worse rather than better — a fixed element still inherits an ancestor's
  `display: none`, so `subjectShow()` setting display on the WRAP could never
  bring it back. The same unclosed div had already swallowed `#appVersion`, the
  badge that tells the user whether a deploy went through, which is why nothing
  on screen ever hinted at any of it. **Anything appended near `</body>` goes
  after the last overlay closes, never inside one**, and the harness now parses
  the markup and pins both ids at depth 0.
- Run **`node tools/subject-level-tests.mjs`** after touching any of it.

## ⚡ Rapid add: the level a BATCH is filed at (v1.36.0)

`rapidLevel` / `setRapidLevel` / `rapidApplyLevel` / `rapidLevelOptions`, and the
`#rapidLevelWrap` picker above the pad. An author working through a pile of
screenshots is nearly always working through ONE year's paper, and the AI was
choosing the level one screenshot at a time from the wording alone.

- **`q.level` IS a real field here**, so the batch level is simply STAMPED on —
  unlike the three language portals, where a level is read off the topic and the
  same feature has to narrow the topic list instead.
- **It is stamped BEFORE `sylAutoFileLos` runs**, not after. That call scopes its
  objective search to `q.level`, so setting the level first is what makes the
  objectives come back from the year the author asked for.
- **`rapidApplyLevel` also filters `q.los`**, and that half is not decoration:
  **`qLevelCeiling` takes the MAX** over the level field and the front of every
  objective tag, so one P6 objective on a question stamped P5 makes it a P6
  question again — while the level badge on the vetting card still reads P5.
  Objectives at or BELOW the level are all kept, because revision downwards is
  the point; an id that names no level is kept too, since `qLos` already
  validates ids and this must not become a second, blunter filter.
- **It runs TWICE on the rapid path** — once before the filing call and once on
  what came back — because the filing is what writes `los`.
- **The paper import shares the pad, so it shares the level.** `handleBulkPaper`
  captures it once before the read, tells the model the paper is that year, and
  stamps every question; `rapidAutoFileBatch` takes the level too and re-applies
  the ceiling guard inside its per-question callback, before the re-save.
- **The level is captured as the file is QUEUED** (`startRapidJob`), never read
  inside the job: the pad stays open while the AI reads, and an author who
  queues a P3 paper and switches the picker for the next one must not have the
  first land at P4 because it finished second.
- **It lives in `sessionStorage`** — a batch is one sitting, so it survives a
  reload mid-pile and is back to "Any level" in a new tab or tomorrow. A level
  that persisted for a week would be the one an author set last Tuesday and
  never noticed again.
- **The options come from `SYL_LEVELS`**, read at OPEN time and never at module
  evaluation — the syllabus block sits at the END of the module, the same
  temporal-dead-zone trap as `var editorLos` and `sylAutoFileOn`.
- The chosen level is named back in the status line and on the job card.
- Run **`node tools/subject-level-tests.mjs`** after touching any of it.

## Clearing the vetting list — deleting several at once (v1.37.0)

`_vetSelected` / `vetDeleteMany` / `vetRenderBulkBar` (search `DELETING SEVERAL
VETTING QUESTIONS AT ONCE`), plus the tick box on every vetting card, the
`#vetBulkBar` above the list and **🗑 Delete all** beside ✅ Approve all.

The vetting list is where a whole BAD BATCH lands — forty screenshots off the
wrong paper, a paper imported twice, a set the model made a mess of. Clearing
that one card at a time is forty confirm dialogs, which is why it gets left
instead, and a vetting list nobody clears is one nobody reads either.

- **Every route goes through `vetDelete`'s rule: delete is a MOVE TO THE BIN.**
  `binMove(q, "vetting")` is awaited BEFORE the vetting doc goes, so a failed
  write leaves the question exactly where it was and nothing here can destroy
  work. That order is what makes a one-press "delete all" safe to offer at all —
  the undo is the 🗑️ Bin for 7 days, and `deletedFrom: "vetting"` is what puts
  each one back in **vetting** rather than serving an unchecked draft to
  students from the bank.
- **The deletes are one at a time and AWAITED.** A batch has to be able to
  report that four of forty would not go, and those four stay on screen rather
  than being taken off a list they are still in.
- **The selection is PRUNED on every render** (`vetPruneSelection`). A ticked
  question approved into the bank, edited away or deleted singly is not a thing
  to delete; doing it in the renderer rather than in each of those paths is what
  covers a path added later.
- **The ticks live in a `Set` of ids, never as a flag on the question** — those
  objects are replaced wholesale by every re-read, which would drop the tick.
- **`.vet-pick` must set `appearance: auto`** — Tailwind's preflight sets it to
  `none`, which leaves an invisible white square where the control should be.
- Run **`node tools/vetting-bulk-delete-tests.mjs`** after touching any of it.

## "You may already have this one" — the duplicate warning (v1.38.0)

`_dupFind` / `_vetTagDuplicate` / `checkEditorDuplicate` / `dupWatchKick`
(search `YOU MAY ALREADY HAVE THIS ONE`), plus the `#dupWarnBanner` at the top
of the question editor and the ⚠ badge on a vetting card.

One matcher, asked from three places: the badge on a Rapid add / paper import
card, the live banner in the editor, and the confirm on 💾 Save. It is a
**prompt to look, never a verdict** — nothing here ever refuses to save.

- **It used to be asked from the two Rapid paths and nowhere else.** A question
  typed into the editor by hand was checked against nothing at all, so the only
  way to notice a duplicate was to remember one.
- **The banner is LIVE and the SAVE asks as well.** The banner sits at the top
  of a long editor and the Save button is at the bottom, so the confirm is the
  backstop. The listener is **ONE delegated pair on `#page-create`** rather than
  a binding per field — the editor rebuilds its own DOM continuously — and
  `renderEditorBlocks` kicks it too, because a builder writing blocks
  programmatically fires no `input` event.
- **The VETTING LIST is searched as well as the bank**, and every message names
  which through `_dupWhereLabel`. The commonest duplicate of all is the same
  screenshot read twice in one sitting, and both copies are then in vetting.
- **`_vetSim` is JACCARD — shared over the UNION — not containment.** It was
  `shared / Math.min(a.size, b.size)`, which cannot tell a duplicate from a
  shared stem: two questions built on one scenario have almost the whole of the
  shorter inside the longer, so containment scored them ~100% however
  differently they ended. Survivable while the only consumer was a badge;
  not once it raises a banner and a confirm on every save. It is also the
  measure the other three portals use, so all four now agree.
- **`_vetTokens` counts the TITLE and the MCQ OPTIONS, not just the body.** A
  math question is mostly digits and stock words, and two questions sharing a
  stem but offering different choices are not the same question.
- **The banner's 👁 button ASKS before it leaves** (`_dupOpenOriginal`). The
  banner is on screen while the author is mid-compose, so opening the twin
  replaces the draft they are looking at.
- Run **`node tools/duplicate-warning-tests.mjs`** after touching any of it.

### ⇄ Side by side — the comparison the warning was missing (vv1.40.0)

`dupCompare` / `_dupFindQuestion` / `_dupCompareSide` / `_dupDiffHtml`
(search `SIDE BY SIDE`), plus the `#dupCompareOverlay` in `index.html`.

The banner said *"this looks 90% like Sharing a Sum of Money"* and offered
exactly ONE button: **open** that question. Which replaces the draft — so the
only way to answer the question the banner asks (*are these two the same?*) was
to throw away the thing being compared, go and look, and then build it again
from memory. Nobody does that, so the warning got clicked past, which makes it
a warning that costs attention and buys nothing.

The two questions now go up **next to each other**: what is being written on the
left, what is already filed on the right.

- **Both sides go through the SAME renderer** — `renderQuestionBodyPreviewHtml`,
  split out of `renderQuestionPreviewHtml` so it takes the question OBJECT
  rather than an id, because the left-hand column is a draft that has never been
  saved and has no id to look up. A second renderer written for this view would
  be free to drift, and a comparison whose two halves are drawn by different
  code can flatter one of them.
- **Nothing is written and nothing is replaced by opening it.** It is a read.
  The one destructive action — loading the original into the editor — lives in
  the overlay's foot, still behind `dupOpenOriginal`'s confirm, and is now
  reached only by somebody who has actually seen what they are about to lose. It
  is **hidden** when the left-hand side is a saved question (a vetting card),
  because there is no draft to lose there.
- **`mineId` names the LEFT-hand question.** A vetting card passes its own id;
  the editor banner passes nothing, and the draft is read from
  `_dupEditorQuestion()`. That third argument to `_dupSeeOriginalBtn` used to be
  a boolean `guard` — same position, different meaning, so check both call sites
  if you change it.
- **It says what differs IN WORDS** (`_dupDiffHtml`, through the matcher's own
  `_dupTokenSet`). Two near-identical questions are near-identical to LOOK at,
  which is the whole problem: the eye slides straight over the one changed
  number. The words appearing on one side only are the fastest honest answer to
  "so what did they change?", and a diff computed on any other footing would
  contradict the percentage printed above it. When both lists are empty it says
  *word for word the same*, which is the strongest thing it can tell an author.
- Run **`node tools/duplicate-warning-tests.mjs`** after touching any of it —
  the direction of the difference strip is the silent one: reversed, the two
  lists read perfectly and tell the author the opposite of the truth.

## The game economy — every faucet is gated
🪙 points buy booster packs, so **no repeatable button may ever pay**. Every faucet
is behind one of: answering a question (`rpgAwardGameQuestion`, which has the
rushed-answer and wrong-run guards), a game credit (`_spendCredit` — 1 per 5
questions answered), or a once-a-day claim.
- **A duel pays nothing for winning.** `rpgAwardGameQuestion` inside `duelAnswer` is
  the only faucet there, which is what keeps the mode free to play.
- **⚡ The energy bar** pays a free 💠 Gold Pack every `ENERGY_PER_PACK` (50) correct
  answers, and fills only from an answer that already paid out. The pack is banked
  UNOPENED and claimed on the Packs tab — the reveal ceremony must not fire on top
  of the question the student is mid-way through.
- **No question inside a game is timed for reward.** Speed is measured only for the
  rushed-answer guard. Pressure comes from the game state (the horde walking on the
  gate), never from a clock on the stem.

## The leaderboards
`gameLeaderboard/{uid}`, one document per student, written with `{ merge: true }`
from two different code paths — **keep the merge or one path wipes the other's
fields**. Tabs: 📅 This Month / 🗓️ Last Month / ⭐ All-Time (XP, server-written),
🌌 **Nova** (questions answered correctly INSIDE the games, top 6) and 🎴 **Duel**
(duel questions × accuracy **counted twice**, top 3).
- **Squaring accuracy is what stops a board being won on volume.** Re-check
  900-questions-at-35% against 400-at-88% if you retune `SCORE_ACC_WEIGHT`.
- **Never rank a board on a currency-derived stat** — points buy things, so such a
  board can be climbed without answering anything.
- Adding a prize board means touching `rpgBoardXp`, `RPG_BOARD_TOP_N`,
  `rpgPrizeBadge`, `rpgRowClass` and `BOARD_BAN_SCOPES`, or bans and prizes leak.
- **A leaderboard is a promise: announce a change before it lands.** The prize lines
  on the Leaderboard page state the current rule in one sentence — keep them in step
  with the code.

## 📊 The Student Usage Tracker (v1.45.0)

`USAGE_MODES` / `usageMode` / `sutNormalise` / `sutPerfMode` / `sutVerdict` /
`sutVisible` / `sutByMode` / `sutRender` / `sutExportCsv` (search `THE STUDENT
USAGE TRACKER`), plus the `.sut-*` CSS and `#studentActivityOverlay`. Opened by
clicking a pupil on the Student Results roster. **All four portals carry this
block — keep them in step**; what genuinely differs here is the merge below.

Every question one pupil has completed, the result they got, and the **mode**
they did it in. The old overlay listed the rows and nothing else, so a teacher
looking at three hundred submissions could not answer either of the two
questions they actually have — *what has this child been doing?* and *how are
they getting on in it?*

- **It merges TWO attempt sources, and that is the whole reason it exists.**
  `users/{uid}/mathPerformanceAttempts` is the server-written record of marked
  work, and this overlay used to read it **alone** — while 🌌 Nova Protocol's
  trainer, duel and Siege write to `questionAttempts`. So three whole modes were
  **invisible**: the collection was being written and nothing on the teacher's
  side ever read it, and a pupil could answer hundreds of questions in the games
  with this page showing none of them. `sutNormalise` folds both into one row
  shape and everything after it works on that shape only.
- **The merge does not pretend the two are the same.** A marked attempt carries
  the AI's read of HOW it was solved (skill scores, strengths, a learning note)
  and a game answer is one tap on an MCQ — so the expandable method analysis
  stays on the rows that have it, and `src` records which collection a row came
  from, including in the CSV.
- **The GAP is measured across BOTH.** A pupil alternating between practice and
  a game has gaps neither collection can see on its own, so measuring inside one
  source under-reports rapid-fire answering exactly where it is most likely.
- **`sutStamp` must never hand a raw `Date` to `Date.parse`.** That coerces
  through `toString()`, which **drops the milliseconds**, so two answers a few
  hundred ms apart read as simultaneous — the gap measured wrong in precisely
  the case it exists for. A Firestore `Timestamp`, an ISO string and a `Date`
  all arrive here.
- **`sutPerfMode` reads the finer fields when they are there and falls back to
  `source` when they are not.** `source` says where the QUESTION came from
  (bank / generated / starter), which is a different axis; `via` and
  `practiceMode` — added to the attempt doc in `functions/index.js` — say what
  the pupil was actually doing. Every attempt written before that shipped still
  reads as *Marked practice*: **the log must never depend on a Cloud Functions
  deploy having happened.** (Deploy the functions to start getting 📸 Photo
  marking and ✨ AI practice told apart on NEW attempts.)
- **The SERVER's verdict wins** over a credit recomputed here — it is what the
  marker actually decided, and overruling it would let the tracker and the
  pupil's own result screen disagree about the same attempt. A game answer has
  no verdict, so it falls back to its credit at the same ≥0.95 floor the Cloud
  Function's stats use.
- **`USAGE_MODES` is the ONE place a raw mode becomes words**, and a mode with
  **no entry still shows** as its own raw string: an unlabelled mode is a
  missing label, but a question dropped out of the log because nobody wrote a
  label for its mode is a **missing question**, and two unlabelled modes merged
  into one row is a breakdown that lies.
- **`sutVisible()` is the ONE place the window is decided** — the count, the
  table, the breakdown and the CSV all read it, so an export can never hold rows
  the table did not show.
- **Which rows are EXPANDED is state (`_sut.open`), not a class on a div** — the
  body is replaced wholesale on every filter change, so a panel opened by hand
  would snap shut under the teacher reading it. Same reason the answer-key
  cross-check keeps `_akc.open`.
- The marked record is capped at `SUT_PERF_LIMIT` (400) and says so; the game
  log is not, because it is a single-field query with nothing to page.
- It is **READ-ONLY**. Nothing in the block writes anything anywhere.
- Run **`node tools/usage-tracker-tests.mjs`** after touching any of it.

### This dashboard shows THIS subject's work only (v1.46.0)

`ATTEMPTS_COL` / `ATTEMPTS_COL_LEGACY` / `sutLegacyGameRows` / `logGameAttempt`
(search `THE GAME ATTEMPT LOG LIVES IN THIS APP'S OWN COLLECTION`).

The tracker read a **top-level `questionAttempts`** — and so did the Science app
(`polymathlc/cer`), in the same Firebase project, under the same uid. 🌌 Nova
Protocol is a re-themed port of Realm of Embers with the identifiers
deliberately kept identical, so both apps wrote the same mode strings into it:
`tcg-train`, `tcg-duel`, `tcg-siege`.

So a pupil taught both subjects had their **Ember Siege answers listed here as
Orbital Siege**, and their Nova Protocol answers listed on the Science
dashboard as Ember Siege. It is the failure this app's own naming rules exist
to prevent, and it is completely silent: the overlay opens, the breakdown
tallies, the CSV exports, and the numbers are plausible.

- **`ATTEMPTS_COL` is `mathQuestionAttempts`**, named ONCE at the top of the
  module beside `ADMIN_EMAILS`, and every write and the read go through it —
  never a literal. That is the same rule the three language portals follow
  (`enQuestionAttempts` / `zhQuestionAttempts`), and it is why they were never
  affected. **It needs the `firestore.rules` block that ships with it**, or the
  collection fails closed: reads come back empty, writes are denied, and
  nothing on screen explains why. See the DEPLOY WARNING at the top of that
  file — it is shared with the Science app.
- **`mathPerformanceAttempts` was never affected**, because it lives under
  `users/{uid}` and is server-written. Only the GAME half was shared, which is
  also why the bug survived: the bigger, more-read half of the merge was
  correct all along.
- **`ATTEMPTS_COL_LEGACY` is a MIGRATION SHIM, not a third source.** It reads
  the old collection once more so a pupil's Nova Protocol history is not lost
  to the rename, and **everything it returns goes through `sutLegacyGameRows`
  before it is believed**. Delete both when that history stops mattering.
- **`sutLegacyGameRows` attributes a legacy row by WHOSE BANK its question is
  in**, because nothing in the row itself says. A Science question id is never
  in the Maths bank. The test is **one-directional on purpose**: a Maths
  question deleted since is dropped rather than shown, since putting another
  subject's work on this dashboard is the failure being fixed and a missing old
  row is not. A row that cannot be attributed is never guessed at.
- **A failed legacy read is not a failed load**, the same way the game read
  already was not: it only means the history from before the split is
  unavailable, and everything since is unaffected.
- Rows the Science app already holds are **not** rewritten. They stop arriving
  from this app; the ones written before v1.46.0 stay in its collection, where
  its own tracker marks them *removed from the bank*.

### Every mode must actually log (v1.46.0)

The tracker is only as good as the weakest game: a mode that pays points and
writes no attempt is a mode whose questions the teacher cannot see at all, and
nothing on any screen says so.

- **`logGameAttempt(q, correct, mode, ms)` is the ONE door.** Three
  near-identical copies had already been written — the trainer's inline block,
  `_duelLogAttempt` and `_emsLogAttempt` — and a fourth was simply missed:
  **⚔️ Nova Legends called `rpgAwardGameQuestion` and logged nothing**, so a
  pupil could answer two hundred questions inside it and this page showed none
  of them, while `USAGE_MODES` carried a "Nova Legends" label for a mode
  nothing ever wrote. Adding a game is a call here plus a row in `USAGE_MODES`,
  never a fourth copy.
- It is **fire-and-forget** — a failed log must never interrupt a game
  mid-answer — and the local rotation stamp (`_gqMark`) comes FIRST, so a
  question answered offline still stops being re-served.
- A built-in `TCG_QUIZ` row is never logged (`q.db && q.id`): it is not the
  teacher's question and writes no teacher-visible mark anywhere else either.

## The clone stamp shows what it is about to stamp (vv1.39.0)

`_annotClonePeekSrc` / `_annotUpdateClonePeek` / `ANNOT_PEEK_MIN` and the
`#annotClonePeek` canvas inside `#annotBrushRing` (search `The clone stamp's
live preview`).

The source pin says where the copy comes FROM and the brush ring says how big
the mark will be. Neither says what the mark will BE, so lining a stamp up
meant clicking and then looking at what landed — and undoing it when it was
half a letter out. **The ring is now filled with the patch that would be
stamped this instant**: a lens on the source, carried under the pointer, at the
same zoom as everything else.

- **It lives INSIDE the ring**, so it is positioned, sized and hidden by exactly
  the code that already does all three for the ring. `_annotUpdateBrushRing` is
  still the ONE place either of them moves.
- **The source point is different before and during a stroke, and getting that
  backwards is the silent failure.** Before the first dab there is no offset, so
  starting the drag here is what would put the source POINT under the pointer —
  the preview is centred on `cloneSrc`. Mid-stroke the offset was locked in at
  pointer-down, so it is `(pointer in image px) − cloneOff`, which drifts away
  from the mark at the speed of the hand if it is computed the other way round.
- **`_annot.ptr` is in STAGE coordinates and the source is in IMAGE pixels**, so
  zoom and pan come off first. Read it raw and the preview is right only at 100%
  with no panning — which is how the editor opens, and therefore how anyone
  would check it by hand.
- **Mid-stroke it reads `cloneSnap`, not the live canvas** — the stamp reads the
  frozen snapshot, so dragging back over ground already covered would otherwise
  preview the copy instead of the source, and the two diverge exactly where it
  matters.
- The backing store is the brush in **image** pixels, so the preview is
  pixel-for-pixel what the dab puts down however far the view is zoomed; under
  `ANNOT_PEEK_MIN` (14) screen px there is nothing to see in the ring and it is
  not drawn. The ring goes white-on-black while it is previewing — a black
  hairline over arbitrary artwork is the one thing that disappears.
- Run **`node tools/clone-preview-tests.mjs`** after touching any of it.

## ✨ Regenerate — say what you want and the AI redraws it (vv1.39.0)

`annotAiRegen` / `_annotAiBarInit` / `_annotAiSyncScope` / `_annotSelBox` /
`ANNOT_AI_KEEP` (search `REGENERATE`), plus the `#annotAiBar` under the
selection bar in the Touch up editor.

AI content-aware fill answers exactly ONE question — *take this out* — with a
prompt nobody can change. Everything else an author actually wants of a picture
("rub out the pencil marks", "make the arrow red", "redraw this beaker
cleanly", "put the missing axis label back") had **no door at all**. This is
that door: a line to type in, and the same image model behind it.

- **TWO SCOPES, and the difference between them is the whole safety story.**
  With an area SELECTED only that area may change: the model is shown the
  picture with the area **RINGED rather than blanked** — "make the arrow red"
  needs the arrow still visible, which is exactly what content-aware fill's
  magenta blanking destroys — and the reply is composited back through
  `_annotWithSelClip`, so a model that quietly rewrote the whole page cannot
  touch one pixel outside the selection. With NOTHING selected the whole picture
  is redrawn, which is the honest reading of "no area chosen".
- **The bar NAMES the scope it is about to use** (`_annotAiSyncScope`, kicked
  from `_annotSelSyncBar`), because those two are very different things to press
  a button on.
- **The magenta marker is drawn just OUTSIDE the selection**, so it never covers
  the content the instruction is about — and anything of it that survives into
  the reply is outside the clip and therefore cannot be composited back.
- **It is ONE history step either way**, so ↶ Undo puts the original back. That
  is what makes an experimental prompt cheap enough to actually experiment with.
- The whole-picture branch **clears the canvas and draws**, never a `'copy'`
  composite: a canvas stranded in a composite mode erases everything drawn
  afterwards (the same trap `_annotResetCompose` exists for).
- `_annotAiBarInit` runs on every open, so **last picture's instruction is never
  left sitting in the box** one Enter away from being run on this one.

## ✍️ AI complete — carry the paragraph on from where you stopped (v1.48.0)

`completeBtnHtml` / `_aicTrimEcho` / `_aicJoin` / `_aicUnquote` / `_aicAppendInto`
(search `✍️ AI COMPLETE`), plus the ✍️ **AI complete** button beside ✨ Improve
and ✂️ Shorten on every prose box in the question editor. **All four portals
carry the same block — keep them in step**; only the subject line of the prompt
differs.

An author half way through writing a passage, a model answer or an explanation
had two AI buttons and both of them *rewrote what was there*. Neither is any
use to somebody who has stopped mid-sentence and wants the rest — so the thing
they actually wanted, they typed themselves.

- **It only ever ADDS, and that guarantee is STRUCTURAL rather than something
  the prompt asks for.** ✨ Improve and ✂️ Shorten hand their reply to a setter
  that REPLACES the whole box; `_aicAppendInto` appends, and the existing markup
  is never re-serialised. So nothing the model returns can change a word that is
  already there — and the author's own bold, underline and pasted pictures
  survive, which a plain-text round trip would flatten.
- **`_aicTrimEcho` is the net, because the model restates before it continues.**
  Asked to carry on, it very often repeats the last sentence first, and now and
  then the WHOLE paragraph. Appended verbatim that puts the author's opening in
  the box twice, which reads exactly like the button having mangled it. Whatever
  of the existing text the reply opens with is cut — matched on
  whitespace-folded, lower-cased text so a reply that reflows the spacing is
  still caught, and **longest tail first**, or a shorter match leaves the rest of
  the repeat behind.
- **The other direction is the one that eats the work.** A trim firing on a
  coincidental few characters throws the real continuation away, so
  `AIC_ECHO_MIN` (10) is the floor below which an overlap is treated as
  coincidence. Both directions are silent and the app works either way.
- **`_aicJoin` never welds a space between two CJK characters.** 中文 and 华文 are
  written without them, so a space there is a space in the middle of a word;
  latin either side needs one, and a trailing space the author typed is not
  doubled. It is in all four portals, not just the Chinese one — a 华文 name or
  a quoted phrase turns up in any of them.
- **execCommand is what makes it cheap to try**: it keeps the browser's own undo
  stack, so ONE Ctrl+Z takes the whole completion back off again. The caret is
  moved to the END of the box first — appending at the caret (which is what
  🎤 Dictate does) would drop a completion into the middle of a sentence.
- **An empty box is refused.** Writing from nothing is a generated question,
  which is a different job and a different button; this one carries on from what
  is there.
- **The model is told to finish ASKING a question, never to answer it** — a stem
  the author is still writing must not come back with its own answer appended.
- **It shares `.improve-btn` for its looks, so ✨ Improve's handler needs a
  guard.** Improve is the one that runs on the bare class; without
  `contains('complete-btn') return` one press runs BOTH, and Improve rewrites the
  box — the exact damage this button promises never to do, delivered by the
  button itself. ✂️ Shorten has carried the same guard from the start.
- Run **`node tools/ai-complete-tests.mjs`** after touching any of it.

## 📷 A question that came off a photograph (v1.50.0)

`vetIsScanned` / `SCANNED_SOURCE` (search `A QUESTION THAT CAME OFF A PHOTOGRAPH`), plus
the purple outline and the **📷 From the Scan app** badge on a vetting card.

The Scan app (`polymathlc/scan`) reads a worksheet or an exam paper on a phone.
The teacher can now send any question it read straight into **this app's
vetting list** — `users/{uid}/mathVetting` — and it arrives as an
ordinary pending question with one extra field.

- **`source: "scan"` is the whole contract between two repositories that
  cannot see each other**, and it fails silently in both directions. Rename
  the value on either side and the card still arrives, still renders and still
  approves; it simply stops being purple and stops saying where it came from,
  with nothing anywhere to say so. **Ship a change to the word in all five
  repos together** (`scan`, `cer`, `math`, `english`, `chinese`).
- **It has to be LOUD, because a scanned question is not like a typed one.** It
  was read by a model from a picture of somebody's worksheet: the wording may
  be half a line short, **the diagram is not there at all**, and no topic is
  set at all — and a topic is what decides the LEVEL here, so it is not a
  guess to make from a phone; the card wears the app's own **No objective**
  and **Diagram missing** warnings on top of the purple.
  A card that looked like every other draft would be approved at the same speed
  as one somebody typed and checked, and reach the bank with a figure missing.
- **`vetIsScanned` is the ONE predicate**, and the outline and the badge both read
  it. Two tests would drift into a card that is purple with no badge (which
  reads as a styling bug) or badged with no outline (which is the warning made
  invisible).
- **The CSS ORDER is the ranking.** `.vet-card.is-new`, `.is-scan` and
  `.is-picked` weigh exactly the same, so only their order in the stylesheet
  decides which border a ticked card shows. `.is-scan` sits between the other
  two on purpose: put it last and the author cannot see what they are about to
  delete.
- **It lands in VETTING and nowhere else.** The Scan app writes one document
  into this app's vetting collection and touches nothing else — not the bank,
  not a student's progress, not the notebook. Approving it is the ordinary
  approve, and from then on it is an ordinary question.
- **The child's work never travels.** The Scan app marks what the student wrote
  on the paper; none of that is in the document. A bank question is the
  QUESTION, its options, its answer and why.
- Run **`node tools/scanned-question-tests.mjs`** after touching any of it.

## 🎙️ Transcription — ONE MODEL, ONE DOOR (v1.53.0)

`AI_TRANSCRIBE_MODEL` / `AI_TRANSCRIBE_DOWN_MS` / `TRANSCRIBE_PROMPT` /
`_transcribeModelGet` / `_transcribeClean` / **`aiTranscribeAudio`** /
`transcribeRouteNote`, plus the 🎙️ Speech line in the 🧠 AI Engine dialog.
**Every Polymath app that turns speech into text carries this block — ship a
change to all of them together.**

🎤 Dictate is read by `gemini-3.5-transcribe` now rather than by the chat
model. `aiTranscribeAudio` is **the ONE door** every recording goes through; a
call site that reaches past it to `askGeminiVision` is a mic still dictating on
the general model, and nothing on any screen would say so.

- **THE MODEL IS A ROUTE, NOT A PROMISE.** An id that has been renamed under
  us is a 400/404 on every recording — "the mic is broken" rather than "that
  id is out of date" — so it is tried first with `AI_MODEL` behind it, a
  refusal is remembered for `AI_TRANSCRIBE_DOWN_MS`, and a success clears the
  mark. That is the same reasoning `AI_FALLBACK_MODELS` already exists for.
- **NO THINKING CONFIG IS SENT.** `_thinkingConfigFor` exists because a level
  a model does not know is a 400 rather than a worse answer, and a speech
  model has no reason to know the chat models' scale — so the one call that
  could break it is deliberately not made.
- **`aiAudioToWavBase64` still runs first.** Browser MediaRecorder output is
  webm or mp4, which the API may refuse; 16 kHz mono WAV it takes. That was
  true of the chat model and is no less true of the speech one.
- **The dialog SAYS which model answered** (`transcribeRouteNote`), and says
  in as many words that dictation is **not** switched by the engine radio
  above it: a speech model transcribes better than a chat model, and the chat
  model stands behind it so a mic never simply stops working.

## 🪄 Tell the AI what to change — the command box in the question creator (v1.54.0)

`QCMD_*` / `qcmdNeedsRedraw` / `qcmdChangesFor` / `qcmdDiagramPrompt` /
`qcmdDiagramPromptRules` / `qcmdSummary` / **`qcmdRedrawDiagram`** / `qcmdRun`
(search `TELL THE AI WHAT TO CHANGE`), plus the `#qcmdPanel` box at the top of
the question editor. **All four portals carry the same block — ship a change to
all of them together; the Maths app calls
`qcmdDiagramPromptRules(n, false)` because it returns wording rather than
blocks, and its image door is `generateEnhancedImageDataUrl`.**

A box in the creator: say what you want different, and the question open in
front of you comes back as a NEW one. What is typed decides the wording — and
where the new wording no longer fits the figure, **the picture is REDRAWN FROM
THE PICTURE ALREADY ON THE QUESTION** rather than invented from nothing.

- **THE ORIGINAL IS NEVER TOUCHED.** The variant is loaded back into the editor
  as a new question (the editing id is cleared), so Save adds one rather than
  overwriting the question it came from, and nothing reaches the bank until the
  author presses Save. That is the whole reason this is a box in the creator
  rather than a button that writes a copy behind the author's back — a wrong
  instruction costs one glance, not a question.
- **THE PICTURE IS AN EDIT, NEVER A NEW DRAWING.** The existing figure is the
  reference image on every image call and `QCMD_DIAGRAM_RULES` pins everything
  the change does not name: the layout, the drawing style and line weight, the
  lettering, the labels, the proportions and the aspect ratio. A figure drawn
  from scratch comes back as a fresh picture of roughly the same thing, in a
  different style and at a different size — which is exactly what an author
  holding a scanned exam figure does not want. `qcmdRedrawDiagram` is the ONE
  door a picture is redrawn through.
- **WHICH PICTURE a change belongs to is POSITIONAL.** `diagramChanges` carries
  one entry per picture, in order, and `qcmdChangesFor` pads a short reply on
  the RIGHT and cuts a long one — so a model that answers about picture 2 alone
  can never have that change applied to picture 1. The wrong figure redrawn is
  the mistake nothing on screen would reveal: both pictures still look like
  perfectly good pictures.
- **A NON-ANSWER IS NOT AN INSTRUCTION.** Asked what must change, a model says
  "none", "-", "N/A" and "no change" at least as often as it returns an empty
  string, and any of those handed to the image model is a word painted into the
  figure — plus an image call spent redrawing a picture that was already right.
  `QCMD_NO_CHANGE_RE` knows them all, and `qcmdNeedsRedraw` refuses anything
  that is not a STRING: `String()`-ing a number or an object would send "12" or
  "[object Object]" to be drawn.
- **A PICTURE THAT COULD NOT BE REDRAWN IS KEPT, AND SAID SO IN WORDS**
  (`qcmdSummary`). A question whose new wording talks about a figure still
  showing the old numbers prints perfectly and is only found in front of a
  class, so a refused or failed redraw is reported rather than swallowed. It is
  never dropped either — a question with no figure at all is worse than one
  with the old figure.
- **An EMPTY box is refused.** This box exists so the author says what they
  want; a silent default is a question nobody asked for.
- **It is the SAME door as 🔄 Regenerate variant.** The box calls
  `regenerateQuestionVariant("same", instruction)`, so the checker subagent that
  re-solves the variant, the MCQ rebuild and the save-as-a-new-question rule are
  all written once. With the box empty that function is byte-for-byte what it
  always was: the diagram paragraph still forbids touching the figure and
  nothing asks for a redraw.
- **The checker is NOT shown a figure that is about to be redrawn.** It is told
  to make sure the wording matches the diagram, so the old picture in front of
  it would have it reject a perfectly good variant for not matching a figure
  that is on its way out.
- **`_imgSeedOriginal` runs before a picture is overwritten**, so ↩ Use original
  still gets back to the figure the question came in with.
- Run **`node tools/ai-command-tests.mjs`** after touching any of it.


## 🔍 The figure is found, cut out and cleaned (v1.55.0)

`autoDiagramIntoBlock` / `autoDiagramNote` / `_aiRefineCrop` /
`_cleanToBlackAndWhite` / `_BW_ENHANCE_PROMPT` (search `THE FIGURE IS FOUND, CUT
OUT AND CLEANED`), plus `finishAiBuild` / `aiFinishBar` and `sylAutoFileEditor`.
**Ported from the Science app (`polymathlc/cer`), which carries the same ladder
as `_fillBlocksFromAiBoxes` — keep the two in step.**

⚡ Rapid add already cut the figure out of the screenshot; ✨ Build with AI did
not. It asked for no rectangle at all, so it dropped an EMPTY picture block into
the editor and the author pasted the diagram in by hand, screenshot after
screenshot. Neither of them cleaned the picture up, and neither of them —
Build with AI — filed the question on the syllabus map. All three are the same
three steps the Science app already does, so this is that ladder, in ONE door.

- **`autoDiagramIntoBlock` is the ONE door**, and BOTH readers go through it, so
  the picture a question comes back with is the same picture whichever button
  read it. ① `cropBox2dFromImage` cuts the model's rectangle out and runs the
  pixel passes over it; ② `_aiRefineCrop` shows the crop ITSELF back to the model
  and asks for the rectangle around just the figure; ③ `_cleanToBlackAndWhite`
  re-renders it as crisp black line work, because these are photocopies and
  phone photographs. `cropBox2dFromImage` is called in exactly one place and the
  harness pins that — a second crop written into a caller is how the two readers
  drift into producing different pictures from the same screenshot.
- **A FIGURE IS NEVER SILENTLY LOST**, and every step falls back to the step
  before it: a refusal at ② keeps the crop, a failure at ③ keeps the sharp crop,
  and a rectangle that could not be cropped at all attaches the WHOLE screenshot
  — cleaned, so it is still readable — to be cropped by hand.
- **…and a whole screenshot SAYS it is one** (`autoDiagramNote`). It looks
  exactly like a figure nobody has got round to cropping, which on a vetting
  card reads as finished work.
- **THE SECOND CUT REFUSES FAR MORE OFTEN THAN IT CUTS.** `clean:true`, a box
  under 150/1000 on a side, a box that is ≈ the whole picture, and a box that
  would throw away more than 80% of the crop all return the crop UNCHANGED. A
  wrong second cut takes the figure instead of the wording, and that is worse
  than a slightly generous first one.
- **The whole screenshot is remembered as the block's ORIGINAL**
  (`_imgEnhanceState`), which is what makes ↩ Use original a real way back from
  a rectangle drawn in the wrong place. It is uploaded only when there IS a crop
  — when the crop failed, the whole screenshot already IS the picture.
- **A rectangle can only be measured on an IMAGE.** `wantBox` is `!source.isPdf`,
  so a PDF still comes back with an empty picture block exactly as it always
  did: there is no single page to measure a rectangle on.
- **The picture and the objectives are two more AI calls, so ✨ Build with AI
  finishes them in the BACKGROUND** (`finishAiBuild`) — the author reads the
  wording straight away and `#aiFinishBar` says what is still coming. Without
  that bar the editor looks finished, and a question saved a second too early is
  a question with no figure and no objectives.
- **BOTH halves are abandoned if the author moves on.** `editorBlocks` is
  replaced wholesale by every path that opens a question, so the array the build
  produced is the one thing that still says the editor is showing THIS question.
  Without the check, a picture cut out of the last screenshot lands on the
  question that is open now — and so do its objectives.

### 🎯 …and the objectives are filed from the editor too

`sylAutoFileLos` files a question OBJECT, which is why ⚡ Rapid add and the paper
import have had objectives since v1.33.0 and ✨ Build with AI has not: it stops
in the EDITOR. `sylAutoFileEditor` is the same call applied to the editor — the
✨ Suggest button run for the author instead of waiting to be pressed.

- **It never overwrites objectives that are already there** — the flag is
  "unfiled", not "re-file" — it obeys the same `sylAutoFileOn()` switch on the
  Rapid add pad, and it can never fail its caller.
- **`populateEditorFromAi` clears `editorLos` and `pendingVariantOf`.** Both were
  silent leaks: a question built from a screenshot kept the objectives of
  whatever was open last and was SAVED with them, and a build straight after a
  🔄 Regenerate was filed as a variant of a question it has nothing to do with.
- Run **`node tools/screenshot-diagram-tests.mjs`** after touching any of it.


## 🗂️ Custom Paper — a mock exam paper, or an ordinary worksheet (v1.68.0)

**Math update v1.74.0 — the 2026 Nan Hua format.** Exam mode follows the
supplied `P6_Maths_Prelim_2026_NanHua_Exam_Papers.pdf` section for section,
with a DIFFERENT NUMBER OF QUESTIONS in each: Paper 1 Booklet A is **18 MCQs**
(Q1–10 × 1, Q11–18 × 2 = 26), Booklet B is **12 questions** at 2 marks (Q19–30
= 24), and Paper 2 restarts at Q1 with **5 short** questions at 2 marks then
**10 longer** ones at 3–5 marks printed in brackets (50). `CPB_REF` (search
`THE REFERENCE PAPER`) is that table in code; `cpbPaper2Split` is the ONE place
Paper 2's two sections are decided; `cpbMarks` counts QUESTIONS per section as
well as marks; the reader returns `partMarks` and `cpbPartMarks` prints them as
`[1]` / `[2]` on each `Ans:` line of the bracketed section. The three covers
(`cpbPsleCover`), the section wording, the "Please do not write in the margin"
gutter with a score box per written question, the Marks Obtained tables and
the Booklet A key grid (`cpbMcqKeyHtml`) are the reference's own. See
`docs/psle-exam-format.md` for the layout, marks and validation contract. This
Maths-specific format supersedes the two-booklet details below and must not be
ported to the Science app. Run `node tools/psle-paper-tests.mjs` after touching
any of it.

`cpb*` / `CPB_*` (search `🗂️ CUSTOM PAPER`), `#page-custompaper` and the
`.cpb-*` CSS, plus the four things it SHARES rather than forks:
`aiQuestionReadPrompt`'s new `run` argument, `wsBuildDocumentHtml`'s new
`opts.paper`, `autoDiagramIntoBlock`'s `opts.clean`, and `qHeldBack` folded
into `qReleased`. **Ported from `polymathlc/cer`, which carries the same page —
ship a change to both together**; what genuinely differs here is called out
below.

Paste the questions in — a page of last year's prelim, a figure out of a
textbook, one you wrote yourself — and get back a whole sheet. Admin only.

- **IT IS NOT ⚡ RAPID ADD, and the two must not be merged.** That pad fires
  each screenshot off as its OWN job, so it structurally cannot join the three
  screenshots that are one question — and what comes out of it is bank
  questions with no sheet at the end. Here the screenshots are read as a RUN
  and the SHEET is the output.
- **`cpbReadRun` uses `aiQuestionReadPrompt`, the ONE prompt ⚡ Rapid add and
  ✨ Build with AI already share**, through a new `run` argument rather than a
  copy of the wording. A second copy is a second copy to fix, and the drift
  shows up as "the pad reads my options and that page does not". With `run`
  absent every existing caller's prompt is byte-for-byte what it was.
- **`wsBuildDocumentHtml` is the ONE renderer** and the chunks still come out
  of `wsQuestionChunkHtml`, so the sheet a class sits cannot drift from the
  sheet the app prints everywhere else. `opts.paper` adds only the FRONT MATTER
  and the NUMBERS: `groups` ({cover, lead, questions}) — each cover is its own
  page section, which is what makes the browser start a sheet for it —
  `numbers`, `noBracketIds` and `tail`. **With no `paper` option nothing below
  behaves differently by so much as a character**, and the harness pins that.
- **NOTHING IS WRITTEN UNTIL SEND, and what IS written is HELD BACK.**

### 🅰 TWO MODES — an exam paper, or an ordinary worksheet

The same pile of screenshots is two different things, and the difference is the
FORMAT and nothing else: 📄 **paper** is Booklet A, Booklet B, a cover for each
and an answer sheet; 📝 **worksheet** is one numbered list on an ordinary
worksheet — this app's own header, the Name / Class / Date strip, and every
answer written on the sheet.

- **EVERYTHING ELSE IS IDENTICAL, deliberately.** The same pad, the same
  reader, the same ✏️ editor round-trip, the same 📁 shelf — and **the same 🔒
  HOLD BACK**. `cpbCommit` has **no mode branch at all**, and the harness pins
  that: one branch there is a mode whose questions quietly reach students.
- **`cpbMode()` IS THE ONE PLACE THE MODE IS DECIDED, and it FAILS TO
  `'paper'`.** Every sheet saved before this existed carries no `mode` field
  and is a paper; a stray value is a paper too, because that is the mode with
  the covers ON — the worst it can do is print two sheets nobody wanted, where
  failing the other way silently strips the covers, the booklet split and the
  answer sheet off a mock exam somebody is about to sit.
- **`cpbLayout()` IS THE ONE PLACE THE PRINTED ORDER AND THE PRINTED NUMBERS
  ARE DECIDED**, because the number on the sheet, the number on the answer key
  and the number in the ③ list all have to be the SAME number. A paper is two
  booklets numbered as one run; **a worksheet is the single list the teacher
  arranged, numbered 1…n and never re-ordered** — hoisting its MCQs to the
  front would throw away the order that was the whole point of arranging it.
- **A WORKSHEET PASSES NO `paper` OPTION AT ALL.** That is what "not an exam
  paper" has to MEAN, and it is also what stops the mode becoming a second
  renderer: there is no rendering here that is its own.
- **`cpbOutputOpts()` is the ONE door** the printer and the preview go through.
- **SWITCHING COSTS NOTHING**, which is why it is one tap with no confirm: the
  questions, their order, every ⇄ booklet moved by hand and every field typed
  on either side all stay. The worksheet's fields sit on the SAME meta object
  as the paper's rather than in a nested one.
- **`cpbIsMcqOnly` decides the booklet**, and an ANNOTATION question is Booklet
  B however its options read — it is answered ON its diagram, so it needs the
  sheet. The safe direction, whose worst case is working space nobody uses.
- **`CPB_TARGET_QUESTIONS` is 0** — a worksheet has no standard length, so
  nothing is measured unless the teacher asks for it.

### 🔒 Held back — in the bank, and not for students yet

`qHeldBack` folded into **`qReleased`**, `HOLD_LOCK_KEY` in the `loadBank`
stub, the 🔒 chip in `qReleaseChipHtml`, and `bankHeldRows` /
`bankHeldSectionHtml` / `bankSetHold` / `bankUnholdNow` / `bankUnholdPaper` on
the ⏳ bar at the top of the Question Bank.

A release DATE answers *"not until Monday"*. It cannot answer *"not until I say
so"*, which is what a teacher building next term's mock paper wants: the
questions have to be in the bank NOW so the sheet can be printed, edited,
checked and put on a worksheet, and no child may meet one until it has been sat.

- **IT IS FOLDED INTO `qReleased` RATHER THAN BOLTED BESIDE IT**, and that is
  the whole safety story: `loadBank` already asks that ONE predicate, so the
  hold-back reached every student-facing surface without one of them being told
  about it. A gate of its own is one the next reader forgets to ask.
- **IT IS STRICT `=== true`**, unlike `qReleaseOn`'s fail-open rule: the field
  has exactly two writers and neither can produce a truthy-but-not-true value.
- **`HOLD_LOCK_KEY` is the sentinel a HELD-BACK question is stubbed with**,
  because it has no date. Without it the stub is empty and a student's
  worksheet goes back to saying the question was deleted — but the sentinel is
  never NAMED as a date: `wsLockSoonest` filters to real day keys, or the note
  reads *"the first unlocks  ()"*.
- **The 🔒 badge BEATS the date**, because it is the one that is true.
- `bankSetHold` is the ONE writer: admin-checked in the handler, and rolled
  back when the write did not land.

### 📁 The shelf lives in `mathVetting`, flagged

A saved sheet is `{ cpbPaper: true, paperId, name, mode, meta, questions }`
under `users/{uid}/mathVetting/cpbpaper__<id>`, and `loadVettingList` sorts the
three shapes apart by their flags — exactly the trick the 🗑️ Bin uses.
**`firestore.rules` is shared with the Science app**, so a new subcollection
would fall through to the default deny and cost a whole-project rules deploy
for one feature; `mathVetting` is already admin-only on BOTH read and write,
which a saved sheet needs because it carries every question's answer key.

- **THE SCREENSHOTS ARE NOT SAVED** and the page says so: they are megabytes
  apiece against a document that dies at 1 MB, and once the questions are read
  out of them the pictures inside the questions are what the sheet is made of.
  A payload over `CPB_LIB_MAX_BYTES` is refused BEFORE the write, naming the
  size.
- The per-tab **IndexedDB draft** is the crash net, keyed by tab with the uid
  in the key. **It differs from cer's in one way**: this app has no cross-tab
  channel, so another window's draft is OFFERED with the date it was left
  rather than pinged first.

### ✏️ Edit one question, and back again

`loadQuestionIntoEditor` already takes the OBJECT, so a paper question opens in
the real editor. The ONE thing that must not happen is a save reaching the
bank — the page's whole contract is that nothing does until Send — so
**`#saveQBtn` routes to `cpbEditSave` while `cpbEditActive()`**, and every route
INTO the editor clears `cpbEdit` (in `loadQuestionIntoEditor` and in
`resetEditor`) or a bank edit would be written into a paper.

- **`var cpbEdit`, not `let`** — the same trap `editorLos` documents:
  `resetEditor()` runs at module evaluation and clears it.
- **`CPB_EDITOR_FIELDS` is written out rather than derived from one
  `collectQuestion()` call's keys**, because `options` and `correctOption` are
  ABSENT from that object when the author has just removed the MCQ — carried
  back, the choices they deleted are put straight on again.
- Run **`node tools/custom-paper-tests.mjs`** after touching any of it.

## 🔑 The answer key scanner — photograph the working, and it files itself (v1.59.0)

`aks*` / `AKS_*` (search `THE ANSWER KEY SCANNER`), plus `#page-answerkeys`,
`#aksPickOverlay`, the `.aks-*` CSS and the 🔑 **Answer Keys** nav item.
**This app only** — it is a Maths feature (a worked answer is the thing a maths
teacher writes out by hand), and none of the other three portals carry it.

A teacher works a paper's answers out on paper. Getting those onto the
questions meant, per key: find the question in a bank of thousands, open it,
scroll to the answer-key panel, upload the photo, save. Nobody does that thirty
times, so the working stays in the folder and the questions go on with no
worked answer at all. Here the photographs arrive in a pile — camera, gallery,
paste or drop — and the app does the finding.

- **IT IS ADMIN-ONLY IN THREE PLACES, and that is not belt-and-braces.** The
  nav item carries `admin-only` (hidden), `navigateTo` rewrites `answerkeys` to
  `practice` for anyone else (so a bookmark or a deep link cannot walk in), and
  `aksStartJob` refuses outright (so a caller added later cannot). The answer
  key is the one thing in this app a student must never reach, and a hidden nav
  item is not a lock.
- **THE MATCHING IS DONE HERE, NOT BY THE MODEL ALONE.** The bank runs to
  thousands of questions and none of them fit in a prompt. So the model READS
  the photograph — which is what it is good at — and `aksScore` shortlists
  locally, which is repeatable, instant and free. Only when the local score is
  NOT decisive is the model shown the photograph beside the shortlist and asked
  which one it is (`aksPickPrompt`). Two stages, each doing the half it can.
- **THE WRONG QUESTION IS THE FAILURE TO DESIGN AGAINST**, because it is
  silent: the question looks finished and its answer key is somebody else's
  working. So an automatic attach needs **TWO SIGNALS AGREEING**
  (`aksAutoOk`) — either the local score was decisive on its own
  (`aksLocallySure`), or the model's high-confidence pick is the same question
  the score already put first. One confident-sounding model is exactly how a
  key lands on the wrong question.
- **`aksLocallySure` needs a strong score AND a clear gap**, and the second
  half is what it exists for: two questions off the same paper, worded almost
  alike, one of which is wrong. A high score with the runner-up right behind it
  is precisely the case that must go to the model.
- **THE FINAL ANSWER MULTIPLIES THE WORDING, IT DOES NOT ADD TO IT**
  (`AKS_ANSWER_MULT` / `AKS_ANSWER_FLOOR`). The first cut added a flat 0.35, and
  it filed a ribbon question's working against a speed question: a bank holds
  dozens of questions whose answer is 60 km/h, and Jaccard overlap on a long
  question rarely passes 0.3 — so a flat bonus big enough to matter is one big
  enough to out-rank the actual words, on the least specific signal there is. As
  a multiplier it can only ever promote a question there was already some reason
  to consider. The FLOOR is what still puts an answer-only match on the
  shortlist (it clears `AKS_MIN_SCORE`) without letting it lead one — on its own
  it is far below `AKS_SURE_SCORE`, so it can never be attached without the
  model being asked too.
- **Topic and level are a NUDGE each, never a filter.** They are the two things
  a photograph of handwriting reveals least reliably, and a mis-read level that
  EXCLUDED a question would throw away the right one silently. Everything in
  `aksScore` is a bonus on top of the wording for the same reason.
- **AN EXISTING ANSWER KEY IS NEVER OVERWRITTEN AUTOMATICALLY.** Replacing a
  picture somebody put there by hand is destroying work; the card offers it as a
  button that says so instead, and ↩ Undo puts the old URL back.
- **NOTHING IS UPLOADED UNTIL IT IS ATTACHED.** The preview and both AI calls
  run off the data URL already in hand, so a photograph that never finds its
  question leaves no orphan file in Storage that nobody can name. Uploads go to
  `mathAnswerKeys/`.
- **The question is RE-RESOLVED by id at attach time**, never held from the
  match: the bank is re-read and re-assigned wholesale elsewhere, and a question
  can be edited or deleted between the photograph landing and the button being
  pressed. A failed write puts `answerKeyImageUrl` back, so the bank in memory
  and the database cannot sit there disagreeing.
- **A page holding SEVERAL worked answers becomes several rows**, each cropped
  to its own rectangle. Without that, four questions each get a photograph of
  all four answers — including the three that are not theirs. **It crops through
  `cropBox2dFromImage` directly and is exempted BY NAME** from the one-door
  census in `tools/screenshot-diagram-tests.mjs`: this is not a question's
  figure, so it must not be refined (the second cut hunts for a figure and would
  take the working instead) and must not be re-rendered as black-and-white line
  work (that is a photocopy cleaner, and it destroys pencil).
- **`aksReadings` is the ONE place a reply becomes a list**, so a page holding
  one worked answer and a page holding four go down the same path. A reading
  with nothing on it at all is dropped — a row that can only ever say "no match"
  is a row nobody can act on.
- **The read prompt FORBIDS inventing the question** in as many words. Asked
  what a page of bare working is the answer to, a model will happily write a
  plausible question for it — and that invented question is then matched against
  the bank and files the page against the wrong one. `questionText` is for
  wording actually printed on the page; everything else goes in `working`.
- **The pick prompt offers "none of them" as a real and useful answer.** A model
  given no way out picks the least-wrong question instead of refusing, and
  `aksPickIndex` treats a choice outside the list as 0 rather than rounding it
  into a real question.
- **`aksAddFiles` is the ONE DOOR** every route hands its photographs to — the
  camera, the gallery, a paste and a drop — the same rule ⚡ Rapid add follows,
  and the picker's `value` is cleared BEFORE the files are queued for the same
  reason.
- **A hand-picked question is never auto-attached.** The admin is right there,
  and one press is the whole point of having chosen it.
- **`_qTokenSet` is the shared tokeniser**, split out of `_vetTokens`: the
  duplicate warning and this both ask "how much of this wording is that
  wording", and two tokenisers would drift into two different answers.
- Run **`node tools/answer-key-scan-tests.mjs`** after touching any of it.

### ✎ …and the question itself, from the card (v1.60.0)

`aksEditQuestion` / `aksToggleVideo` / `aksSaveVideo` / `aksQuestionActionsHtml`
/ `aksVideoBoxHtml` / `_aksCarry` / `aksCarrySet` / `qScanCarrySync` /
`qScanUseImage` (search `⑥½ the question itself, from the card`), plus
`#qScanCarry` in the question editor, the `.aks-carry` / `.aks-video` CSS and
`qEditLeave`'s `back.page` branch.

A matched card names a question and could do exactly two things with it: attach
the photograph, or nothing. But a photographed worked answer is precisely the
moment the teacher thinks of the OTHER two things that question wants — a
**video** worked answer, and a better picture than the one in hand.

- **✎ EDIT THIS QUESTION OPENS THE REAL EDITOR**, never a second one grown on
  the card. Half an editor here is a second place a question can be changed,
  and the two drift the day a field is added to `collectQuestion`.
- **THE PHOTOGRAPH TRAVELS WITH IT** (`aksCarrySet`), because doing something
  with THAT picture is the reason to open the editor from here. It is the data
  URL already in hand — **still nothing uploaded** — shown in a banner placed
  deliberately ABOVE the video link and the answer key image, which are the two
  fields it was opened for. A banner under them is one the teacher lands on and
  has to go looking for.
- **THE CARRY IS CLEARED ON EVERY ROUTE INTO THE EDITOR**, in
  `loadQuestionIntoEditor` and in `resetEditor`, and `aksEditQuestion` sets it
  straight afterwards — the same shape `qEditReturn` already has, for the same
  reason. Lose either call and the next question opened from the bank wears the
  last one's photograph, and one press files somebody else's working as its
  answer key.
- **`qScanUseImage` UPLOADS ON THE SPOT**, which is the one place this feature
  departs from *nothing is uploaded until it is attached* — and deliberately:
  the editor's own paste, drop and file routes have always uploaded straight
  away and left **Save** to commit the URL, so a second rule for this one button
  would be a box whose picture behaves differently depending on how it got
  there.
- **SAVE AND CANCEL COME BACK TO THE SCANNER** (`qEditReturn = { page:
  "answerkeys" }`, honoured by `qEditLeave`). The pile is still on screen with
  rows waiting to be acted on; landing on the bank instead reads as the scan
  having been thrown away.
- **🎬 THE VIDEO LINK NEVER NEEDS THE EDITOR AT ALL.** It is one field on one
  question, typed on the card and written straight to the bank — the trip to the
  editor and back for a pasted URL is exactly the friction this whole feature
  exists to remove. The box opens holding **what the question already has**, so
  it is an edit of the link rather than a blank that silently replaces one.
- **THE CARD IS REBUILT WHOLE ON EVERY RENDER**, and a photograph finishing in
  the background renders — so a half-typed link would be wiped mid-sentence.
  What is typed lives on the **ROW** (`videoDraft`, written on every keystroke)
  and `aksRender` puts the caret back where it was. Render the box from the
  question instead of the draft and every background render eats the URL being
  pasted.
- **A FAILED VIDEO WRITE PUTS THE QUESTION BACK**, the same rule the attach
  follows: the bank in memory must never sit there claiming a video the database
  has never heard of.
- **BOTH ARE ADMIN-ONLY IN THE HANDLERS, not merely on the buttons.** Both WRITE
  to the question bank from a page whose whole point is that a student must
  never reach it, and a button that is never drawn is not a lock — the same
  reasoning `aksStartJob` carries.
- **The filed card carries them too.** The moment a key lands is exactly when
  the video is thought of, and a done card offering only ↩ Undo and Dismiss
  sends the teacher round through the bank to find the question again.
- Run **`node tools/answer-key-scan-tests.mjs`** after touching any of it.

## ⏳ A batch with a RELEASE DATE on it (v1.63.0)

`RELEASE_TZ` / `RELEASE_DAY_RE` / `releaseDayKey` / `releaseToday` /
`releaseDayFromNow` / `qReleaseOn` / `qScheduled` / **`qReleased`** /
`qReleaseLabel` / `qReleaseWhen` / `qReleaseChipHtml` (search
`⏳ Scheduled release`, just above `QUESTION_KEY_FIELDS`), the pad's own half —
`RAPID_RELEASE_KEY` / `rapidRelease` / `setRapidRelease` / `rapidReleaseSetup` /
`rapidReleasePaint` / **`rapidApplyRelease`** — the ⏳ bar on the Question Bank
(`bankScheduledRows` / `renderBankScheduled` / `bankSetRelease` /
`bankReleaseNow` / `bankReleaseBatchNow` / `bankMoveRelease`,
`#bankScheduledContainer`), and `#rapidReleaseWrap` on the pad.
**All four portals carry this feature — ship a change to all of them together.**

⚡ Rapid add gained a **📅 Release date for this batch** picker beside its
📚 level picker. Everything queued after it lands in Vetting exactly as it
always did, is approved into the bank exactly as it always was — and **keeps
the date**: a student's app does not load it at all until that morning, so it
reaches nobody in practice, in a game, on a worksheet or through Snap & Mark.

- **THE GATE IS THE LOAD, and that is the one thing here that differs from the
  three language portals.** There, every student pool funnels through
  `qInSyllabus` / `qWithinStudentLevel` and the check goes beside them. Here
  `questionBank` **IS** the practice list — walked by INDEX from half a dozen
  places, `qIndex` and `nextVisibleIndex` included — so a per-pool check would
  be a dozen edits with no chokepoint to census, and the one that got missed
  would be the leak. `loadBank` already splits admin from student (a student is
  not sent the answer keys at all), so one line there — `if
  (!canManageQuestions() && !qReleased(q)) return;` — is leak-proof by
  construction: practice, worksheets, the games, Snap & Mark, the diagnostic
  report and every attempt path are covered without being told.
- **`releaseOn` MUST STAY IN THE STUDENT-READABLE HALF** — it is deliberately
  not in `QUESTION_KEY_FIELDS`. The student's own client is what acts on it, so
  moving it into the key doc would silently release every scheduled question.
- **THE PRICE USED TO BE A HOLE IN THE SHEET**: a student's app never loads the
  question, so a worksheet holding one printed and practised with a gap where it
  should be, and every surface called it "no longer in the bank". It now draws a
  **locked row** saying the day it opens — see 🔒 …and the sheet no longer has a
  HOLE in it below. The ⏳ chip is still on the bank card the teacher picked it
  from.
- **SO THERE IS NOTHING TO RUN, AND NOTHING TO DEPLOY.** A release is not an
  event: no cron, no Cloud Function, no second write, **no `firestore.rules`
  change** — which matters more here than anywhere, because that file is shared
  with the Science app and every deploy of it is a manual assembly job.
- **A VALUE THAT IS NOT A DAY KEY IS NOT A SCHEDULE, and it FAILS OPEN.**
  `qReleaseOn` returns `""` for anything that is not exactly `YYYY-MM-DD` — a
  `Date`, an ISO timestamp, a number, a word — so the question is loaded,
  served and unbadged, exactly as an unscheduled one. A question served a few
  days early is an embarrassment a person can SEE; one withheld from a whole
  school for ever by a value nobody can read is the silent disappearance the
  rest of the guards in this file exist to prevent. `rapidApplyRelease` is the
  only writer and it writes that shape and nothing else.
- **A DATE THAT HAS PASSED IS NOT A SCHEDULE EITHER**, which is what makes the
  field self-clearing: an old date costs nothing and needs no sweep.
- **THE DAY IS SINGAPORE'S** (`releaseDayKey`). Read off the device instead and
  a paper is out a day early on half the class's phones.
- **THE BATCH IS CAPTURED WHEN THE FILE IS QUEUED**, synchronously, in
  `rapidAddFiles` — never read inside the job — and it rides `opts.release`
  through `startRapidJob` → `_rapidQueuePdf` → `_rapidExpandPdf` → every page →
  `processRapidJob`, on the same footing as the batch level and for the same
  reason. 📄 **Choose a paper** captures it once too (`batchRelease`), because
  it shares the pad.
- **IT LIVES IN `sessionStorage`** under **`mathRapidRelease`** — a batch is one
  sitting. The four portals share one GitHub Pages origin and therefore one
  storage, so the `math` prefix is what stops one portal setting another's
  batch. The picker's floor is **tomorrow**: a question released today is a
  question with no schedule.
- **IT SURVIVES AN EDIT FOR FREE.** `collectQuestion` rebuilds the question from
  the editor and `saveQuestionDoc` writes what it is given, so a field the
  editor does not own is carried on the object it started from. Adding an editor
  control for it later means checking that path in the same commit.
- **A SCHEDULE NOBODY CAN FIND IS A SCHEDULE NOBODY CAN UNDO.** The ⏳ chip is
  on the vetting card and both bank views, and the ⏳ bar at the top of the
  Question Bank lists every held-back question **grouped by date**, across the
  bank AND the vetting list — a batch is very often still in vetting when the
  teacher comes looking. 🚀 Release all now and *Move to* act on a whole date.
  `bankSetRelease` is the ONE writer there: **admin-checked in the handler** (it
  writes to the bank, and a bar that is never drawn for a student is not a lock)
  and **rolled back when the write did not land**.
- Run **`node tools/scheduled-release-tests.mjs`** after touching any of it.

### 🔒 …and the sheet no longer has a HOLE in it (v1.64.0)

`lockedQuestions` (declared beside `questionBank`) / `qLockedOn` /
`wsLockedIds` / `wsLockSoonest` / `wsLockNote` (search `THE LOCKED ROW`), the
stub written in `loadBank`, the split counts on the My Worksheets card and the
overview page, the toasts in `openSavedWorksheet` / `practiseWorksheet`, the
🔒 row in the ✎ Questions editor and `.wse-row.locked`.

The load gate above is the strongest of the four portals — a student's browser
never loads the question at all — and that is exactly why the sheet came out
**with a hole in it**: `wsQuestionById` returned nothing, so the card, the
overview page, the print, the practice queue and the ✎ editor all said *"no
longer in the bank"*. That sentence is untrue, and it is the one that sends
somebody off to rebuild a sheet which is perfectly fine and simply early.

- **THE LOAD KEEPS THE ID AND THE DATE AND NOTHING ELSE.** Not the wording, not
  the options, not a marking guide — there is no question in the stub to leak,
  only enough to draw a row saying when it opens. Putting the question itself in
  there would undo the one gate this app has, on the very path that exists to
  enforce it, so the harness pins the SHAPE of the stub as well as the gate.
- **`lockedQuestions` is emptied at the top of every `loadBank`**, beside
  `questionBank`. A stale lock carried over from the last account is a row
  nobody can explain.
- **A LOCK IS NOT A DELETION, and every count now splits the two**: the card
  and the overview subtract the locked ids before reporting "no longer in the
  bank", the print and practice toasts say which of the two they mean, and the
  ✎ editor's row is indigo (come back on the day) rather than red (something is
  broken).
- **`const shutOn = q ? "" : qLockedOn(id)`** — the locked branch is only ever
  taken when the question is NOT loaded. An author has the question itself and
  must never see that row.
- **`qLockedOn` FAILS OPEN like everything else here**: a value that is not a
  `YYYY-MM-DD` day key is not a lock, so a row nobody can read never becomes a
  permanent one.
- Run **`node tools/scheduled-release-tests.mjs`** after touching any of it.

## 🎯 A blank box the PUPIL writes their objectives in (v1.69.0)

`OBJBOX_*` / `objBoxLines` / `objBoxLabel` / `objBoxHeightMm` / **`objBoxHtml`**
/ **`objBoxAutoHtml`** / `objBoxBlockHtml` / `objBoxSyncPreview` (search
`🎯 LEARNING OBJECTIVES BOX`), the `objectivesBox` block type, the `.obx-*` CSS
in both the app's stylesheet and `wsPrintCss`, and the 🎯
**Learning-objectives box** switch on the worksheet builder and 📄 My
Worksheets.

An element block: a blank rounded rectangle, **two ruled lines by default and
any number from one upwards**, that an author drops into a question — or that
the printing options put at the foot of EVERY question at once. It is where a
pupil writes, in their own words, what they were learning.

- **IT IS NOT THE 📐 SYLLABUS MAP, and confusing the two is the whole reason it
  is not called `lo*`.** That system (`SYL_LOS`, `q.los`, `sylSuggestLos`,
  `sylAutoFileLos`) is the ADMIN's filing — which MOE learning objective a
  question is tagged under, chosen by a teacher, never a box on a sheet. This is
  the opposite end: an empty rectangle with nothing stored in it and nothing to
  mark. Sharing a prefix between them is how a filing helper ends up called from
  a print path, so this one is `objBox*` / `OBJBOX_*` throughout.
- **NOTHING ABOUT IT REACHES THE ANSWER KEY.** `wsAnswerKeyHtml` reads
  `q.expected` exactly as it always has and this block is simply not part of it
  — there is no right answer to "what did you learn", and a key row against a
  reflection box is one a teacher cannot mark.
- **`objBoxLines` is the ONE place a stored number becomes ruled lines, and it
  FAILS TO THE DEFAULT.** Junk, an absent field, zero or a negative all give two
  lines — a box with no lines in it is a box a pupil cannot write in, and it
  renders perfectly. `OBJBOX_LINES_MAX` (20) caps it: a taller box is a page.
- **`objBoxLabel` must NOT fall back on an EMPTY label.** `|| OBJBOX_LABEL`
  would put the heading back on a box the author had just cleared — and "blank"
  is what was asked for. Only an ABSENT field takes the default.
- **`objBoxHtml` IS THE ONE RENDERER**, and `renderQuestionBlockHtml` — the one
  place a block becomes markup in this app — calls it. So practice, every
  preview, the block card and the printed sheet all draw the same box, and a
  surface added later gets it without being told. The class names are the same
  on both, with the app's stylesheet carrying the screen sizes and `wsPrintCss`
  the paper ones: a preview whose box is a different shape from the printed box
  is not a preview.
- **`collectQuestion` NEEDS ITS OWN BRANCH.** It maps anything that is not an
  image to a TEXT block and then filters out the ones with no content — so
  without it the box is saved perfectly and gone on the next load, with nothing
  anywhere to say so. And the filter has to keep it: a box is BLANK by design,
  so it is kept for being there at all rather than for its content.

### 🎯 …and one box in EVERY question, from the printing options

- **`objBoxAutoHtml(q, on)` is the ONE injector**, appended at the FOOT of the
  question inside `wsQuestionChunkHtml` — after the working area, where a pupil
  reflects once they have done it.
- **It is `on` AND the question has no box already.** The switch promises ONE
  box per question; a question the author already gave a box would otherwise
  print two, the second at a size they never chose.
- **NOTHING IS WRITTEN TO ANY QUESTION.** It is a rendering option, so ticking
  it changes no document anywhere.
- **THE SHEET IS MEASURED IN MILLIMETRES, so the automatic box has to be
  RESERVED BY NAME.** It is not in `q.blocks`, so `wsBodyEstimateMm` adds
  `objBoxHeightMm` for it explicitly — and skips that when the question already
  carries one, or it is reserved for twice. Reserve nothing and the question
  spills its "Answer: ____" row onto the next page, which is the exact fault
  that whole sizing block exists to prevent. An AUTHORED box is measured from
  its own line count rather than the flat 12mm every unknown block gets.
- **`wsEffectiveImgMm` and `wsWorkingSpaceMm` take the flag too.** Both subtract
  `wsBodyEstimateMm`, so a flag that stopped at the estimate would leave the
  working area sized as though the box were not there — and the order things
  give way in (working space first, then the diagram, never the wording or the
  answer rows) would be computed against the wrong total.
- **A question carrying a box is not Booklet A** (`cpbIsMcqOnly`): Booklet A is
  answered on a separate answer sheet, where a reflection box is one nobody can
  fill in.
- **`polymathlc/cer` carries the same block** — same block type, same helper
  names, same two switches. Ship a change to both together.
- Run **`node tools/objectives-box-tests.mjs`** after touching any of it.

## 📊 A TABLE in a question — read off a picture by AI (v1.75.0)

`TBL_*` / `tblRows` / `tblHeader` / `tblCaption` / `tblHeightMm` / `tblText` /
`tblHasContent` / **`tblHtml`** / `tblFromText` / `tblReadPrompt` / `tblFromAi`
/ `tblBlockHtml` / `tblWire` / `tblRepaint` / `tblHandlePaste` / `tblPasteText`
/ **`tblReadImage`** (search `📊 TABLE BLOCK`), the `table` block type, the
`.qtb-*` CSS in both the app's stylesheet and `wsPrintCss`, the `.tbl-*`
editor CSS, `blockPlainText` / `blocksPlainText` beside `questionText`, and
`tableText` in `functions/index.js`. **This app only** so far.

A real table in a question — a timetable, a price list, a tally chart, a
table with blanks the pupil fills in — as `{ type: "table", header, rows:
[[cell, …], …], caption }`. Before this a table was prose with spaces standing
in for columns, re-flowed into nonsense on print, or a picture nobody could
edit, search, mark against or cross-check.

- **`tblRows` is the ONE place a stored grid becomes a rectangle**, and it
  FAILS TO A BLANK GRID: every row padded to the widest, every cell a
  string, junk or an absent field a 3 × 3 of empty cells rather than nothing
  — a table with no cells renders as nothing and looks like a bug. The caps
  (`TBL_ROWS_MAX` 40, `TBL_COLS_MAX` 12, `TBL_CELL_MAX` 200 characters) stop a
  runaway reply becoming a thousand-cell document.
- **`tblHtml` IS THE ONE RENDERER**, called from `renderQuestionBlockHtml`,
  so practice, every preview, the editor card's live preview and the printed
  sheet draw the same table; the class names are the same on screen and on
  paper and `wsPrintCss` carries the paper sizes. Cells go through
  `renderMathInline`, so `2/5` prints as a fraction and everything is escaped.
- **THE PASTE WINDOW takes a picture OR words.** A picture pasted, dropped or
  chosen goes to `tblReadImage`: one `askGeminiVision` call with
  `tblReadPrompt` (a rectangle of strings, the wording around the table left
  OUT — that is the question, and it is in the text block above), read
  through `parseAIJson`, believed only when `tblFromAi` finds a rectangle
  with something in it. Text pasted into the same window (Excel, Sheets, a
  PDF) is split by `tblFromText` — tabs, then pipes, then commas, then runs
  of spaces — with **no AI call**. A paste that is neither is left for
  whatever else wanted it.
- **THE CELLS STAY EDITABLE, and the status line says to check them.** The
  model is very good and not perfect, and a wrong number in a table is a
  question that marks every child wrong. A caption the author already typed
  is never overwritten by the reader's.
- **CELLS WRITE STRAIGHT INTO THE BLOCK; only a structural change repaints.**
  `renderEditorBlocks()` replaces the whole list and would take the caret out
  of the cell being typed in, so a cell edit updates the block and the live
  preview (`tblSyncPreview`) and nothing else; a row or column added or
  removed, or the heading toggled, repaints THIS card alone (`tblRepaint`).
  `tblWire` is called with the list on every render and with the card body on
  every repaint.
- **`collectQuestion` NEEDS ITS OWN BRANCH**, exactly like the objectives
  box: without it the table is written out as an empty text block, dropped by
  the filter, and gone on the next load. The filter keeps a table that has any
  words at all (`tblHasContent`) — headings over blank cells are a fill-in
  table, and the headings are the question — and drops a grid nobody typed
  into, the way an empty text block is dropped.
- **`wsBodyEstimateMm` reserves EVERY ROW** (`tblHeightMm`). Left to the flat
  12mm every unknown block gets, a ten-row table spills the answer row onto
  the next page. A printed table is `break-inside: avoid`.
- **A TABLE IS PART OF THE QUESTION'S WORDS.** `questionText` now goes through
  `blocksPlainText`, which reads a text block's content and a table's cells
  (`tblText`, one line per row, cells piped) — so the bank search, the
  duplicate matcher, ✅ Check with AI, 🔄 Regenerate, the annotation reader,
  🔍 the answer-key cross-check and the syllabus filer all see the table.
  **`functions/index.js` carries `tableText` for the same reason** and the
  marker reads it: a question whose data is in the table was otherwise marked
  on half the question. **That half needs a functions deploy** — the workflow
  does it on merge to main.
- `wsQuestionTextLines` deliberately still reads TEXT blocks only: it exists
  to find the (a) (b) part markers, and a cell beginning "(a)" is not a part.
- Run **`node tools/table-block-tests.mjs`** after touching any of it.

## 🖼 Maths draws with the SAME picture engine as Science (v1.115.0)

`AI_IMAGE_SHARED_DOC` / `AI_IMAGE_SHARED_FIELD` / `aiImageFromSharedDoc` / `aiImageSharedLoad` /
`aiImageSharedSave` / `_aiImageEngineLiftOnce` (search `THE PICTURE ENGINE IS THE CENTRE'S`).

Reported as "why is maths using Gemini for image generation; it should use the same models as /cer".
`_aiSharedImageEngine` was always null here, so the only thing choosing who drew a Maths picture was
`sq_ai_image_engine` in the browser — a slot the four portals share on one origin, and one an old build
or an old Gemini pick could have left on "gemini". The Science portal ignores that slot whenever it can
read the centre-wide `aiImageEngine` on `config/admin` (unset = ChatGPT Images), so the same laptop drew
Science pictures with ChatGPT Images 2.6 and Maths pictures with Gemini.
- **Maths reads the same field on the same document**, on sign-in (`syncAiEngineConfig`), and the AI
  Engine dialog writes it there with a **MERGE** — `config/admin` is the Science portal's bank pointer
  too, so a plain set would take `uid` off it. Unset or unreadable = ChatGPT Images.
- A read that fails leaves the shared value null and the device setting stands; the dialog's route
  report says the shared setting could not be read.
- A device `gemini` is lifted to ChatGPT Images ONCE (`mathAiImageEngineGen`), so a deliberate Gemini
  pick made afterwards sticks.
- It is cleared on every account change. Run `node tools/image-engine-tests.mjs`.

## 🖼 ChatGPT Images 2.6 — every picture moves up a generation (v1.112.0)

OpenAI released Images 2.6 on 4–5 November 2026 with two API models,
**`gpt-image-2.6-flare`** (fast iteration; OpenAI quotes ~6 s at low quality)
and **`gpt-image-2.6-sunburst`** (detailed work, the most precise edits). Both
have the 2.5 token rates (text in US$5, image in US$8, image out US$30 per 1M)
but spend more output tokens per picture at low/medium quality, so read
`usage`, not a per-picture guess. They serve `/images/generations` and
`/images/edits` only; the Responses API image tool is still 2.5 (this app does
not use it). New optional knobs exist (`complexity`, `markup` edits, gif/svg
output) and are not sent.

- `OPENAI_IMAGE_DEFAULT_MODEL` is `gpt-image-2.6-flare`; the dropdown leads
  with the two 2.6 models and no longer offers 2.5. `OPENAI_IMAGE_26_RE` is the
  family regex; `OPENAI_IMAGE_25_RE` is kept only to recognise a stored 2.5
  pick, which the lift (`OPENAI_IMAGE_GEN` = `images26`) moves ONCE to its twin
  via `openAiImageTwin26` (Flare → 2.6 Flare, Sunburst → 2.6 Sunburst).
- **The server moves 2.5 requests up too**: `openAiImageModelFor` returns a
  2.6 id as-is, a 2.5 id as its 2.6 twin (`OPENAI_IMAGE_PREVIOUS_RE`), and
  anything else as 2.6 Flare. So a cached CER / Anskey / Maths page that still
  asks for 2.5 draws on 2.6 the moment `deploy-functions.yml` ships this.
- `polymathlc/cer` and `polymathlc/anskey` were moved in the same change.

## 🖼 The image engine — ChatGPT Images 2.5 for EVERY picture (v1.71.0)

`OPENAI_IMAGE_DEFAULT_MODEL` / `OPENAI_IMAGE_MODELS` / `OPENAI_IMAGE_25_RE` /
`OPENAI_IMAGE_SUPERSEDED` / `OPENAI_IMAGE_GEN` / `getOpenAiImageModel` /
`openAiImageModelOptionsHtml` / `AI_IMAGE_ENGINES` / `aiImageEngineSetting` /
`imageEngineOrder` / `imageOpenAiPossible` / `imageEngineReady` /
`imageEngineLabel` / `openAiGenerateImageDataUrl` / `openAiImageServer` /
**`generateImageDataUrl`** / `imageRouteReport` (search `THE IMAGE ENGINE`),
the **`openAiImage`** callable in `functions/index.js`, and the **Pictures**
radios and image-model dropdown in the 🧠 AI Engine dialog. **`polymathlc/cer`
and `polymathlc/anskey` carry the same block — ship a change to all three
together.**

Every picture this app draws — Nova Protocol card art, avatars, pack frames,
artifacts, heroes, set banners, Codex plates, the figure cut out of a
screenshot and cleaned to line work, the redrawn exam figure, ✨ Enhance, the
✏️ Touch up editor's AI fill and ✨ Regenerate — is drawn by **ChatGPT Images
2.5** now. OpenAI shipped it on 8 September 2026 with two API models:
`gpt-image-2.5-flare` (its own default — higher quality than gpt-image-2 at
half the latency) and `gpt-image-2.5-sunburst` (premium edits, slower). Both
take `quality` low / medium / high / **xhigh** / **max**, `background:
transparent` outright, arbitrary WIDTHxHEIGHT sizes (both sides divisible by
16, aspect 1:3 to 3:1) and up to 16 reference pictures on an edit with
`input_fidelity`. Both cost the same.

- **BEFORE THIS, WHICH MODEL DREW WAS TWO ACCIDENTS.** The ChatGPT image model
  fired only when this browser held an OpenAI key AND the *text* engine was
  set to ChatGPT; every other picture was Gemini's, and `askGeminiImageEdit`
  never asked ChatGPT at all — so ✨ Enhance and the screenshot clean-up were
  Gemini's whatever the dialog said. **The image engine is its own setting
  now** (`AI_ENGINE_STORE.imageEngine`, device-local like the rest of this
  app's dialog), defaulting to ChatGPT Images.
- **`generateImageDataUrl(prompt, opts)` IS THE ONE DOOR.** `_tcgGenOnce`,
  `askGeminiImageEdit` (now an adapter that keeps its `{ mimeType, data }`
  shape) and `generateEnhancedImageDataUrl` all go through it.
  `generateImageDataUrlGemini` is the RAW Gemini route and is reached only from
  inside the door; `tools/image-engine-tests.mjs` carries a census that fails
  on the next caller that reaches it — or `geminiImageModels`, or
  `openAiGenerateImageDataUrl` — directly.
- **THE SERVER ROUTE IS WHAT MAKES THE CHOICE REAL.** `openAiImage` in
  `functions/` holds the same `OPENAI_API_KEY` secret `askOpenAi` does, so a
  device nobody has typed a key into draws with ChatGPT Images too. It is
  deployed by `deploy-functions.yml` when a change under `functions/` lands on
  main. Until then it answers `failed-precondition`, the route is marked down
  for `AI_DOWN_MS` and the door falls to a browser key, then to Gemini — the
  fallback, never the plan, and never dropped.
- **THE SERVER PINS THE MODEL TO THE 2.5 FAMILY** (`OPENAI_IMAGE_MODEL_RE`): a
  client's 2.5 pick is honoured, anything else is Flare, because a client that
  could name a model could name an expensive one. It validates size, quality,
  background, output format and fidelity into an `invalid-argument` the page
  can print, forces png under a transparent background, sends several
  references as `image[]`, and counts on **its own throttle fields**
  (`openAiImgDay` …) so a card-art batch never closes the text engine.
- **A REFUSAL ABOUT ONE PICTURE DOES NOT CLOSE THE ROUTE** (`_imgRouteFault`):
  an `invalid-argument` falls through and marks nothing down; a 401, a billing
  400 or a `failed-precondition` marks the route down.
- **NO EDIT SENDS `input_fidelity` TO THE 2.5 FAMILY** (v1.72.1 — see 🩹
  below): those models refuse the parameter, so `_imgFidelityFor` sends it to
  gpt-image-1 alone, and an edit keeps the reference's own shape by sending
  NO size (`_imgSizeField`); a picture drawn from nothing is square.
- **A DEFAULT NOBODY CHOSE IS NOT A CHOICE.** `OPENAI_IMAGE_SUPERSEDED` is
  lifted to Flare **once** per device (`OPENAI_IMAGE_GEN`), the chat model's
  own rule; a deliberate legacy re-pick afterwards sticks; an id the dropdown
  no longer offers is the default, never a 404 on every picture; `xhigh` /
  `max` are clamped to `high` on a legacy model.
- **`imageAiReady()` counts ChatGPT Images as an image model**, guarded because
  it is read before the block has run.
- Run **`node tools/image-engine-tests.mjs`** after touching any of it.

### 🟩 The green box — which model drew the picture (v1.72.0)

`imageLastCall` (now carrying `model` / `engine`) / `_imgRouteModel` /
`imageEngineDescribe` / `IMG_BADGE_MS` / **`imageAnnounce`**, and the
`#imgEngineBadge` element it creates (this app's `#toast` is a single
bottom-centre strip, so the box is its own element). **`polymathlc/cer` and
`polymathlc/anskey` carry the same block — ship a change to all three.**

A picture comes out whichever model drew it, and the three routes above make
that a real question: a redrawn figure could have come from Flare on the
server, Flare on a browser key, or Gemini after both refused, and nothing on
any screen said which. So every generated picture — anywhere in the app —
raises a **green box, bottom right**: *🖼 Picture generated by ChatGPT Images ·
gpt-image-2.5-flare · server key*, or *Gemini · gemini-2.5-flash-image*, with
*(after another route refused)* when the first route did not answer.

- **IT IS RAISED FROM THE ONE DOOR** (`generateImageDataUrl`), so every
  picture surface — and one added next month — announces itself without being
  told.
- **EVERY ROUTE RECORDS THE MODEL THAT ANSWERED, and the door CLEARS it before
  each attempt.** The server route takes `d.model` from the callable's reply
  (the server may have pinned the client's pick to Flare); the key route records
  the id it asked for; the Gemini route reads `AI_IMAGE_MODELS[i]` by index,
  because `geminiImageModels` is built 1:1 from that list and a model object's
  own `.model` is not reliably readable. Without the clear, a route that
  REFUSED would leave its id on the box for the route that answered.
- **ONLY A SUCCESS ANNOUNCES.** A failure leaves `imageLastCall` empty and
  raises nothing — a green box over a picture that never arrived is the one
  thing this must never do.
- **A FIXED GREEN, NEVER `--primary`.** Nova Protocol re-skins the tokens, and a box that changed colour with the page would stop reading as the
  one signal it is.
- **HELD FOR `IMG_BADGE_MS` (6.5 s), and a repeat stacks a ×N.** A model id is
  read, not glanced at; and a card-art batch of forty from one model is ONE
  box with a count rather than forty boxes.
- The AI Engine dialog's `imageRouteReport` prints the same describer's line,
  so the last picture's model can be checked after the box has gone.

### 🩹 The 2.5 family REFUSES `input_fidelity` — every edit was Gemini's (v1.72.1)

`OPENAI_IMAGE_FIDELITY_RE` / `_imgFidelityFor` / `_imgSizeField`, the widened
`_isUnsupportedImageParam`, `_imgRefusalText` / `_imgRefusal` / `refusedBy` on
`imageLastCall`, and the `openAiImage` callable's dropped `input_fidelity` in `functions/index.js` — **which needs the functions deploy the merge triggers**.

The green box shipped and immediately said *Gemini · (after another route
refused)* on a redrawn explanation diagram — with the server function deployed
and a real key on it. Both ChatGPT routes were refusing the SAME request, which
means the request, not the routes: **`input_fidelity` is a gpt-image-1 knob.**
The gpt-image-2 family reads every reference at high fidelity by itself and
answers the field with a 400 — *"does not support the 'input_fidelity'
parameter"* — and v1.71.0 sent it on every edit, which is every avatar, every
redrawn figure, every redrawn figure and every ✨ Enhance.

- **THREE THINGS HID IT, and each was reasonable on its own.** The retry net
  matched "not supported" and the API says "does not support" — one word, no
  retry. A 400 is deliberately NOT a route fault (`_imgRouteFault`), so nothing
  was marked down and the chooser had nothing to report. And the fallback
  WORKED: Gemini drew the picture, so the only symptom was the badge.
- **`_imgFidelityFor(model)` is the ONE rule**: `'high'` for `gpt-image-1` /
  `gpt-image-1-mini` and their snapshots, `''` for everything newer — 1.5, 2
  and both 2.5 models. The server sends it to nobody (it pins the model to
  2.5) and IGNORES a client still passing `inputFidelity`, because the clients
  shipped before this fix do.
- **`size: auto` is never sent as a word either** (`_imgSizeField`). Leaving
  the field out asks the API for its own default, which IS auto, and a model
  that does not list the word among its sizes cannot refuse it.
- **The retry net is wide now** — unknown / unrecognised / unsupported / not
  support / invalid value / additional propert / not allowed|permitted — so
  the next parameter a model stops taking earns one bare retry rather than
  falling through.
- **THE BADGE SAYS WHO REFUSED AND WHY.** *(after ChatGPT Images (server key)
  refused: The model 'gpt-image-2.5-flare' does not support the
  'input_fidelity' parameter.)* — transport prefixes stripped, clipped to
  `IMG_REFUSAL_CHARS`. A box that only said "another route refused" was the
  right signal and not enough of one. `_imgRefusal[route]` keeps every route's
  last refusal whether or not it closed the route, and `imageRouteReport`
  prints it, so the AI Engine dialog answers the same question after the box
  has gone.

## 🔍± Picture size, from a preview — resized where it is READ (v1.78.0)

`PVS_IDLE_MS` / `PVS_CSS` / `pvsAllowed` / `pvsFind` / `pvsBarHtml` / `pvsDocs` /
`pvsWraps` / `pvsPaint` / **`pvsStep`** / `pvsPreviewStep` / **`pvsFlush`** /
`pvsPreviewRun` / `pvsPreviewScriptHtml` (search `PICTURE SIZE, FROM A PREVIEW`),
the `q` argument on `renderQuestionBlockHtml` / `renderQuestionBlocksHtml`, the
`pvsPreviewScriptHtml()` in `wsBuildDocumentHtml`, `qbHoverKeep` / `qbHoverLeave`
on the bank hover, and the `pvsFlush()` in `qbHoverHide` / `closeOverlay` /
`vetPrintPeekHide`. **The three portals carry the same feature over their own
`imgSizeStyle` — ship a change to all four together.**

Resizing a picture is the commonest edit a question ever gets, and it lived behind ✏️ Edit:
open the editor, find the block, press + four times, Save, find the way back. Every surface that
PREVIEWS a question — resting on a bank tile, the 👁 exported hover in Vetting, the ✎ Questions drawer, the ▾ expand under a worksheet pick, the ⇄ duplicate comparison and the 👁️ Preview window of a saved worksheet — now carries a **− / + pill on every picture**, and the size is
**saved to the question bank when the preview closes**.

- **`block.scale` IS THE FIELD** — the same one the editor's own +/− writes and the renderer reads —
  so a size chosen on a preview prints, practises and previews exactly as one chosen in the
  editor. There is no second number, and `normalizeImageScale` / `IMAGE_SCALE_STEP` are the ONE step and clamp — the editor's own
  `setImageScale` reads them, so + means the same thing on a preview as
  on the block card.
- **THE WRITE HAPPENS WHEN THE PREVIEW CLOSES, not on every press.** A teacher presses + four
  times to find the size, and four writes of the same document for one decision is noise on the
  wire. `_pvsDirty` holds the questions touched; every preview's close calls `pvsFlush`. A
  surface with no close of its own is flushed `PVS_IDLE_MS` after the last press, and `pagehide`
  flushes whatever is left, so a tab closed with a hover still open does not lose the edit.
- **THE QUESTION IS RE-RESOLVED BY ID at press time and at write time** (`pvsFind`, bank first
  then the vetting list). The bank is re-read and re-assigned wholesale elsewhere, and a hover
  outlives that. A vetting question is written through `saveVettingDoc`, a bank question through `saveQuestionDoc` — the doors every committed question
  already goes through, which is what keeps the public/private split on the way out. A write that did not land keeps
  the question DIRTY for the next flush and says so; a question deleted between the press and
  the flush is skipped, never resurrected.
- **ONLY AN AUTHOR GETS THE PILL, AND THE HANDLER ASKS AGAIN** (`canManageQuestions()`). A student's device
  renders the very same preview, and a hidden button is not a lock. A draft with no id (the
  left-hand side of the duplicate comparison) gets no pill either: a pill that cannot name what
  it changes is a button that does nothing.
- **EVERY COPY OF THE PICTURE ON THE PAGE IS REPAINTED TOGETHER** (`pvsPaint`, through the
  `data-pvs-q` / `data-pvs-b` attributes on the wrapper), iframes included, so the hover, the
  card underneath it and the A4 sheet cannot show three different sizes. Only the WIDTH
  properties are touched, so a preview's own border-radius or print class is left alone. **The
  question open in the EDITOR follows too** — its own block card is updated when it is this very
  question — or pressing Save there a minute later puts the old size straight back. It must be
  THIS question: duplicated questions share block ids, so a match on the block id alone would
  resize a different question's picture.
- **A PREVIEW WRITTEN INTO ANOTHER DOCUMENT cannot call this module's functions** — the vetting
  peek is a `srcdoc` iframe and the saved worksheet's 👁️ Preview is its own window — so
  `pvsPreviewRun` is SERIALISED into the document (`toString()`, the way `cpbPreviewEditRun` is)
  and talks back through `window.opener` / `window.parent`'s `pvsPreviewStep`. It may touch only
  the DOM and the window it was handed — a helper reached for from inside it is a
  `ReferenceError` in a window that has none. Its pills are `ws-noprint` and sit OVER the
  picture's corner (`pvs-over`), so the printed sheet never carries them and the sheet the
  planner measured in millimetres is not changed under it. A document built with `autoPrint`,
  or the Custom Paper preview (which already carries its own ± through `cpbPreviewEditRun` and
  writes to the PAPER, not the bank), is handed nothing.
- **THE HOVER CARD TAKES THE POINTER NOW.** It was `pointer-events: none` — the tile underneath
  was what you clicked — and a pill nobody can press is a pill that is not there. So leaving the
  TILE is no longer leaving the preview: `qbHoverLeave` waits a beat, reaching the card
  (`qbHoverKeep`) cancels it, and coming back onto the tile from its own card keeps what is open
  rather than opening a second card beside the first. The card still opens BESIDE the cursor,
  never under it, so the tile is still what you click.
- **Every press stops its own propagation.** The pill sits on a chip that attaches, a tile that
  picks and a card that selects; a + that also fired the click under it is a + that files a
  question somewhere.
- Run **`node tools/preview-picture-size-tests.mjs`** after touching any of it.

## 🟢 Why practice has nothing to serve — the empty screen names its real reason (v1.90.0)

`practiceEmptyInfo` / `_practiceEmptyDetail` / `practiceEmptyCopy` /
`_practiceStudentCatalog` / `_practiceMistakeQuestions` / `practiseMyMistakes` /
`learningLabelIsSkill` (search `WHY PRACTICE HAS NOTHING TO SERVE`), and the
`.sidebar-level` select override near the top of the stylesheet.

A P6 pupil with 252 attempts was told *"No suitable questions are ready here —
return after your teacher has checked and levelled the questions"*. Nothing was
wrong with the bank: they had simply been served every question at their level.
`_practicePlan` mapped EVERY non-level empty reason to `fit`, and
`_renderQuestionReady` forced `fit` again, so a used-up bank read as a teacher's
fault.

- **The reason is COUNTED, never guessed.** Precedence syncing > level > video >
  resting > seen > fit > round; `seen` gets its own heading and *Check for new
  questions*, and only unlevelled / in-review questions ever mention the teacher.
- **A NARROWED plan never reclassifies** (`excludeIds` / `excludeFamilyIds`,
  arrays or Sets — Sets are normalised before the planner, which uses `.map`).
  Both exhaustion paths run a plain `_practicePlan(questionBank)` first.
- **🔁 Revise my mistakes** is offered on a used-up round, through the manual
  feed filter directly — **never `_studentManualQuestions`, which TOASTS**, and
  this runs on every paint.
- **"No attempt made" is not a skill.** `learningLabelIsSkill` filters it where
  profiles are READ and where they are WRITTEN, or the AI profile's "Current
  focus" tells a pupil to work on nothing.
- **The sidebar "My level" select was navy on navy**: arcade-ui.css's input rule
  outweighs a class selector, so the override uses `#studentLevelSelect`. Never
  edit arcade-ui.css for a per-app fix.
- Run **`node --test tools/practice-empty-state-tests.mjs`** after touching any of it.

## 👩‍💻 Employee accounts — and ⏱️ the work-session clock they run (v1.92.0)

`EMPLOYEE_EMAILS` / `EMPLOYEE_PAGES` / `EMPLOYEE_HOME` / `isEmployeeEmail` (beside
`ADMIN_EMAILS`), `_isEmployee` / `_canAuthor` / `_navAllowed` / `_bankOwnerUid` /
`_bankOwnerOrThrow` (beside `canManageQuestions`), `employeeEnsureClaim` /
`employeeApplySidebar` and the whole `wk*` / `WK_*` block (search `WORK SESSIONS —
the clock an author starts`), the `body.role-employee` and `.wk-*` CSS, `#wkSlot`
in the top bar, `#page-worksession`, and `grantEmployeeRole` in `functions/index.js`.
**Ported from the Science app (`polymathlc/cer`), with the SAME names** — keep the
two in step; what differs here is called out below.

Until v1.92.0 this app had two roles, and `_isEmployee()` was a stub answering
`false`. So the person hired to write questions (`pkeertana21@gmail.com`) signed in
to the **student** app — Practice, the games, "Set by your teacher" on every sheet —
with no way to add a question and no clock, which is exactly what she reported.

- **The role is decided at sign-in from `EMPLOYEE_EMAILS`**, never from a document a
  browser can write. Admin wins when an address is on both lists; a QR guest is never
  an employee. `functions/index.js` carries its own `EMPLOYEE_EMAILS` and the two
  lists must agree (the harness compares them) — **a change there needs the
  functions deploy the merge triggers**.
- **`grantEmployeeRole` sets `employee: true` and NOTHING ELSE**: never `admin`,
  never `config/mathAdmin`, and it carries the claims it did not set (the project is
  shared with the Science app, and `setCustomUserClaims` replaces the whole set).
  The page works without it — `employeeEnsureClaim` never stops a sign-in, exactly as
  `clientAdminFallback` never stops an admin's.
- **The menu is DEFAULT-DENY, in three places.** `employeeApplySidebar` hides every
  `.nav-item` and hands `.emp-ok` only to `EMPLOYEE_PAGES`; the CSS rule
  `body.role-employee .sidebar-nav .nav-item:not(.emp-ok)` is `!important`, which is
  what survives a game door switching ITSELF back on seconds later
  (`rpgApplyVisibility`, `tcgApplyNavVisibility`); and **`navigateTo` rewrites any
  page off `EMPLOYEE_PAGES` to `EMPLOYEE_HOME`** — that line, not the hidden item, is
  the lock. The game openers and ✍️ Practise refuse an employee too (practising marks,
  and a marked attempt earns XP and a leaderboard row on the server). On the way back
  to an ordinary role only the items this function hid are restored, never an
  `.admin-only` / `.rpg-el` one — those were just set by their own sweep.
- **An employee has NO BANK OF THEIR OWN.** `_bankOwnerUid()` is the teacher's uid
  (`adminUid`, read off `config/mathAdmin` before anything loads) and every writer —
  `saveQuestionDoc`, `deleteQuestionDoc`, `saveVettingDoc`, `deleteVettingDoc`,
  `binMove`, `sylSaveLos`, the Custom Paper shelf — goes through it. With no teacher
  found it is **null and every save refuses**, rather than file a question under the
  employee's own uid where no pupil would ever meet it. The harness fails on any
  `"users", currentUser.uid, "mathQuestions" | "mathQuestionKeys" | "mathVetting"`.
- **`canManageQuestions()` now means "may AUTHOR"** (`_canAuthor()`: admin or
  employee). What stays the TEACHER's asks `_isAdmin()`: student activity, the flag
  inbox, the AI engine and both guides, new-question emails, the Dependency Board's
  writes, the bin sweep, 📥 Import to bank, the RPG preview tools, the bank migration
  re-saves in `loadBank`, and the online PDF worker (it answers an admin claim only, so
  an employee's PDFs are read in the tab). Widening `_isAdmin()` instead opens all of
  them at once.
- **She is not a pupil.** The employee branch of `enterApp` writes no roster row, no
  login event, no learning profile and no question history, skips `rpgInit`, and the
  Student Results roster filters `EMPLOYEE_EMAILS` out (she has a row from the days
  she signed in as a student).
- **THE LIVE RULES ARE OPEN TODAY**, which is why none of this needed a rules deploy:
  the last `student-question-history` rules deploy validated 52 cases, i.e. its 40
  legacy open-access cases ran, which it only does when the starter `allow read, write`
  blanket is present. `firestore.rules` is a template that is never deployed as-is; it
  now documents `isEmployee()` / `isBankEmployee(uid)` (the bank `config/mathAdmin`
  names, and only that one) and the `mathWorkSessions` matches, for the day the rules
  are tightened.

### ⏱️ The clock — MINIMAL ON PURPOSE

- **ONE small pill in the top bar** (`#wkChip`): *▶ Start work session* while
  nothing runs, a quiet ticking time while it does. Break / End / "see every question"
  live in a popover that opens only when the pill is pressed. No floating bar over the
  page (the Science app's `#wkBar` was deliberately not ported), no prompt to clock
  on, no "are you still there?". An employee always has the pill — it IS the start
  button; a teacher has it only while their own clock runs; a pupil never.
- **The clock is TWO TIMESTAMPS, never a counter**: `_wkElapsed` =
  `(endedAt || pausedAt || now) − startedAt − pausedMs`. A throttled tab, a sleeping
  laptop and a closed browser cost nothing; the 1-second tick only repaints. Never
  "fix" it by accumulating ticks.
- **`lastSeen` is a 60-second heartbeat**, and an abandoned session is filed AT it:
  past `WK_MAX_MS` (12h) of clock or `WK_IDLE_MAX_MS` (4h) since any tab had it open,
  it is closed at its last heartbeat on the next sign-in. **Signing out files the
  session** (`wkBeforeSignOut`, awaited before `signOut`). An account change only lets
  go of the tab's copy (`wkReset`) — `_wkPersist` refuses to write a session under any
  uid but its own.
- **ACTIVE MINUTES (`actMins`)** are the one thing the Science app does not have: the
  minutes in which this app saw a key, a click or a scroll with the tab in front. Passive
  — nothing is ever asked — and shown beside the clock on HER page as well as the
  teacher's, because "the tab was open six hours" and "six hours of work" are
  different numbers.
- **Every question is logged from the two save doors** (`saveQuestionDoc` /
  `saveVettingDoc` → `wkLogQuestion`), so no authoring path can be forgotten.
  `opts.quiet` keeps housekeeping out (the `loadBank` re-saves, release / hold moves,
  objective re-files, a bin restore, 📥 Import to bank) and `_wkSuppress` guards an
  automatic job; both are read **before the first await**.
- **One session covers all her tabs**: localStorage is the shared truth, every write is
  read-merge-write, and `_wkMerge` must stay **idempotent** — items union by id,
  `actMins` union, `savesByTab` per tab (a summed total grows for ever), `pauseSetAt`
  decides whose break is current, any `endedAt` wins, and **on a TIE the second
  argument (this tab's live copy) wins** — with `>` a question drafted and approved in
  one millisecond kept its stale "Vetting" tag.
- **Subject-marked, because the four portals share ONE origin and ONE project**:
  `mathWorkSessions/{uid}_{startedAt}` (with `users/{uid}/mathWorkSessions` as the
  fallback when the shared one is refused) and the `mathWorkSession:` storage key. The
  Science app's `workSessions` / `sq_work_session:` names would merge a Maths session
  into the Science one.
- **A session left open elsewhere is recovered** at sign-in (`_wkRecoverRemote`): a
  stale one is closed at its heartbeat, a live one nobody is writing is picked up, and
  one another device is still beating (`WK_LIVE_ELSEWHERE_MS`) is left alone — two
  machines writing one document would erase each other's questions.
- The state is **`var`**, because the save doors reach `_wkSuppress` / `_wkSession` on
  every save — the `var editorLos` temporal-dead-zone trap.
- Run **`node --test tools/employee-work-session-tests.mjs`** and
  **`node tools/employee-browser-tests.mjs`** (Playwright; it loads the REAL page with
  Firebase replaced by in-memory stand-ins and signs in as the employee) after touching
  any of it.

## 🧩 Question charts — every question's own steps and visual apps (v1.93.0)

`QC_*` / `qc*` (search `🧩 QUESTION CHARTS`), `#page-qchart` and the `qc*`
overlays, the 🧩 buttons on a bank row, a board node and the editor, and
**`generateChartApp`** in `functions/index.js`. Plan:
https://claude.ai/code/artifact/082ac3ad-a39c-4b72-acc8-229043c1da21 — this is
phase 1 of 4 (charts by hand + apps); the AI break-down, the marker choosing a
step from the working, and the climb back up come next.

- **A chart is `users/{adminUid}/mathQuestionGraph/chart__<qid>`, an app is
  `…/mathQuestionGraph/app__<appId>`.** Both sit beside the board's `main`
  document under a rule that already exists, so **no `firestore.rules` deploy**.
  Do not move them to a collection of their own: that file is shared with the
  Science app and a new collection falls to the default deny.
- **A NODE IS A KEY, NEVER CONTENT** — `q:<qid>` or `app:<appId>`, plus x/y and
  the one-line `checks`. Every signed-in pupil can read these documents, so a
  question's wording or answer copied into one undoes the bank's public/private
  split. `qcNormalizeChart` is the ONE place a stored chart is believed and it
  drops every field it does not know; `qcChartPayload` is the ONE shape written.
- **An edge `from → to` means "from is a step towards to".** Never from the
  root, never into an app, never a repeat, never a loop (`qcWouldCycle`).
  `qcAddEdge` is the ONE writer and returns the reason it refused.
- **A new chart is SEEDED from the board** (`qcSeedFromBoard`): prerequisites,
  easier and harder versions, with the arrow's note as the `checks` line. After
  that the two are edited separately.
- **`checks` is what the later phases match a pupil's working against** — keep
  it a single line about a skill, not a worked answer.
- **🧪 Apps are a generated page (`html`) OR an https link (`url`), never both.**
  Generated pages run in `sandbox="allow-scripts"` with **no
  `allow-same-origin`**: the four portals share one origin and one localStorage
  holding the ChatGPT key, and a page a model wrote must never run as that
  origin. A linked page gets forms and popups too, and an *Open in a new tab*.
- **`generateChartApp` is its own callable for TIME** (540 s; `askOpenAi` gives
  up at 180 s, too short for a Rich page at high effort). Teacher only, its own
  throttle fields (`chartAppDay` …), the model one of `gpt-6.3-astra` (with an
  effort) or `gpt-6-luna` (size only), and the size → token budget decided on
  the SERVER (`CHART_APP_SIZES` + `CHART_APP_REASONING`, clamped). Until it is
  deployed the page falls back to `askOpenAi` with the same model and effort.
  **A change here needs the functions deploy the merge triggers.**
- **The app SOLVES THE QUESTION ITSELF** (v1.100.0 — see 🧪 below). It
  used to be told never to; that rule is gone.
- **Plain helpers in `functions/index.js` are NOT exported**: the deploy reads
  every export as a function.
- Run **`node tools/question-chart-tests.mjs`** and
  **`node tools/question-chart-browser-tests.mjs`** (Playwright, the employee
  harness's Firebase stand-ins) after touching any of it.

### ➕ A step made OUT OF the question, and ⏭ what to try next (v1.94.0)

`qcSpawn` / `qcSpawnEditor` / `qcSpawnSync` / `qcOnQuestionSaved` /
`qcAttachNew` / `QC_TIERS` / `qcTierOf` / `qcOpenNextChooser`, the
`#qcSpawnBar` on top of the editor and `#qcNextOverlay`.

- **➕ opens the EDITOR, not a list.** A copy of the question the ➕ was
  pressed on (the question itself at the top) opens with a bar offering
  🔄 Easier / Same level / Harder — the editor's own
  `regenerateQuestionVariant`, so the checker pass is the same — and
  💾 Save files it in the bank, joins it to the chart through
  `qcAttachNew` and comes back (`qEditReturn = { page: "qchart" }`).
  📚 is the bank list, still there as the second door.
- **The copy is a NEW question from the first moment** (`currentEditingId`
  nulled after `loadQuestionIntoEditor`), so no save can overwrite its
  source. Its answer-key picture, video and amendments are dropped; the
  typed answer stays so it can be saved.
- **No `variantOf` is written.** Practice serves a variant on a miss, and a
  HARDER next question must never be the retry for the question it follows.
- **`qcSpawn` is `var`** (resetEditor runs during module evaluation) and is
  cleared in `resetEditor` AND `loadQuestionIntoEditor`; `qcSpawnEditor`
  sets it straight after. Leave it set and the next question saved anywhere
  joins this chart.
- **⏭ Next questions are a node `tier`** (`"same"` | `"harder"`), drawn on a
  row ABOVE the question with an amber dashed line that is not an edge.
  They are never part of the step arrows: the normaliser drops any edge
  touching one and `qcAddEdge` refuses one. Phase 4 serves them after the
  question is solved.

### 🧩 Foundational questions — the question broken into its PARTS (v1.95.0)

`QC_BREAK_*` / `qcBreakdownPrompt` / `qcBreakdownParts` / `qcBreakdownQuestion`
(pure, in the helper section) and `qcOpenBreakdown` / `qcBreakGenerate` /
`qcBreakRender` / `qcBreakField` / `qcBreakAdd` with `#qcBreakOverlay`.

- **An easier step is ONE PART of the problem, not smaller numbers.** The
  prompt carries Zhi Kai's fruit-tart → candies example: one step per question,
  2–5 of them in solving order, the same new person and objects throughout,
  numbers about the original's size, and a later part GIVES an earlier part's
  answer as a fact (176), so each stands alone and the set still chains.
- **Nothing is saved before the teacher has read the parts.** The ordinary
  `verifyGeneratedQuestion` checks each part; a flagged one is badged and asks
  again on Add. A reply that lands after the window closed or 🔄 Try again is
  dropped (`qcBreakRun`), and the list is never rebuilt under the caret.
- **A part is an ordinary bank question** (`qcBreakdownQuestion`): the root's
  level and topics, its own objectives filed afterwards by `sylAutoFileLos`,
  **no `variantOf`**, and its `checks` line on the chart NODE, never on the
  question. Each joins as an easier step under the question it came from,
  through `qcAttachNew`, which now places new steps side by side on that row.
- 🧩 is on the toolbar (the chart's question) and on every step (that step).
  ➕ is now "From a copy".

### 🔒 A foundational step is served ONLY after a miss (v1.96.0)

`foundationOf` / `qIsFoundation` / `foundationStepsFor` (beside `qReleased`),
`foundationQuestions` (beside `lockedQuestions`), `maybeServeFoundationOnMiss`
(first in the miss chain) and `qcToggleFoundation` (🔒 / 🔓 on a step node).

- **A step made ON a chart is born foundational**: ➕ From a copy (not a ⏭
  next question) through `collectQuestion`, and every 🧩 part through
  `qcBreakdownQuestion`. `foundationOf` is the id of the question it sits
  under, kept through an edit, in the STUDENT-READABLE half (never in
  `QUESTION_KEY_FIELDS` — the pupil's client acts on it). A 📚 bank pick is
  left alone: it was an ordinary question first; 🔒 flags it by hand.
- **The gate is the LOAD, like the release gate**: a pupil's `loadBank` holds a
  foundational step in `foundationQuestions` instead of `questionBank`, so
  practice, the games and every pool built from the bank never see it.
- **`maybeServeFoundationOnMiss` is the one place it reaches a pupil**: on a
  wrong answer in automatic practice, every unmastered step of THAT question
  goes in next, in the order they were made. The only other reader is
  `wsQuestionById`, so a sheet the teacher built by hand still resolves it.
- `qIsFoundation` is strict (a non-empty string that is not the question's own
  id) so a junk value can never hide a question.

### 🏠 Every question from the chart page (v1.97.0)

`qcNewQuestion` / `qcEditQuestion` / `qcPickerOpenMode`, the `#qcEmpty` front
door, and the 🧩 **Dependency Charts** nav item (teacher only).

- **The page is a front door, never a bounce.** With no question chosen it
  shows ＋ New question and 📂 Open a question; the chart tools wait.
- **＋ New question rides on `qcSpawn` (`newRoot: true`)**, so every route into
  the editor clears it like any other chart trip. Save puts it in the bank and
  opens its OWN chart (`qcOnQuestionSaved`); it is never `foundationOf`
  anything (`collectQuestion` needs `qcSpawn.target`). Cancel returns to the
  chart it was started from.
- **✏️ on any card opens the real editor on that question** and sets
  `qEditReturn = { page: "qchart" }` AFTER `loadQuestionIntoEditor`, so Save
  and Cancel both come back to the chart.
- **📂 Open question is the step picker in open mode**: a pick opens that
  question's chart and never adds it to this one.

### ◀ ▶ Step order and drag-to-relink (v1.98.0)

`qcStepTarget` / `qcStepsUnder` / `qcMoveStepOrder` / `qcRelink` /
`qcMoveStep` / `qcAfterStepMove` / `foundationRankOf`, the `.qc-order` pill on
a step card and the `.qc-drop` outline.

- **LEFT TO RIGHT ON THE CHART IS THE ORDER A PUPIL DOES THE STEPS IN.** There
  is no second list to drift from what the teacher sees. ◀ ▶ swap a step with
  its neighbour under the same question; a card shows *Do 1st of 3*.
- **Dropping a step ON another question card re-parents it**, through
  `qcRelink`, which tries the new arrow on a trial chart via `qcAddEdge` — so
  a loop, an app and a ⏭ next question are still refused, the reason is
  toasted, and the card goes back where it was.
- **Pupils never load charts**, so `qcAfterStepMove` copies the order onto
  each held-back step as the public `foundationRank`, and moves `foundationOf`
  when a 🔒 step is dropped under another question. `foundationStepsFor`
  sorts by rank, then by `createdAt` for steps saved before ranks existed.
- `qcStepTarget` answers "" for anything that is not a non-tier QUESTION node;
  an app or a next question with an arrow is not a step.

### 🖨 The chart printed as a step-by-step booklet (v1.99.0)

`QC_SHEET_GUIDE` / `qcBranchPlan` / `qcBranchNotes` / `qcBranchPageText` (pure,
in the helper section), `qcBranchDocumentOpts` / `qcOpenPrintSheet` /
`qcPrintGo`, `#qcPrintOverlay`, 🖨 **Worksheet** on the chart toolbar and
🖨 **From a dependency chart** on 📝 Create Worksheet.

- **Page 1 is the guidelines and the question; the ✗ line under every
  question names the page holding its steps** (in the chart's left-to-right
  order), the ✓ line says where to go next, and every steps page ends by
  sending the pupil BACK to the question it builds up to. Next questions are
  the last page.
- **Breadth-first, and each question prints ONCE** — a step shared by two
  questions is pointed at (`refs`) from the second page, so one number is one
  question and the answer key stays one row each.
- **A "page" is a labelled page section** that starts a fresh sheet; a long
  one can run onto a second sheet and still carries its big "Page N" heading.
- **It prints through `wsOpenDocument` → `wsBuildDocumentHtml`**, the one
  renderer, via `opts.paper` with three additions a paper never sets: a group
  with no `cover`, `g.reserveMm` / `g.foot`, and `paper.after` (html under a
  question). With none of them set nothing changes for Custom Paper.
- Teacher only (`_isAdmin()` in the handlers). Nothing is written anywhere.

### 🧪 The app works the question itself, never a made-up twin (v1.100.0)

`qcAppQuestionFacts` / `qcDefaultBrief` / `qcAppBriefUpgrade` /
`QC_APP_OLD_BRIEF_RE` / `qcAppPrompt`'s `question`, and the target lookup in
`qcGenerateApp`.

- **A parallel story is a second problem.** A pupil who missed a question
  cannot carry a lesson from "5 bags of 12 sweets" back to the question in
  front of them, so the prompt carries THE question (the step the app is
  attached to, else the chart's own) and forbids any hypothetical situation
  or swapped numbers. The pupil builds the answer in bar models, equal groups
  or a diagram, a step at a time, and the last step states the real answer.
- **`qcAppQuestionFacts` is the ONE place a question becomes prompt text**:
  wording with tables, MCQ options numbered 1) 2), and the teacher's
  `expected` / `correctOption` / `markingGuide` so the app's answer agrees
  with the key. The answer-key PICTURE's address is never sent.
- **The question rides in the PROMPT, not the brief**, so an edit to its
  wording reaches the next regenerate. The brief is the teacher's notes.
- **An old brief is rewritten on the way in** (`qcAppBriefUpgrade`): lines
  saying "use different numbers; do not solve it" would otherwise contradict
  the prompt on every regenerate of an app made before this.
- No server change: `generateChartApp` sends the page's prompt as it is.

### ⌨ Paste your own code, and 🧪 on every step card (v1.102.0)

`qcPastedAppHtml` / `qcRunPastedCode` / `qcAppTab`, the `#qcAppTab-code` tab and
`#qcAppCodeFrame` in the app dialog, and `flex-wrap` on `.gnode-foot`.

- **The 🧪 button was always on a step card; the footer cut it off.** Step cards
  carry more buttons than the root, so `.gnode-foot` wraps now. Never hide a
  button by letting a row overflow.
- **⌨ Paste code saves the teacher's own page instead of a generated one.**
  `qcPastedAppHtml` is the ONE place pasted text becomes a page: a full
  document is kept, a fragment is wrapped, text with no tag is treated as
  JavaScript inside a `<script>` (with `</script` escaped), a markdown fence is
  stripped, and the result is capped at `QC_APP_HTML_MAX`.
- **It runs in the SAME sealed frame** (`sandbox="allow-scripts"`, never
  `allow-same-origin`) — a pasted page is no more trusted than a generated one.
- **`source: "pasted"` marks it**, so ⌨ on the app card reopens the code tab
  with the code in it rather than regenerating over the teacher's work. No AI
  call is made anywhere on this path.

### 🧩 Show related questions on Create Worksheet, and 🧪 a QR to each app (v1.103.0)

`qcBranchPlanMany` / `qcRelatedPlan` / `qcRelatedDocumentOpts` /
`qcBookletDocumentOpts` / `qcAppsByQuestion` / `qcAppLinksFor` /
`qcAppShareUrl`, `wsSyncRelatedUi` / `wsRelatedBuild` / `wsAppQrHtml`, the
`appShare*` block above `onAuthStateChanged`, and the 🧩 / 🧪 ticks on 📝 Create
Worksheet, 📄 My Worksheets and the 🖨 booklet dialog.

- **🧩 Show related questions turns the sheet into the chart booklet for MANY
  questions**: every chosen question on page 1 in the order picked, each one's
  steps from ITS OWN chart on the pages behind. `qcBranchPlan` is now
  `qcBranchPlanMany` with one item, so the single-chart booklet is the same
  plan as before (the harness pins that). A question shared by two charts
  prints once; a chosen question that is also a step stays on page 1.
- **`includeRelated` is saved on the worksheet**, so 🖨️ from 📄 My Worksheets
  prints the same booklet — for the teacher. Only the teacher's browser loads
  the charts, so the ticks are `_isAdmin()` in the handlers and hidden for
  everyone else; anyone else reprints the chosen questions on their own.
- **The booklet's AI-mark QR skips a 🔒 step** (`qrFilter`): a pupil's bank
  holds it back, so the link could never open for them.
- **🧪 A question with an app on any chart gets an app QR** beside it, on an
  ordinary sheet, a booklet and a reprint (`appLinks` on
  `wsBuildDocumentHtml`, absent everywhere else). An app is found by its arrow
  app → question; up to `QC_APP_QR_PER_Q` per question. With an app the codes
  stack in one `.ws-qrs` column; with none the chunk is byte-for-byte what it
  was.
- **The QR is `?app=<appId>&owner=<adminUid>` on this page, and opens the app
  ALONE** (`appShareStart`): a full-screen layer, a direct child of `<body>`,
  appended by JS. It reads the app document straight away (the live rules are
  open); if that is refused it signs in as the anonymous guest the question QR
  already uses and reads again; with no guest sign-in it says to sign in rather
  than spin. A generated page runs in the same `sandbox="allow-scripts"` frame
  as the teacher's viewer, never `allow-same-origin`; a linked https app is
  opened in place. Both query values are checked against `APP_SHARE_ID_RE`
  before they go into a document path.
- **`appShareStart()` is called on the LAST line of the module**: the document
  path comes from `qcAppDocId`, whose prefix is a `const` far below the share
  block, and the TDZ would throw if it ran earlier.

## ✨ Answer with AI — the answer and guide from the question AS IT IS NOW (v1.101.0)

`QAA_IMG_MAX` / `qaaPrompt` / `qaaFromReply` / `qaaAnswerWithAi` /
`qaaRestore` / `qaaStatus` (search `ANSWER WITH AI`), the `#qAiAnswerBtn` row
under **Correct answer** and the `.qaa-*` CSS.

🔄 Regenerate, the 🪄 command box and a retyped line all change a question,
and the answer and marking guide never followed — "Mr Chung needs 6 pens"
sat above a guide still working "48 ÷ 8 = 6 packets". This button solves the
question exactly as the editor holds it and writes both again.

- **It reads `collectQuestion()`**, the object 💾 Save writes, so tables,
  MCQ options and the question's pictures (up to `QAA_IMG_MAX`) are solved.
- **The old answer and guide are NOT in the prompt.** They are the stale thing
  being replaced; shown them, a model agrees with them.
- **It fills the answer, the guide and the MCQ radio; ↩ Undo restores all
  three.** Nothing is saved until 💾 Save.
- **`qaaFromReply` is the ONE reader**: an option outside the list is no
  option, and null is never typed in as the word "null".
- **A reply for a question that is no longer open is dropped** (the
  `editorBlocks` owner check), and the state is `var` because `resetEditor()`
  runs during module evaluation.
- Run **`node tools/ai-answer-tests.mjs`** after touching any of it.

## 📐 Math diagram shapes in ✏️ Touch up (v1.104.0)

The pure geometry sits between `const MSHAPE_MAX` and the
`// 📐 end of the pure geometry` marker (`MSHAPE_KINDS`, `mshapeUnitPts`,
`mshapeOps`, `mshapeOpsSvg`, `mshapeClean`, …); the UI follows it
(`mshapeRender`, `mshapeAdd`, `mshapeAction`, `_msPropsHtml`, `mshapeSyncBar`,
`openAnnotBlank`). The 📐 Shapes tool (`D`) opens a side panel next to the
canvas with ＋ Add a shape (triangles of every kind, square, rectangle,
rhombus, parallelogram, trapeziums, kite, circles, polygons, L-shape, cuboid,
grid, number line, lines, angle, text) and ✎ Label & style.

- **A shape is LIVE until Apply or ⬇ Flatten.** It is a unit-box outline
  (`cx, cy, w, h, rot, fx, fy`, kind params `p`, or `free` corners) and its
  marks (`side[i]`, `ang[i]`, `circ`, names). The SAME op list draws the SVG
  on screen and the canvas on Apply (`mshapeDrawOps`), so what you see is what
  is saved. Arcs are sampled into polylines so both match exactly.
- **Kinds keep their maths.** Square, equilateral, cube and circle lock their
  aspect (`mshapeAspect`); a rhombus keeps four equal sides (its yellow diamond
  sets the angle); 🔓 Free corners (`mshapeMakeFree`) turns any polygon into a
  draggable outline.
- **Angles are measured INSIDE the outline** (`mshapeAngleAt`): an L-shape's
  inner corner is 270°, never 90°. Numbers typed as angle labels get `°`.
- **Undo is one stack.** `_annot.undoKinds` records 'r' (raster) or 's'
  (shapes) so ↶ undoes whichever came last; Flatten stores the shapes on the
  raster history entry so undoing it brings them back live.
- **Reopening a just-applied picture brings its shapes back live**
  (`mshapeRemember` / `mshapeRecall`, keyed by the uploaded URL, this session
  only). An empty picture block offers 📐 Draw a diagram (`openAnnotBlank`).
- **Everything restored is believed only through `mshapeClean`.**
- Run **`node tools/diagram-shapes-tests.mjs`** and the browser suite
  (`PLAYWRIGHT_MODULE=… node tools/diagram-shapes-browser-tests.mjs`) after
  touching any of it.

## House rules
- After touching the **📐 diagram shapes** (anything named `mshape*` / `_ms*`, the
  `#annotShapeBar` panel or the shape hooks in the touch-up editor), run
  `node tools/diagram-shapes-tests.mjs` and `tools/diagram-shapes-browser-tests.mjs`.
- After touching **🧩 question charts** (`qcNormalizeChart`, `qcChartPayload`,
  `qcAddEdge`, `qcRelink`, `qcMoveStepOrder`, `qcAfterStepMove`, the 🖨 booklet (`qcBranchPlan`, `qcBranchPlanMany`, `qcBranchNotes`, `qcBranchDocumentOpts`, `qcBookletDocumentOpts`), 🧩 Show related questions (`qcRelatedDocumentOpts`, `wsRelatedBuild`, `includeRelated`), the 🧪 app QR (`qcAppsByQuestion`, `qcAppLinksFor`, `wsAppQrHtml`, the `appShare*` viewer), `qcAttachNew`, `qcSpawnEditor`, `qcOnQuestionSaved`, the 🧩 break-down
  (`qcBreakdownPrompt`, `qcBreakdownParts`, `qcBreakdownQuestion`, `qcBreakAdd`), the
  🔒 after-a-miss hold (`qIsFoundation`, `foundationStepsFor`, `loadBank`'s
  foundation line, `maybeServeFoundationOnMiss`, `qcToggleFoundation`), the
  `qcSpawn` clears in `resetEditor` / `loadQuestionIntoEditor`,
  `qcWouldCycle`, `qcSeedFromBoard`, `qcNormalizeApp`,
  `qcAppPrompt`, `qcDefaultBrief`, `qcPastedAppHtml`, `qcAppFrameAttrs`, the `qcApp*` overlay, or
  `generateChartApp` / `chartAppShape` / `chartAppHtml`), run
  `node tools/question-chart-tests.mjs` and
  `node tools/question-chart-browser-tests.mjs`. Every failure is silent: store
  a question's wording or answer on a chart and every pupil can read it; give an
  app frame `allow-same-origin` and a generated page can read the ChatGPT key;
  let a loop through and the later phases have no top to walk from; give the phone viewer `allow-same-origin` or call `appShareStart()` before the chart block's consts and every printed app QR is a security hole or a blank screen; let the
  app prompt drift back to "use your own numbers" and pupils are handed a
  twin problem to translate instead of their own question solved.
- After touching **👩‍💻 the employee role or ⏱️ the work-session clock**
  (`EMPLOYEE_EMAILS`, `EMPLOYEE_PAGES`, `_isEmployee`, `_canAuthor`,
  `canManageQuestions`, `_bankOwnerUid`, `employeeApplySidebar`, the employee branch
  of `enterApp`, `navigateTo`'s employee line, any `wk*` function, the save doors'
  `wkLog`, or `grantEmployeeRole`), run `node --test tools/employee-work-session-tests.mjs`
  and `node tools/employee-browser-tests.mjs`. Every failure is silent. Put a literal
  `currentUser.uid` back on a bank path and the employee's questions are filed where no
  pupil is ever served them, on a save that reports success. Widen `_isAdmin()` instead
  of `canManageQuestions()` and she is handed Student Results, the AI engine and the
  bin. Drop the `navigateTo` line and the hidden menu is the only lock — one bookmark
  walks into the teacher's pages; drop the CSS rule and the game doors reappear a
  second after sign-in. Count ticks instead of timestamps and every minimised tab loses
  her hours; lose the merge's tie-break or idempotence and two tabs erase or double her
  log. Let the two `EMPLOYEE_EMAILS` lists drift and the page grants a role the server
  will never back. And a change under `functions/` **needs a functions deploy** — the
  workflow does it on merge to main.
- After touching **🟢 the practice empty screen** (`practiceEmptyInfo`,
  `practiceEmptyCopy`, `_practicePlan`'s narrowed check, the empty branch of
  `_renderQuestionReady`, `_practiceMistakeQuestions`, `learningLabelIsSkill`, or
  the `.sidebar-level` select override), run
  `node --test tools/practice-empty-state-tests.mjs`. Every failure is silent:
  force `fit` again and a pupil who has done everything is told their teacher
  must fix the bank; let a narrowed probe reclassify and the reason flickers
  mid-round; call `_studentManualQuestions` from the render and every paint
  toasts; and drop the id override and the level picker is unreadable again.
- After touching **🔍± the preview picture size** (`pvsFind`, `pvsBarHtml`, `pvsPaint`,
  `pvsStep`, `pvsPreviewStep`, `pvsFlush`, `pvsPreviewRun`, `pvsPreviewScriptHtml`, the `q`
  argument on `renderQuestionBlockHtml`, the four preview callers that pass it, the
  `pvsPreviewScriptHtml()` in `wsBuildDocumentHtml`, `qbHoverKeep` / `qbHoverLeave`, or the
  `pvsFlush()` in any close), run `node tools/preview-picture-size-tests.mjs`. Every failure here
  is silent and the preview still looks right. **A close that stops flushing is the worst of
  them**: the teacher watches the picture change size, the hover closes, and the size never
  reaches the bank — the very edit this exists to save. Write on every press and one decision is
  four documents. Pass `q` from a STUDENT or PRINT surface (`questionPreviewHtml`,
  `wsQuestionChunkHtml`, the practice page) and the pill is drawn where it must not be. Reach for
  a module helper inside `pvsPreviewRun` and every press in the preview window is a
  `ReferenceError`. Put the hover card back to `pointer-events: none` and the pill can never be
  pressed; drop the grace on leaving the tile and it closes before the cursor reaches it; open a
  second card on re-entering the tile and two cards stack. Sync the editor by block id alone and
  a duplicated question's picture is resized through another question's hover. And put the pill
  in the FLOW of the printed sheet instead of over the picture and a sheet sized in millimetres
  spills its answer line onto the next page.
- After touching **🖼 the image engine** (`OPENAI_IMAGE_DEFAULT_MODEL`,
  `OPENAI_IMAGE_MODELS`, `OPENAI_IMAGE_25_RE`, `OPENAI_IMAGE_SUPERSEDED`,
  `getOpenAiImageModel`, `aiImageEngineSetting`, `imageEngineOrder`,
  `imageEngineReady`, `openAiGenerateImageDataUrl`, `openAiImageServer`,
  `generateImageDataUrl`, `_imgRouteFault`, `_imgQualityFor`,
  `askGeminiImageEdit`, `generateEnhancedImageDataUrl`,
  `generateImageDataUrlGemini`, `_tcgGenOnce`, the **Pictures** radios, or the
  `openAiImage` callable and its validators in `functions/index.js`), run
  `node tools/image-engine-tests.mjs`, and `node tools/ai-command-tests.mjs`
  and `node tools/screenshot-diagram-tests.mjs` beside it. A picture comes out
  whichever model drew it, so every failure here is silent. **Let a caller reach
  `generateImageDataUrlGemini` or `geminiImageModels` directly and that surface
  quietly stays on Gemini** while every other picture moved — the census at the
  foot of the harness catches the next one. Put `openAiActive()` back in front
  of the ChatGPT route and the chat toggle decides who draws again. Mark the
  server route down on an `invalid-argument` and one odd-sized picture closes
  ChatGPT Images for ten minutes. **Send `input_fidelity` to the 2.5 family
  and every edit in the app is refused and drawn by Gemini** — the badge is
  the only thing that says so, and it did. Let the server accept a model
  outside `OPENAI_IMAGE_MODEL_RE` and a client is naming models on the centre's
  bill; let it share `openAiDay` with the text engine and a card-art batch
  closes marking for the day. And a change under `functions/` **needs a
  functions deploy** — the workflow does it on merge to main.
- After touching **📊 the table block** (`TBL_*`, `tblRows`, `tblHtml`,
  `tblHeightMm`, `tblText`, `tblHasContent`, `tblFromText`, `tblFromAi`,
  `tblReadPrompt`, `tblReadImage`, `tblWire`, `tblRepaint`, `collectQuestion`'s
  branch, `wsBodyEstimateMm`'s branch, `blockPlainText` / `blocksPlainText`,
  the `.qtb-*` CSS, or `tableText` in `functions/index.js`), run
  `node tools/table-block-tests.mjs` and `node tools/answer-key-check-tests.mjs`.
  Every failure is silent and the question still saves. **Losing
  `collectQuestion`'s branch is the worst**: the table is written out as an
  empty text block, dropped by the filter, and gone on the next load. Reserve
  the flat 12mm for it in `wsBodyEstimateMm` and a ten-row table spills the
  answer row onto the next page. Let `tblRows` return an empty grid and the
  block renders as nothing. Let `tblFromAi` believe a reply that is not a
  rectangle and a paragraph of prose is filed as a one-cell table. Take a table
  out of `questionText` and the duplicate warning, the search, ✅ Check with AI
  and the cross-check all read a question with its data missing — and take
  `tableText` out of the Cloud Function and the marker does, on every child's
  attempt. And a change under `functions/` **needs a functions deploy**.
- After touching **🎯 the learning-objectives box** (`OBJBOX_*`, `objBoxLines`,
  `objBoxLabel`, `objBoxHeightMm`, `objBoxHtml`, `objBoxAutoHtml`,
  `objBoxBlockHtml`, `objBoxSyncPreview`, `collectQuestion`'s branch,
  `wsBodyEstimateMm` / `wsEffectiveImgMm` / `wsWorkingSpaceMm`'s flag,
  `wsQuestionChunkHtml`'s append, the two `objBox:` options or the `.obx-*`
  CSS), run `node tools/objectives-box-tests.mjs`. Every failure here is silent
  and the sheet still prints. **Losing `collectQuestion`'s branch is the worst
  of them**: the box is written out as an empty text block, dropped by the
  filter for having no content, and gone on the next load — saved perfectly and
  never there. Reserve nothing for the AUTOMATIC box in `wsBodyEstimateMm` and
  the question spills its answer row onto the next page; reserve it twice on a
  question that already has one and every such question wastes a box of sheet.
  Drop the already-has-a-box test and the switch that promises ONE box prints
  two. Let `objBoxLabel` fall back on an EMPTY label and the heading comes back
  on the box an author had just cleared. Let `objBoxLines` return zero and the
  box renders perfectly with nothing to write on. And draw the inserter button
  without wiring it in `wireBlockInserters` and it is a menu entry that does
  nothing at all.
- After touching **🗂️ Custom Paper** (`cpb*` / `CPB_*`, `cpbMode`,
  `cpbLayout`, `cpbIsMcqOnly`, `cpbMarks`, `cpbOutputOpts`, `cpbReadRun`,
  `cpbCommit`, `cpbEditSave`, the shelf, or the four shared hooks —
  `aiQuestionReadPrompt`'s `run`, `wsBuildDocumentHtml`'s `opts.paper`,
  `autoDiagramIntoBlock`'s `opts.clean` and `qHeldBack` inside `qReleased`),
  run `node tools/custom-paper-tests.mjs` **and**
  `node tools/scheduled-release-tests.mjs`. This page prints the sheet a class
  actually sits, so every failure is met in an exam hall rather than at a
  keyboard, and none of them throws. **Lift `qHeldBack` out of `qReleased`
  into a gate of its own and the next reader somebody writes serves next
  week's paper to the class sitting it** — that is the one that reaches a
  child. Read a missing or stray `mode` as a WORKSHEET and a mock exam comes
  off the printer with its covers, its booklet split and its answer sheet
  gone. Number each booklet from 1 instead of running them together, or
  re-order a worksheet through the booklet model, and every row on the answer
  key is against the wrong question. Pass a `paper` option in worksheet mode
  and it quietly grows an exam paper's numbering and loses the answer box its
  MCQs are answered in. Branch `cpbCommit` on the mode and you have a mode
  whose questions reach students. Let `#saveQBtn` write a paper question to
  the bank and the sheet and the bank each hold half of it. Fork the reading
  prompt and this page stops joining the three screenshots that are one
  question while ⚡ Rapid add carries on doing it. Drop `HOLD_LOCK_KEY` from
  the `loadBank` stub and every held-back question on a student's worksheet
  reads as one somebody deleted; NAME it as a date and the note says "the
  first unlocks  ()". And declare `cpbEdit` with `let` and `resetEditor()`
  reaches it during module evaluation and takes the whole app down on load.
- After touching **⏳ the batch release date** (`qReleaseOn`, `qScheduled`,
  `qReleased`, `qReleaseChipHtml`, `releaseDayKey`, `rapidRelease` /
  `setRapidRelease`, `rapidApplyRelease`, the `release` carried through
  `rapidAddFiles` / `startRapidJob` / `_rapidQueuePdf` / `_rapidExpandPdf` /
  `processRapidJob` / `handleBulkPaper`, `bankSetRelease`, **or the one gate
  line in `loadBank`**), run `node tools/scheduled-release-tests.mjs` **and**
  `node tools/rapid-pdf-tests.mjs`. There is ONE gate in this app and it is that
  line: lose it and next term's paper is in front of a child this week, on a
  screen that looks perfectly right, with nothing anywhere to say it happened.
  Move `releaseOn` into `QUESTION_KEY_FIELDS` and every scheduled question is
  released at once, just as quietly. In the other direction the failures are
  worse: withhold it from an ADMIN too and the question they just scheduled has
  vanished from their own bank, which reads as a save that failed; and read a
  `Date`, an ISO timestamp or a date that has already come round as a schedule
  and the question disappears from the whole school for ever — which is why
  `qReleaseOn` fails OPEN and only ever accepts `YYYY-MM-DD`. Read the day off
  the device instead of off Singapore and a paper is out early on half the
  class's phones; read the picker inside the job rather than at the door and the
  back half of a forty-page paper is filed on whatever date the author moved to
  next. And drop the LOCKED
  STUB (`lockedQuestions`, `qLockedOn`, `wsLockedIds`, `wsLockNote`, or the
  split counts on the card, the overview, the print and the ✎ editor) and every
  scheduled question on a student's worksheet goes back to reading as one
  somebody deleted — the sentence that sends them off to rebuild a sheet that is
  perfectly fine. Put the question itself into that stub and the one gate this
  app has is undone on the very path that enforces it.
- After touching **📄 whole-PDF rapid add** (`_loadPdfJs`, `_pdfRenderPage`,
  `RAPID_PDF_MAX_PAGES`, `RAPID_PDF_PAR`, `rapidAddFiles`, `_rapidQueuePdf`,
  `_rapidPdfPump`, `_rapidExpandPdf`, `_rapidPageFile`, `failRapidJob`,
  `startRapidJob`'s PDF turn-away, `processRapidJob`'s `blankOk`,
  `rapidPayloads`, or `autoDiagramIntoBlock`'s `opts.sharePage`), run
  `node tools/rapid-pdf-tests.mjs`. Every failure is silent and questions still
  land in vetting: send a PDF whole again and the paper comes back with every
  figure missing and its last questions quietly truncated away; read the batch
  level inside the render loop and the back half of a P3 paper is filed at P4
  the moment the author moves the picker on; treat a blank page as a failure
  and every cover sheet leaves a red card, which is what makes the one real red
  card get clicked past; let every page fire at once and a forty-page paper is
  forty simultaneous AI calls, whose rate-limit failures read as "that PDF could
  not be read"; stop reading `questions` out of the reply and four of the five
  questions on every page are thrown away, on a page that still produces one
  perfectly good vetting card; and hold the whole-page backup off a
  multi-question page and every question whose rectangle came back unusable
  lands with an EMPTY picture slot — which is exactly the "Diagram missing"
  this was reported for.
- After touching **🔑 the answer key scanner** (`AKS_*`, `aksReadPrompt`,
  `aksReadings`, `aksScore`, `aksShortlist`, `aksLocallySure`, `aksPickPrompt`,
  `aksPickIndex`, `aksAutoOk`, `aksAttach`, `aksStartJob`, or the
  `answerkeys` entries in `navigateTo`), run
  `node tools/answer-key-scan-tests.mjs`. Every failure here is silent and
  ends with a teacher's working filed against a question it does not answer,
  on a card that renders perfectly and a question that looks finished: let the
  final answer out-rank the wording again and a ribbon question's working is
  attached to a speed question because both answer 60 km/h; read a
  model choice out of range and round it into a real one and the key lands on
  whichever question happened to be first; drop either half of the two-signal
  rule and one confident-sounding model files it alone; and let an automatic
  attach overwrite an existing answer key and work somebody put there by hand
  is gone. The three admin gates are the other half — the page holds the one
  thing in this app a student must never see, and a hidden nav item is not a
  lock.
- After touching **✎ the question from a scanner card** (`aksEditQuestion`,
  `aksToggleVideo`, `aksSaveVideo`, `aksQuestionActionsHtml`,
  `aksVideoBoxHtml`, `_aksCarry`, `aksCarrySet`, `qScanCarrySync`,
  `qScanUseImage`, `aksRender`'s caret keep, `qEditLeave`'s `back.page`
  branch, or the `aksCarrySet(null)` calls in `loadQuestionIntoEditor` /
  `resetEditor`), run `node tools/answer-key-scan-tests.mjs`. Both of these
  WRITE to the question bank and every way they go wrong is quiet. Lose either
  `aksCarrySet(null)` and the next question opened from the bank wears the
  LAST one's photograph, one press from filing somebody else's working as its
  answer key. Drop the return page and Save lands on the bank, with the pile
  of photographs — rows still waiting — gone from view. Render the video box
  from the question rather than from `videoDraft`, or take the caret keep out
  of `aksRender`, and a link being pasted is eaten by the next photograph
  finishing in the background. Skip the rollback on a failed write and the
  bank in memory claims a video the database has never heard of. And check the
  role on the button rather than in the handler and the page's third gate is
  gone, on the one page that must not have two.
- After touching **🔍 the figure found, cut out and cleaned** (`autoDiagramIntoBlock`,
  `autoDiagramNote`, `_aiRefineCrop`, `_cleanToBlackAndWhite`, `_BW_ENHANCE_PROMPT`,
  `finishAiBuild`, `aiFinishBar`, `sylAutoFileEditor`, `populateEditorFromAi`'s
  reset, or either reader's call into the door), run
  `node tools/screenshot-diagram-tests.mjs`. Every failure is silent and the
  question still lands: break a rung of the ladder and the figure is simply
  gone from a question that otherwise reads perfectly; let a whole screenshot
  through without saying so and it reads on a vetting card as a figure somebody
  has already cropped; loosen the second cut's refusals and it takes the figure
  instead of the question wording it was added to trim; and drop the
  `editorBlocks !== owner` check and a picture cut out of the last screenshot —
  with its objectives — lands on the question that is open now.
- After touching **🪄 the command box in the question creator** (`QCMD_MAX_CHARS`,
  `QCMD_NO_CHANGE_RE`, `qcmdNeedsRedraw`, `qcmdChangesFor`, `QCMD_DIAGRAM_RULES`,
  `qcmdDiagramPrompt`, `qcmdDiagramPromptRules`, `qcmdSummary`,
  `qcmdRedrawDiagram`, `qcmdRun`, or `regenerateQuestionVariant`'s `instruction`,
  its `imgBlocks` list or its redraw loop), run
  `node tools/ai-command-tests.mjs`. Every failure here is silent and the
  question still comes back, renders and prints: line a change up against the
  wrong picture and a figure nobody asked about is redrawn while the one that
  had to change still shows the old numbers; read "none" or "N/A" as an
  instruction and that word is painted into the figure; lose the reference
  picture or the keep-it-the-same rules and the reply is a fresh drawing of
  roughly the same thing in a different style; and let a failed redraw go quiet
  and the question's wording and its figure disagree with nothing on any screen
  to say so.
- After touching **🎙️ transcription** (`AI_TRANSCRIBE_MODEL`,
  `transcribeAudio`, `_transcribeModelGet`, `_transcribeClean`,
  `TRANSCRIBE_PROMPT`, `transcribeRouteNote`, or any mic call site), record
  something and check it comes back. Every failure here is silent in the one
  direction that matters: a call site that goes back to `askGeminiVision`
  still transcribes, so the mic keeps working and quietly stops using the
  speech model — the words are simply a little worse, and nothing anywhere
  says which model wrote them. Lose the fallback and a model id renamed under
  us is a 400 on every recording, which reads as "the mic is broken"; lose the
  down-mark and every recording pays for the same refusal; and send a
  `thinkingConfig` to a speech model and it is a 400 rather than a worse
  answer. The census exemption is the other half: a transcriber grounded in
  the marking standards writes down the answer somebody wanted rather than
  the one that was spoken.
- After touching **📷 a question that came off a photograph** (`SCANNED_SOURCE`,
  `vetIsScanned`, the `scanBadge` in `renderVettingList`, or the CSS order of
  `.vet-card.is-new` / `.is-scan` / `.is-picked`), run
  `node tools/scanned-question-tests.mjs`. One word — `source: "scan"` — is the
  whole contract with `polymathlc/scan`, and every way it goes wrong is silent:
  rename the value and the card still arrives, still renders and still approves,
  it simply stops being purple and stops saying it came off a photograph. A
  scanned question has no diagram and no topic — and the topic is what decides
  the LEVEL here — so a card that looks like every other draft is approved at
  the same speed as one somebody typed and checked. Those three classes weigh
  the same, so only their ORDER in the stylesheet decides which border a ticked
  card shows.
- After touching **the siege squad** (`EMS_SQUAD_PER_ROLE`, `emsSquadClean`,
  `emsSquadDefault`, `emsSquadSaved`, `emsSquadStore`, `emsRenderDeck`'s squad
  read, or the `squad` field in `tcgHydrateState`'s `siege` literal), run
  `node tools/siege-squad-tests.mjs`. Every failure is silent and lands on a
  student mid-game: lose the per-role cap and a squad is eighteen attackers and
  no medic, lose the ownership test and a merged-away unit sits on the bench
  costing mana and deploying nothing, and lose either the deck read or the save
  field and the pick screen is decoration — the choice is made, confirmed, and
  then ignored by the battlefield or forgotten by the next run. An EMPTY squad
  is the worst of them: the deck column is the only way to deploy anything, so
  the game renders perfectly and cannot be played.
- After touching **the card game's art store** (`TCG_ART_DOC`,
  `TCG_ART_DOC_LEGACY`, `tcgLoadArt`, `_tcgArtStore`, `tcgResetAllArt`,
  `resetTcgArt`, `tcgArtAdoptLegacy`, `tcgRepairArtBackgrounds`), run
  `node tools/art-store-tests.mjs`. This is the one that has already cost real
  work: put the literal `'tcgArt'` back in any read or write and this app is
  silently sharing the Science app's art map again, overwriting Realm of Embers
  card by card with nothing on any screen to say so — and one blunt
  `setDoc({ overrides: {} })` then wipes both games in a single press. The
  harness also pins that the legacy document is never written, that a failed
  read cannot be mistaken for an empty store, and that uploads stay in
  `mathImages/`.
- After touching **the Student Usage Tracker** (`USAGE_MODES`, `usageMode`,
  `sutNormalise`, `sutStamp`, `sutPerfMode`, `sutVerdict`, `sutVisible`,
  `sutByMode`, `sutExportCsv`), **`ATTEMPTS_COL` / `ATTEMPTS_COL_LEGACY` /
  `sutLegacyGameRows` / `logGameAttempt`**, or the `via` / `practiceMode`
  fields the Cloud Function stamps on an attempt, run
  `node tools/usage-tracker-tests.mjs`. Every
  failure here is silent and a teacher acts on it: drop either source and a
  pupil's work disappears with nothing on screen to say a source is missing
  (which is the bug this feature fixes — three game modes were writing to a
  collection nothing read), measure the gap inside one source and rapid-fire
  answering is under-reported exactly where it is most likely, and let a
  recomputed credit overrule the marker's own verdict and the tracker
  contradicts the pupil's result screen about the same attempt. And put a
  literal `questionAttempts` back anywhere and this dashboard is listing the
  SCIENCE app's game answers as Nova Protocol ones, on a page that renders,
  filters and exports perfectly.
- After touching **✍️ AI complete** (`completeBtnHtml`, `_aicTrimEcho`,
  `_aicJoin`, `_aicUnquote`, `_aicWords`, `_aicAppendInto`, `_aicPrompt`, or
  ✨ Improve's `complete-btn` guard), run `node tools/ai-complete-tests.mjs`.
  Every failure is silent and lands in the middle of writing somebody was part
  way through: trim too eagerly and the real continuation is thrown away or
  starts halfway through a word, too timidly and the author's own opening is in
  the box twice, and lose ✨ Improve's guard and one press of ✍️ AI complete also
  runs the button that REWRITES the box.
- After touching **the clone stamp's live preview** (`_annotClonePeekSrc`,
  `_annotUpdateClonePeek`, `ANNOT_PEEK_MIN`, `_annotUpdateBrushRing`), run
  `node tools/clone-preview-tests.mjs`. A preview that does not appear is
  obvious the first time anyone picks the tool; a preview centred on the WRONG
  source point looks exactly like a working one and aims every stamp a little
  way off — which is worse than the pin-and-guess it replaced.
- After touching **the printed answer fields or the working-space sizing**
  (`wsQuestionParts`, `wsAnswerBlankHtml`, `wsBodyEstimateMm`,
  `wsAnswerRowsMm`, `wsWorkingSpaceMm`, `wsHeadEstimateMm`,
  `wsEffectiveImgMm`, `WS_BODY_LINE_MM`, `WS_IMG_MIN_MM`), run
  `node tools/worksheet-answer-fields-tests.mjs`. Every half fails silently:
  a working area sized past what the page has left strands the answer line
  alone on the next page, a part reader that is a shade too greedy prints
  three answer fields on a question with one, and forgetting that the sheet
  header sits above question 1 spills the FIRST question of every sheet while
  every other question looks perfect.
- After touching **the answer key cross-check** (`akcCompare`,
  `akcAnswersAgree`, `akcAskEngine`, `akcPrompt`, `akcRecentQuestions`) **or
  the shared `AI_ENGINE_STORE` slot names**, run
  `node tools/answer-key-check-tests.mjs`. Every failure here looks like a
  working report: a loose agreement test turns the whole run green and
  certifies wrong keys, a reversed comparison tells the teacher to change a
  correct one, and a Gemini call that quietly went through ChatGPT is two
  columns of the same model agreeing with itself.
- After touching **the preview's editable header** (`wsHeadFieldHtml`,
  `wsHeaderEditScript`, `wsPreviewHeaderSave`, `wsHeaderOrgOf`), run
  `node tools/worksheet-header-tests.mjs`. It fails silently in both
  directions: an editable header on somebody else's sheet is a field that looks
  saveable and is not, and a field name that drifts between the cover and the
  header prints two different titles on one document.
- After touching **the crop's pixel passes** (`_inkThreshold`, `INK_RATIO`,
  `_expandRectToWhitespace`, `_trimEdgeTextLines`, **`_trimBlankEdges`**,
  `EDGE_INK_MIN` / `EDGE_INK_FRAC` / `EDGE_SPECK_RUN`, `MAXRUN_FRAC`, `RUNS_MIN`,
  `RULE_FRAC`, `RULE_GROUPS`, `cropBox2dFromImage`), run
  **`node tools/crop-tighten-tests.mjs`** and check a crop of a
  photographed page as well as of a screenshot. Every failure here is silent and
  the question is still built: a fixed ink level is right on a screenshot and
  reads a whole PHOTOGRAPH as ink, so both passes find one band and stand down on
  every phone picture ⚡ Rapid add takes — the crop back to whatever rectangle the
  model drew, with nothing on screen to say so. In the other direction a trimmer
  that cannot see a long stroke takes the top row off a table, the axis labels off
  a graph and the caption off the picture it names, and all three look like a
  perfectly successful crop. And unlike the three language portals there is no AI
  refine pass behind these here, so a pass that stands down leaves nothing at all.
  Take the pull-in back to VERTICAL only — or put a
  second copy of it back at the foot of `_trimEdgeTextLines` — and every figure
  in the app sits in a band of blank paper again, which is the fault v1.66.0
  fixed and which nothing on any screen reports; run the sentence trim BEFORE
  the sides are in and its width fractions describe the paper rather than the
  figure, so a line of question wording rides along on the picture; drop the
  speck guard and one dust mote or one JPEG ring stops the pull-in dead on
  exactly the photographs it exists for; and crop blank paper instead of
  returning `null` and a white rectangle is filed looking exactly like a figure
  nobody has cropped yet. The same block is in `polymathlc/cer`, `polymathlc/english` and
  `polymathlc/chinese` — ship a change to all four together.
- After editing `index.html`, validate the module: extract the
  `<script type="module">` body to a `.mjs` file and run `node --check` on it.
- After touching **the subject switcher** or **⚡ Rapid add's batch level**, run
  `node tools/subject-level-tests.mjs`. It is the only harness in this repo and
  it reads the module out of `index.html` as text. Both failures are silent: a
  url pointing at the wrong folder does not error, it loads the WRONG subject's
  app (and `../science/` is a 404 — the folder is `cer`), while an absolute url
  is the same failure delayed until the centre moves domain. On the level side,
  `qLevelCeiling` takes the MAX over `q.level` and every objective tag, so a
  question stamped P5 that keeps one P6 objective is a P6 question wearing a P5
  badge. It also parses the MARKUP and pins that `#subjectSwitch` and
  `#appVersion` are direct children of `<body>`: the switcher shipped nested
  inside the `display:none` lore-book overlay and stayed invisible for nine
  minor versions while every other case in this harness passed.
- After touching **the vetting list's bulk delete** (`_vetSelected`,
  `vetDeleteMany`, `vetPruneSelection`, `vetRenderBulkBar`, `vetDeleteAll`,
  `vetDeleteSelected`), run `node tools/vetting-bulk-delete-tests.mjs`. One
  press can clear the whole list, and the guarantee that makes that safe — the
  bin copy written and awaited BEFORE the vetting doc is deleted, filed as
  coming from vetting so Restore puts it back there — fails silently in every
  direction. Reverse the order and a failed write has destroyed the question;
  file it as coming from the bank and an undo serves an unchecked draft to
  students.
- After touching **the duplicate warning** (`_dupFind`, `_vetSim`,
  `_vetTokens`, `_vetTagDuplicate`, `checkEditorDuplicate`, `dupWatchKick`,
  `DUP_MIN_SIM`), run `node tools/duplicate-warning-tests.mjs`. It fails
  silently in both directions and the app works perfectly either way: too tight
  and it never fires, too loose and it fires on every save — which makes it a
  warning nobody reads, and the real duplicate goes through behind it. The
  harness pins both, plus the title and the options counting, and the vetting
  list being searched at all.
- Commit messages and pushed artifacts must not contain the model identifier.


## Interface Studio (2026-09-10)

See `docs/interface-studio.md`. The user approved the arcade interface as
permanent on 2026-09-14. Apply it immediately to every signed-in role without
a release flag, preview banner or rollback controls. Preserve auth cleanup,
subject-specific motion preferences, reduced motion and the screen-only CSS
scope. Run `node tools/interface-studio-tests.mjs` when changing the interface.