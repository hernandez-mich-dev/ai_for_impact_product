/* ================================================================
   Runs the petitioner checker over eval/petitions.js and scores it.

     node eval/run.mjs            print the summary
     node eval/run.mjs --write    also write eval/results.md

   It calls the same evaluate() the page calls, and reads the messages
   the user would see. Nothing here changes the product.
   ================================================================ */
import { writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as rules from "../src/rules.js";
import { MESSAGES } from "../src/content.js";
const { evaluate } = rules;
// --boxed scores the guided-form design: the filer types each incident into its own box,
// so the whole box is one incident and nothing in it is set aside as background.
const boxed = process.argv.includes("--boxed");
function evaluateBox(form, text){
  const r = evaluate({ ...form, draft: text });
  const inc = { sentences: [], timeLevel: 0, timePhrase: "", place: "", hasAct: false, vagueWords: [], secondhand: "", repeated: "", highlights: [] };
  for (const c of [...r.incidents, ...r.background]){
    inc.sentences.push(...c.sentences);
    if (c.timeLevel > inc.timeLevel){ inc.timeLevel = c.timeLevel; inc.timePhrase = c.timePhrase; }
    if (!inc.place && c.place) inc.place = c.place;
    if (c.hasAct) inc.hasAct = true;
    for (const w of c.vagueWords) if (!inc.vagueWords.includes(w)) inc.vagueWords.push(w);
    if (!inc.secondhand && c.secondhand) inc.secondhand = c.secondhand;
    if (!inc.repeated && c.repeated) inc.repeated = c.repeated;
  }
  inc.text = inc.sentences.join(" ");
  return { incidents: [inc], background: [], perIncident: [{ inc, flags: rules.incidentFlags(inc, 1) }] };
}
// --set holdout scores eval/holdout.js instead of eval/petitions.js
const setName = process.argv.includes("--set") ? process.argv[process.argv.indexOf("--set") + 1] : "petitions";
const { PETITIONS } = await import(`./${setName}.js`);

const here = dirname(fileURLToPath(import.meta.url));

/* ---- Recognise a message by its template in content.js, so the
        scoring keeps working when the wording is edited. ---- */
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NUM = "\u0001", PHRASE = "\u0002";
const matcher = text => new RegExp("^" + esc(text).replaceAll(NUM, "\\d+").replaceAll(PHRASE, ".+?") + "$");
const TEMPLATES = [];
for (const [key, fn] of Object.entries(MESSAGES)){
  if (key.startsWith("photo")) continue;
  const variants = key === "stalkingFew" ? [fn(0), fn(1)] : [fn(NUM, PHRASE)];
  for (const m of variants) TEMPLATES.push({ key, kind: m.kind, rx: matcher(m.text) });
}
const keyOf = msg => (TEMPLATES.find(t => t.rx.test(msg.text)) || { key: "unknown" }).key;

/* ---- What each label should produce ---- */
const FAMILY = {
  noTime: "time", vagueTime: "time", approxTime: "time",
  noPlace: "place",
  vagueActsOnly: "acts", noActs: "acts", vagueWords: "acts",
  secondhand: "secondhand",
  repeated: "repeated"
};
const KIND = Object.fromEntries(TEMPLATES.map(t => [t.key, t.kind]));
const FAMILIES = ["time", "place", "acts", "secondhand", "repeated"];
function expected(label){
  return {
    time: { none: "noTime", vague: "vagueTime", approx: "approxTime" }[label.time] || null,
    place: label.place ? null : "noPlace",
    acts: { general: "vagueActsOnly", mixed: "vagueWords" }[label.acts] || null,
    secondhand: label.secondhand ? "secondhand" : null,
    repeated: label.repeated ? "repeated" : null
  };
}
const RANK = { gap: 2, question: 1 };

/* ---- Score ---- */
const tally = Object.fromEntries(FAMILIES.map(f => [f, { gapExpected: 0, gapCaught: 0, gapAsQuestion: 0, gapMissed: 0, qExpected: 0, qCaught: 0, qAsGap: 0, qMissed: 0, clearExpected: 0, falseGap: 0, falseQuestion: 0 }]));
const rows = [];
let trueIncidents = 0, unrecognised = 0, falseIncidents = 0, countRight = 0, silentAllClear = 0, formChecks = 0, formRight = 0;

for (const p of PETITIONS){
  const form = { ...p.form, bases: new Set(p.form.bases) };
  const draft = p.parts.map(x => x.text).join("\n\n");
  const whole = evaluate({ ...form, draft });
  const problems = [];

  let wantCount = 0;
  for (const part of p.parts){
    // Incidents never span paragraphs, so each paragraph can be checked on its own.
    // Background has its own question in a guided form, so it is never typed into an incident box.
    if (boxed && !part.incident) continue;
    const r = boxed ? evaluateBox(form, part.text) : evaluate({ ...form, draft: part.text });
    if (!part.incident){
      if (r.incidents.length){ falseIncidents += r.incidents.length; problems.push("background read as an incident"); }
      continue;
    }
    const n = part.incident.count || 1;
    wantCount += n; trueIncidents += n;
    const want = expected(part.incident);
    const got = Object.fromEntries(FAMILIES.map(f => [f, null]));
    for (const pi of r.perIncident) for (const m of pi.flags){
      const k = keyOf(m), fam = FAMILY[k];
      if (fam && (!got[fam] || RANK[KIND[k]] > RANK[KIND[got[fam]]])) got[fam] = k;
    }
    if (!r.incidents.length){ unrecognised += n; problems.push("not read as an incident"); }
    for (const f of FAMILIES){
      const t = tally[f], w = want[f], g = got[f];
      const wk = w && KIND[w], gk = g && KIND[g];
      if (wk === "gap"){
        t.gapExpected++;
        if (gk === "gap") t.gapCaught++;
        else if (gk === "question"){ t.gapAsQuestion++; problems.push(`${f}: gap raised only as a question`); }
        else { t.gapMissed++; problems.push(`${f}: gap missed`); }
      } else if (wk === "question"){
        t.qExpected++;
        if (gk === "question") t.qCaught++;
        else if (gk === "gap"){ t.qAsGap++; problems.push(`${f}: question raised as a gap`); }
        else { t.qMissed++; problems.push(`${f}: question missed`); }
      } else {
        t.clearExpected++;
        if (gk === "gap"){ t.falseGap++; problems.push(`${f}: false gap`); }
        else if (gk === "question"){ t.falseQuestion++; problems.push(`${f}: unneeded question`); }
      }
    }
  }

  if (boxed) countRight++; // the form, not the checker, counts the boxes
  else if (whole.incidents.length === wantCount) countRight++;
  else problems.push(`counted ${whole.incidents.length} incident(s), draft has ${wantCount}`);

  // An unread incident is worst when the report does not say anything went unread.
  const unreadHere = !boxed && p.parts.some(x => x.incident && !evaluate({ ...form, draft: x.text }).incidents.length);
  let warned;
  if (rules.summarize){ const s = rules.summarize(whole); warned = s.state === "notEnglish" || s.state === "noIncident" || whole.background.length > 0; }
  else { const shown = [...whole.petition, ...whole.respondent, ...whole.perIncident.flatMap(x => x.flags)]; warned = shown.some(m => m.kind === "gap" || m.kind === "question"); }
  if (unreadHere && !warned){ silentAllClear++; problems.push("an incident was not read and the summary does not say so"); }

  for (const [field, list] of [["petition", whole.petition], ["respondent", whole.respondent]]){
    if (!p[field]) continue;
    formChecks++;
    const got = list.map(keyOf).sort().join(","), want = [...p[field]].sort().join(",");
    if (got === want) formRight++; else problems.push(`${field} messages: got ${got || "none"}, expected ${want}`);
  }
  rows.push({ id: p.id, group: p.group, note: p.note, problems });
}

/* ---- Report ---- */
const sum = k => FAMILIES.reduce((a, f) => a + tally[f][k], 0);
const pct = (a, b) => b ? `${Math.round(100 * a / b)}%` : "n/a";
const frac = (a, b) => `${a} of ${b} (${pct(a, b)})`;
const controls = rows.filter(r => r.group === "control");
const controlsFalseGap = controls.filter(r => r.problems.some(x => x.includes("false gap"))).length;
const controlsClean = controls.filter(r => !r.problems.length).length;

let commit = "unknown";
try { commit = execSync("git rev-parse --short HEAD", { cwd: here }).toString().trim(); } catch {}

const lines = [];
lines.push(`# Petition check: evaluation results`, ``);
lines.push(`Generated by \`node eval/run.mjs --write\` on ${new Date().toISOString().slice(0, 10)}, code at commit ${commit}.`);
if (boxed) lines.push(`Mode: one box per incident (--boxed). Incident counts and unread incidents do not apply.`);
lines.push(`Set: eval/${setName}.js. ${PETITIONS.length} fictional petitions, ${trueIncidents} incidents. See eval/README.md for how they were written and labelled.`, ``);
lines.push(`## Headline`, ``);
lines.push(`| Measure | Result |`, `| --- | --- |`);
lines.push(`| Seeded gaps flagged as a gap (target: 90%) | ${frac(sum("gapCaught"), sum("gapExpected"))} |`);
lines.push(`| Seeded gaps raised only as a question | ${sum("gapAsQuestion")} |`);
lines.push(`| Seeded gaps missed | ${sum("gapMissed")} |`);
lines.push(`| Expected questions asked | ${frac(sum("qCaught"), sum("qExpected"))} |`);
lines.push(`| Complete control petitions with no problem at all | ${frac(controlsClean, controls.length)} |`);
lines.push(`| Complete control petitions given a false gap | ${frac(controlsFalseGap, controls.length)} |`);
lines.push(`| False gaps, out of all checks where nothing was missing | ${frac(sum("falseGap"), sum("clearExpected"))} |`);
lines.push(`| Petitions with the right number of incidents | ${frac(countRight, PETITIONS.length)} |`);
lines.push(`| Real incidents not read as incidents | ${frac(unrecognised, trueIncidents)} |`);
lines.push(`| Petitions where an incident went unread and the summary did not say so | ${silentAllClear} |`);
lines.push(`| Form rules (basis, relationship, stalking count, respondent details) | ${frac(formRight, formChecks)} |`, ``);
lines.push(`## By check`, ``);
lines.push(`| Check | Gaps flagged | As question only | Missed | Questions asked | False gaps | Unneeded questions |`, `| --- | --- | --- | --- | --- | --- | --- |`);
for (const f of FAMILIES){
  const t = tally[f];
  lines.push(`| ${f} | ${t.gapExpected ? `${t.gapCaught} of ${t.gapExpected}` : "n/a"} | ${t.gapAsQuestion} | ${t.gapMissed} | ${t.qExpected ? `${t.qCaught} of ${t.qExpected}` : "n/a"} | ${t.falseGap} | ${t.falseQuestion} |`);
}
lines.push(``, `## Petitions with a problem`, ``);
lines.push(`| Id | Group | What it tests | What went wrong |`, `| --- | --- | --- | --- |`);
for (const r of rows.filter(r => r.problems.length)) lines.push(`| ${r.id} | ${r.group} | ${r.note} | ${r.problems.join("; ")} |`);
lines.push(``, `Petitions with no problem: ${rows.filter(r => !r.problems.length).map(r => r.id).join(", ")}.`, ``);

const report = lines.join("\n");
console.log(report);
if (process.argv.includes("--write")){
  const out = setName === "petitions" ? "results.md" : `results-${setName}.md`;
  writeFileSync(join(here, out), report);
  console.log(`\nWrote eval/${out}`);
}
