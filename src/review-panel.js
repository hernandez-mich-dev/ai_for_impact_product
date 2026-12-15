import { MESSAGES, SUMMARY, SOURCES } from "./content.js";
import { esc } from "./util.js";

/* ================================================================
   Reviewer panel: rules, sources, and the "should" test (Section 7)
   ================================================================ */
export function buildReviewPanel(){
  // The advice test covers every fixed sentence a filer can see: the per-check messages and the summary sentences.
  const samples = [
    ...Object.entries(MESSAGES).map(([k, fn]) => [k, fn(1, "example")]),
    ...Object.entries(SUMMARY).map(([k, fn]) => [`summary.${k}`, { text: fn(1, 1, 1) }])
  ];
  const banned = /\b(you should|you need to|we recommend|i recommend|you ought to)\b/i;
  const fails = samples.filter(([, m]) => banned.test(m.text));
  const rules = [
    ["Filing basis", "No basis selected", "S1"],
    ["Relationship fit", "Domestic violence selected, relationship missing or not in the list", "S1"],
    ["Harassment only", "Harassment is the only basis", "S1"],
    ["Stalking incidents", "Stalking selected and fewer than two incidents found", "S1, S2"],
    ["Respondent details", "Neither date of birth nor Social Security number known", "S1"],
    ["Time", "Incident has no date, only an approximate one, or only a vague span such as “for months”", "S1"],
    ["Place", "Incident names no place and no medium such as text or phone", "S1"],
    ["Acts", "Incident has no act verb, or relies on general words such as “harassing”", "S1"],
    ["Secondhand accounts", "Narrative reports what another person saw or said (“my coworker said…”)", "S1"],
    ["Repeated events", "One incident says it happened “twice” or “several times”", "S1"],
    ["Evidence files", "Photo over the chosen size limit, or carrying GPS data", "A, S5"]
  ];
  document.getElementById("reviewBody").innerHTML = `
    <p>Petition Check compares your draft with the reasons Indiana courts publish for denying emergency protection orders. Fixed rules decide what to flag, and every message comes from a reviewed list with a link to its source. Nothing you see is written by AI, and nothing you type is sent anywhere.</p>
    <h3>What it checks</h3>
    <div class="tablewrap"><table><thead><tr><th>Check</th><th>Flagged when</th><th>Source</th></tr></thead><tbody>
    ${rules.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}
    </tbody></table></div>
    <h3>Your privacy</h3>
    <ul>
      <li>Your draft is checked in this browser. Nothing is sent, logged or shared.</li>
      <li>Saving is off unless you turn it on. When it’s on, your answers and draft are kept on this device only, until you delete them, turn saving off, or choose Exit. Photos are never saved.</li>
      <li>Exit, or Esc twice, clears the page and opens a weather search. Pressing Back afterwards opens an empty page; nothing from before is restored.</li>
      <li>The welcome guide remembers, for this browser tab only, that you’ve already seen it.</li>
    </ul>
    <h3>Advice test</h3>
    <p>${fails.length ? `<span class="failbadge">${fails.length} of ${samples.length} messages fail</span> ${fails.map(f => esc(f[0])).join(", ")}` : `<span class="passbadge">All ${samples.length} messages pass</span>`} No message may contain “you should” or similar advice phrasing (the test from Janelle O’Malley, S2).</p>
    <h3>Accuracy on fictional test petitions</h3>
    <div id="evalOut" aria-live="polite"><p>Runs when this panel opens.</p></div>
    <h3>What this prototype does differently from the proposal</h3>
    <ul>
      <li>Incident extraction is pattern matching in the browser, not a language model. It can be swapped for model extraction later without changing the rules, because both return the same incident shape.</li>
      <li>It reads pasted text only. PDF upload of a draft petition is not built yet.</li>
      <li>The photo size limit is a setting because the Protection Order E-filing Service limit is still unconfirmed (assumption A). The general e-filing limit is 50 MB per document (S5).</li>
      <li>The relationship list paraphrases Indiana’s family or household member definition. Wording to be checked against S1 and the court’s Legal Information vs. Legal Advice guide before any pilot.</li>
    </ul>
    <h3>Sources</h3>
    <ul>${Object.entries(SOURCES).map(([k, s]) => `<li>${k}. ${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</li>`).join("")}</ul>`;
}

/* The test set is only loaded the first time the pop-up opens. */
export function onReviewOpened(){ if (!runEval.done) runEval(); }

async function runEval(){
  runEval.done = true;
  const out = document.getElementById("evalOut");
  out.innerHTML = `<p>Running the test petitions…</p>`;
  try {
    const { scoreTestSet } = await import("./testset/score.js");
    const s = scoreTestSet();
    const pct = (a, b) => `${Math.round((a / b) * 100)}%`;
    const list = v => v.length ? esc(v.join(", ")) : "none";
    out.innerHTML = `
      <p>${s.seeded} fictional petitions with ${s.planted} planted problems from the court’s denial reasons, plus ${s.controls} complete petitions as controls. Computed live from <code>src/testset/</code>.</p>
      <ul>
        <li>Caught ${s.caught} of ${s.planted} planted problems (${pct(s.caught, s.planted)}). The proposal’s target is 90%.</li>
        <li>${s.extra} of ${s.raised} flags were not planted problems (${pct(s.extra, s.raised)}).</li>
        <li>${s.cleanControls} of ${s.controls} complete petitions came back with no flags.</li>
      </ul>
      <p>The same set was used to fix two pattern gaps, so these numbers are optimistic. A fresh set written by someone else gives a fairer score.</p>
      <details><summary>Every test petition</summary>
        <div class="tablewrap"><table><thead><tr><th>Case</th><th>What it tests</th><th>Missed</th><th>Not planted</th></tr></thead><tbody>
        ${s.rows.map(r => `<tr><td>${r.id}</td><td>${esc(r.note)}</td><td>${list(r.missed)}</td><td>${list(r.extra)}</td></tr>`).join("")}
        </tbody></table></div>
      </details>`;
  } catch (e) {
    runEval.done = false;
    out.innerHTML = `<p>The test set couldn’t run (${esc(e.message)}). Close and reopen this window to try again.</p>`;
  }
}
