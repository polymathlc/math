# Math Rapid Add — v1.78.3

Choose multiple PDFs in Rapid Add. Keep the tab open until every upload says
“Stored online”. Online processing then reads, assembles, checks and saves
questions independently of the browser. Reopen Rapid Add to see progress or
retry remaining pages. Screenshots and browser mode need an open browser tab.

- Maximum 40 MB and 60 pages per PDF. Split larger papers into smaller files.
- Questions spanning several pages stay together, with diagrams and links to
  their source pages. Unclear continuations are flagged for review.
- Online imports protect figure labels, remove separate surrounding wording
  and tighten blank margins using the same pixel passes as screenshot imports.
  Blank or unusable selections keep the source page and show the existing
  whole-page warning so the figure remains available for manual cropping.
- Pictures stay between their corresponding text and lettered parts when the
  reader returns a complete ordered layout. An incomplete layout keeps all
  wording and pictures and asks you to check their placement against the source.
- Screenshot, Build with AI and Custom Paper imports also preserve multiple
  figures in reading order, with each figure taken from its own source image.
  Existing saved questions are not automatically rewritten. The online crop
  changes apply to newly processed pages after the PDF worker is deployed.
- Your level, release date, generation guidance, automatic syllabus filing
  and answer-check choices are captured when you queue each PDF.
- Questions go to Math's Vetting list and still need your approval before
  reaching students.
- Interrupted uploads can resume when you select the same file again on the
  same browser. Failed online jobs offer “Retry remaining pages”.
- Original files are retained for import recovery.
- The answer check flags potential problems. Errors never appear green, and
  editing a checked answer makes its previous check out of date.
- Hover over the eye in Vetting to see the question and answer key using
  Math's PDF export layout. Keyboard focus also previews; click opens the
  full export. The preview panel includes an Edit button.

Online processing becomes available after its deployment succeeds. If the
online option is unavailable, browser mode remains usable: keep the tab open.

The deployment helper supplies missing nonsecret model parameters from the
worker's declared defaults so unattended deployment does not prompt for them.
Existing values in `functions/.env` or `functions/.env.mathgen--app` are kept.
API keys continue to come from Secret Manager.

The worker defaults to GPT 6.3 Astra (`gpt-6.3-astra`) for page reading and thinking,
then tries Gemini and Kimi if an earlier provider fails. Kimi uses the optional
`MOONSHOT_API_KEY` secret and reads rendered page images. The deployment helper
creates an empty placeholder only when that secret has never been configured;
it keeps existing keys and deliberate model overrides.

Unattended deployment acknowledges the dispatcher's existing retry policy and
targets only the seven named Math importer functions. Before deployment, it
checks the source and deployed function inventory for missing exports, name
collisions or migrations. The shared artifact repository must already have a
cleanup policy or an explicit cleanup opt-out; this deployment does not choose
a retention policy for the other apps.

After activation, try two small PDFs, including a question spanning pages.
Wait for both upload confirmations, close the browser, then reopen Math and
check the completed jobs, diagrams and answers in Vetting.

## Development checks

```sh
npm ci --prefix rapid-import/functions
npm test --prefix rapid-import/functions
node --test tools/diagram-placement-tests.mjs
node tools/crop-tighten-tests.mjs
node tools/rapid-pdf-tests.mjs
node tools/rapid-cloud-tests.mjs
node tools/vetting-export-hover-tests.mjs
node tools/scheduled-release-tests.mjs
node tools/worksheet-answer-fields-tests.mjs
node tools/worksheet-header-tests.mjs
```

Worker tests render real PDFs while mocking external services. They verify
multi-page grouping, picture order, mixed successful and fallback crops,
duplicate retries, incomplete uploads and access checks. Canvas fixtures also
cover label preservation, tables, prose removal and photographed paper.
They do not establish that production deployment and provider access work;
the signed-in import check above is still needed.