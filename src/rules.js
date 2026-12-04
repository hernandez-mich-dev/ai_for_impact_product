import { MESSAGES, SUMMARY } from "./content.js";
import { extractIncidents, looksEnglish } from "./extract.js";

/* ================================================================
   Step 4: deterministic rule checks.
   No DOM access here. evaluate() takes a plain form object:
   { bases: Set<"dv"|"stalking"|"harassment"|"sex">, relationship, dob, ssn, draft }
   ================================================================ */
export function incidentFlags(inc, n){
  const f = [];
  if (inc.timeLevel === 0) f.push(MESSAGES.noTime(n));
  else if (inc.timeLevel === 1) f.push(MESSAGES.vagueTime(n, inc.timePhrase));
  else if (inc.timeLevel === 2) f.push(MESSAGES.approxTime(n, inc.timePhrase));
  if (!inc.place) f.push(MESSAGES.noPlace(n));
  if (!inc.hasAct && inc.vagueWords.length) f.push(MESSAGES.vagueActsOnly(n, inc.vagueWords[0]));
  else if (!inc.hasAct) f.push(MESSAGES.noActs(n));
  else if (inc.vagueWords.length) f.push(MESSAGES.vagueWords(n, inc.vagueWords[0]));
  if (inc.secondhand) f.push(MESSAGES.secondhand(n));
  if (inc.repeated) f.push(MESSAGES.repeated(n, inc.repeated));
  if (!f.length) f.push(MESSAGES.incidentOk(n));
  return f;
}

export function evaluate(form){
  const { incidents, background } = extractIncidents(form.draft);
  const petition = [], respondent = [];
  if (!form.bases.size) petition.push(MESSAGES.noBasis());
  if (form.bases.has("dv")){
    if (!form.relationship) petition.push(MESSAGES.relMissing());
    else if (form.relationship === "none") petition.push(MESSAGES.relNone());
    else petition.push(MESSAGES.relOk());
  }
  if (form.bases.size === 1 && form.bases.has("harassment")) petition.push(MESSAGES.harassmentOnly());
  const english = looksEnglish(form.draft);
  // The stalking count comes from the draft, so it is only stated for a draft the checker could read.
  if (form.bases.has("stalking") && english){
    petition.push(incidents.length < 2 ? MESSAGES.stalkingFew(incidents.length) : MESSAGES.stalkingOk(incidents.length));
  }
  if (form.dob === "yes" || form.ssn === "yes") respondent.push(MESSAGES.respondentOk());
  else if (form.dob === "no" && form.ssn === "no") respondent.push(MESSAGES.respondentId());
  const perIncident = incidents.map((inc, i) => ({ inc, flags: incidentFlags(inc, i + 1) }));
  return { incidents, background, petition, respondent, perIncident, english };
}

/* ================================================================
   The sentence at the top of the report. state is one of:
     "notEnglish"  the draft could not be read at all
     "noIncident"  no incident was read, so nothing was checked
     "flagged"     at least one gap or question
     "allClear"    incidents were read and nothing was raised
   allClear is the only state that says nothing stood out, and it
   needs at least one incident that was actually read.
   ================================================================ */
export function summarize(r){
  const all = [...r.petition, ...r.respondent, ...r.perIncident.flatMap(x => x.flags)];
  const gaps = all.filter(m => m.kind === "gap").length;
  const qs = all.filter(m => m.kind === "question").length;
  const n = r.incidents.length;
  if (r.english === false) return { state: "notEnglish", text: SUMMARY.notEnglish(), gaps, qs };
  if (!n) return { state: "noIncident", text: SUMMARY.noIncident() + (gaps || qs ? SUMMARY.alsoFlagged(gaps, qs) : ""), gaps, qs };
  const unread = r.background.length ? SUMMARY.unread(r.background.length) : "";
  if (gaps || qs) return { state: "flagged", text: SUMMARY.flagged(n, gaps, qs) + unread, gaps, qs };
  return { state: "allClear", text: SUMMARY.allClear(n) + unread, gaps, qs };
}
