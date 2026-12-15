# Petition Check: Indiana Protection Orders

A pre-submission checker for Indiana protection order petitions. A self-filer pastes the "what happened" part of their draft and gets a plain-language report of facts the court looks for that may be missing, based on the reasons the court itself publishes for denying emergency (ex parte) orders. It also prepares evidence photos for upload by shrinking them and stripping location data.

Built by Team 10 for AI for Impact (CS 4535 / CS 6983), Fall 2026. Client: Indiana Supreme Court, Office of Judicial Administration.

**Live prototype: https://petition-checker.vercel.app**

The repo holds two prototypes that share the same incident extractor:

| Page | Who it's for | Local URL |
| ---- | ------------ | --------- |
| Petition check | Petitioners, before they file | http://localhost:5173/ |
| Petition triage | Clerks and judges reviewing filed petitions | http://localhost:5173/court/ |

Switch between the two with the **For petitioners | For court staff** tabs at the top of either page. Live: https://petition-checker.vercel.app/court/

**Look and feel.** Headings use EB Garamond, the serif of court documents and legal print; body text and controls use Lato, which stays clear at small sizes on phones. Both come from the team's shortlist of professional fonts. Deep navy is the brand color, red is reserved for Exit and urgent items, and the four kinds of result (possible gap, question, good to know, looks complete) differ by icon and label as well as color.

> Prototype for course review. It gives legal information, not legal advice, and does not file anything. All example petitions are fictional.

## Quick start

You need [Node.js](https://nodejs.org/) **20.19+ or 22.12+** (the LTS installer is fine). Check with `node -v`.

```bash
git clone https://github.com/hernandez-mich-dev/ai_for_impact_product.git
cd ai_for_impact_product
npm install
npm run dev
```

The app opens at http://localhost:5173. Edits to files in `src/` reload the page automatically.

To try it quickly, use the **Vague draft** and **Detailed draft** buttons near the top of the page. They put the fictional persona petitions from the journey map into step 3; steps 1 and 2 and "Check my draft" are still up to you.

| Command           | What it does                                       |
| ----------------- | -------------------------------------------------- |
| `npm run dev`     | Start the local dev server with live reload        |
| `npm run build`   | Build a static site into `dist/`                   |
| `npm run preview` | Serve the built `dist/` folder to check the build  |
| `npm run eval`    | Score the checker on the fictional test petitions  |
| `npm run deploy`  | Deploy to production on Vercel                     |

## Deploying

The live site is hosted on Vercel, which detects Vite and runs `vite build` itself, so there is nothing to configure.

```bash
npx vercel login   # once per machine
npm run deploy     # runs vercel --prod
```

The `petition-checker` project lives on Vashistha's Vercel account, so only that account can deploy to https://petition-checker.vercel.app. Ask Vashistha to deploy, or to add you to the Vercel project. If you run `npm run deploy` from your own account, Vercel creates a separate project with its own URL instead of updating the shared one.

The build output is plain static files, so `dist/` can also be hosted anywhere else (GitHub Pages, Netlify, a university server) with no backend.

## The problem

People asking Indiana courts for a protection order often submit petitions that lack the facts the law requires: one incident where stalking needs two, descriptions with no date or place, or events they only heard about from someone else. Judges then deny emergency orders that might otherwise have been granted, and the petitioner, who may still be in danger, has to start over.

Allen County prevents many of these denials with a protective order specialist who reviews petitions at the counter. Most counties have no such role, and people who e-file late at night from a phone never meet one. This tool gives self-filers that review before they submit through the official [Indiana Protection Order E-filing Service](https://public.courts.in.gov/porefsp).

The full research, persona (Dana Morales), journey map and service blueprint are in [`docs/Team10_Journey_Map_Service_Blueprint.pdf`](docs/Team10_Journey_Map_Service_Blueprint.pdf).

## How it works

Rules decide; nothing generates the text the user sees.

1. **Filing basis.** The user picks domestic violence, stalking, harassment or sex offense. The tool never recommends one.
2. **Respondent details.** Yes or no only: does the user know the respondent's date of birth or Social Security number?
3. **Extract incidents.** The pasted narrative is split into incidents, and each one is read for when, where or how, what was done, and whose account it is.
4. **Rule checks.** Deterministic checks built from the court's published denial reasons run against the incidents.
5. **Ask, don't tell.** Each result is a fixed, pre-reviewed message or question, with a link to its source. Highlighted words show what the checker reacted to.
6. **Fix and check again.** "Show in my draft" on each incident selects that incident's text in the draft box. After each re-check, "Since your last check" says how many flags are no longer flagged, still open and new, and lists the ones that went away. Flags are matched by type and count, so an edit that merges or renumbers incidents doesn't show up as a change.
7. **Photos (optional).** Each photo is redrawn on a canvas and saved as a new JPEG, which drops all metadata including GPS, and is shrunk to fit a chosen size limit while keeping text readable.

### Checks

| Check               | Triggered when                                                                  | Source |
| ------------------- | ------------------------------------------------------------------------------- | ------ |
| Filing basis        | No basis selected                                                               | S1     |
| Relationship fit    | Domestic violence selected, relationship missing or not in the statutory list  | S1     |
| Harassment only     | Harassment is the only basis (needs notice and a hearing first)                 | S1     |
| Stalking incidents  | Stalking selected and fewer than two incidents found                            | S1, S2 |
| Respondent details  | Neither date of birth nor Social Security number known                          | S1     |
| Time                | Incident has no date, only an approximate one, or only a span like "for months" | S1     |
| Place               | Incident names no place and no medium such as text or phone                     | S1     |
| Acts                | No act described, or only general words such as "harassing"                     | S1     |
| Secondhand accounts | Narrative reports what another person saw or said ("my coworker said...")       | S1     |
| Repeated events     | One incident says it happened "twice" or "several times"                        | S1     |
| Evidence files      | Photo over the chosen size limit, or carrying GPS data                          | A, S5  |

Sources: **S1** Indiana Instructions for Petition for Order of Protection (OJA-PO-0102), **S2** client session with Indiana OJA staff and Allen County magistrates (Oct 9, 2026), **S5** Indiana E-filing User Guide, **A** team assumption still to be tested. Full list in the PDF and in the app's "How this checker works" panel.

**Welcome guide.** The first time someone lands on the main page in a browser tab, a welcome pop-up explains the tool, the five steps, privacy, Exit and the crisis lines. It has its own red Exit button, since a pop-up covers the header's. The "i" button ("How to use") in the header reopens it any time. Whether it was already seen is kept in `sessionStorage`, which the browser clears when the tab closes.

**Layout.** The landing page says what the tool is, lists what to have ready ("What you'll need", for the checker and for the petition itself), and starts the tool. The tool is five steps with clickable step tabs and Back / Next buttons, so nothing is one long scroll: 1 Filing basis, 2 Respondent, 3 Your draft, 4 Results, 5 Photos (optional). Each step is its own URL (`#step-1` to `#step-5`), so the browser's Back button moves between steps. "How the checker works" opens as a pop-up that closes with its X button, Esc, or a click outside it.

### Accuracy

`src/testset/cases.js` holds 30 fictional petitions with 38 planted problems taken from the court's denial reasons, plus 8 complete petitions as controls. Each label says what a careful reviewer would flag, not what the checker happens to catch. `npm run eval` prints every case; the reviewer panel in the app runs the same set live.

| Measure | Result |
| ------- | ------ |
| Planted problems caught | 37 of 38 (97%). The proposal's target is 90% |
| Flags that were not planted problems | 8 of 45 (18%) |
| Complete petitions with no flags | 4 of 8 |

These numbers are optimistic: the same set was used to fix two pattern gaps ("texting" and "calling" as mediums, and places after "on" or "of"). A fresh set written by someone who hasn't seen the rules will give a fairer score. Known misses: two events in one sentence, and "my phone" read as a medium instead of a place. Known false flags: "Christmas Eve" treated as an approximate date, "15 calls" in one night read as repeated events, and some places phrased without a preposition ("leave his apartment").

### Guardrails

- **Legal information, not legal advice.** No message says what to claim, which basis to use, or whether the petition will be granted. The "How the checker works" pop-up runs the "should" test from the client session on every message and shows pass or fail.
- **The draft never leaves the browser.** No backend, no cookies, no analytics. Closing the tab erases everything unless saving is on.
- **Saving is opt-in.** Testers asked for a way to save progress while gathering facts. A "Save my progress on this device" switch, off by default, keeps the answers and draft in this browser's local storage (`src/save.js`). Its label warns that anyone using the device could see it. Turning it off, "Delete saved progress", and Exit all remove it. Photos are never saved.
- **Exit.** The red Exit button in the header (or Esc twice) deletes saved progress, clears the page and opens a Google weather search, with no confirmation step so it stays fast in an emergency. The landing page explains this once. Pressing Back returns to a fresh, empty copy of the app; nothing from before is restored. Trade-off: someone pressing Back on the device would see the app's front page, though the visit also shows in the browser's history list either way. An Esc that closes a pop-up doesn't count toward Exit.
- **Location data is stripped from photos**, since the petition and attachments are sent to the respondent.

## Court side: Petition triage (`/court/`)

A review queue for clerks and judges. Each filed petition gets:

- **A summary** assembled from the petitioner's own sentences: relationship, filing basis, number of incidents and date range, and for each incident the date, place and the sentence describing what was done. Nothing is reworded or generated.
- **A priority level** from published domestic violence risk factors:
  - **Urgent:** the text mentions a weapon used or threatened, a threat to kill, or fear of being killed (Lethality Screen questions 1 to 3), or four or more of the screen's other risk factors.
  - **Elevated:** any other Lethality Screen or Danger Assessment factor, such as strangulation, gun access, separation, stalking, forced sex or escalation, or any physical violence, dated or not.
  - **Standard:** none of these found in the text.
- **A complexity level** (Low, Medium or High) from length, number of incidents, filing bases, secondhand accounts, children mentioned and possible gaps, plus an estimated reading time.
- **Possible gaps:** the same published denial reasons the petitioner tool checks.

The suggested order is priority, then ex parte requests (the court can act on these immediately under Ind. Code 34-26-5-9), then simpler petitions first, then oldest. Reviewers can filter by priority, sort by oldest or most complex, move petitions up and down, and mark them reviewed. Each card shows at most four tags and only the most recent incident; the reasons, all incidents and the full text fold open on request.

"For court staff" first opens a short entry screen: in a real deployment this view would sit behind the court's own staff sign-in, which the prototype doesn't have. "Continue to the review queue" opens the queue (`court/#queue`). Every label shows the exact phrase that set it and links its source. The page also runs an outcome-language test: no label may suggest granting or denying.

Guardrails follow the TRI/NCSC court AI principles: AI should never be the final arbiter of a court decision, and risk prediction is a high-risk use that needs a human making the decision. Priority is about reading order only, not a risk assessment, and a petition with no indicators is not a safe petition.

Sources: [Lethality Screen for First Responders](https://www.tdcaa.com/wp-content/uploads/DV-Lethality-Screen-for-First-Responders.pdf) (MNADV), [Danger Assessment](https://www.dangerassessment.org/uploads/pdf/DAEnglish2010.pdf) (Campbell, 2003), [Glass et al. 2008](https://pubmed.ncbi.nlm.nih.gov/17961956/) on strangulation, Ind. Code 34-26-5-9, and [TRI/NCSC Principles and Practices for AI in Courts](https://www.ali.org/sites/default/files/2025-11/NCSC-TRI-Consortium-Principles-and-Practices-for-AI-in-State-Courts.pdf). The sample queue holds eight fictional petitions. "Add a petition" scores any pasted narrative the same way.

## Project structure

```
index.html            Petitioner landing page, the five steps, footer, "How the checker works" pop-up
court/index.html      Court entry screen, review queue, footer, "How triage works" pop-up
src/
  court/
    court.js          Queue state, cards, sorting, reorder and reviewed actions
    triage.js         Summary, priority and complexity rules (no DOM)
    samples.js        Fictional filed petitions
    court.css         Court page styles (builds on styles.css)
  content.js          Sources and every fixed message the user can see
  extract.js          Incident extraction (pattern matching, no DOM)
  rules.js            Rule checks: evaluate(form) returns the flags (no DOM)
  main.js             Steps and routing, form wiring, opt-in saving
  report.js           Renders the results step, "Show in my draft", "Copy this report"
  photos.js           Photo resize, metadata stripping, download and .zip
  safe-exit.js        Exit button and Esc-twice shortcut
  save.js             Opt-in "save my progress on this device"
  dialog.js           Pop-ups: open, close with X, Esc or a click outside
  review-panel.js     "How the checker works" pop-up, advice test, live accuracy
  examples.js         Fictional demo petitions
  util.js             HTML escaping and toast
  styles.css          All styles, light and dark theme
  testset/
    cases.js          Fictional test petitions with labeled problems
    score.js          Scores the checker against them (no DOM)
scripts/eval.mjs      `npm run eval`: prints the score case by case
docs/                 Journey map PDF, testing plan, project context for agents
```

### Working on it

- **Changing what users read:** edit `src/content.js`. Keep messages as requirements or questions. Anything phrased like "you should" fails the advice test in the "How the checker works" pop-up.
- **Adding a check:** add a message in `content.js`, trigger it in `rules.js`, and list it in the `rules` table in `review-panel.js`.
- **Changing triage rules:** danger indicators are the `INDICATORS` list in `src/court/triage.js`; priority, complexity and the suggested order are in `triage()` and `suggestedCompare()` in the same file.
- **Improving extraction:** `extractIncidents()` in `src/extract.js` is the swap point. A language-model extractor can replace it later as long as it returns the same incident shape; the rules don't need to change. Run `npm run eval` before and after any change to see what it catches and what it gets wrong.
- **Adding test petitions:** add cases to `src/testset/cases.js`. Label what a careful reviewer would flag, then run `npm run eval`.

## Prototype limitations

- Incident extraction is pattern matching in the browser, not a language model, so it can miss things that are there or react to things that aren't.
- It reads pasted text only. PDF upload of a draft petition is not built yet.
- The photo size limit is a setting because the E-filing Service's actual upload limit is still unconfirmed. The general e-filing limit is 50 MB per document (S5).
- The relationship list paraphrases Indiana's family or household member definition and still needs checking against S1 and the court's Legal Information vs. Legal Advice guide before any pilot.
- iPhone HEIC photos only open in Safari; other browsers need a screenshot of the photo.

## Team 10

Yash Kava, Michael Hernandez, Prachi Bhavsar, Udit Sen, Leonardo Pivato, Vashistha Ravindra Pandya, Joythish Reddy Evuri

## In an emergency

Call 911. National Domestic Violence Hotline: 1-800-799-7233, or text START to 88788.
