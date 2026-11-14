import { MESSAGES } from "./content.js";
import { extractIncidents } from "./extract.js";

/* ================================================================
   Step 4: deterministic rule checks.
   No DOM access here. evaluate() takes a plain form object:
   { bases: Set<"dv"|"stalking"|"harassment"|"sex">, relationship, dob, ssn, draft }
   Every flag gets a key: the message name, plus the incident number for
   incident flags ("noTime:2"). Keys let the report say what changed between
   checks and let the test set say which problem a flag stands for.
   ================================================================ */
const pet = (name, ...args) => ({ key: name, ...MESSAGES[name](...args) });
const at = (name, n, ...args) => ({ key: `${name}:${n}`, ...MESSAGES[name](n, ...args) });

export function incidentFlags(inc, n){
  const f = [];
  if (inc.timeLevel === 0) f.push(at("noTime", n));
  else if (inc.timeLevel === 1) f.push(at("vagueTime", n, inc.timePhrase));
  else if (inc.timeLevel === 2) f.push(at("approxTime", n, inc.timePhrase));
  if (!inc.place) f.push(at("noPlace", n));
  if (!inc.hasAct && inc.vagueWords.length) f.push(at("vagueActsOnly", n, inc.vagueWords[0]));
  else if (!inc.hasAct) f.push(at("noActs", n));
  else if (inc.vagueWords.length) f.push(at("vagueWords", n, inc.vagueWords[0]));
  if (inc.secondhand) f.push(at("secondhand", n));
  if (inc.repeated) f.push(at("repeated", n, inc.repeated));
  if (!f.length) f.push(at("incidentOk", n));
  return f;
}

export function evaluate(form){
  const { incidents, background } = extractIncidents(form.draft);
  const petition = [], respondent = [];
  if (!form.bases.size) petition.push(pet("noBasis"));
  if (form.bases.has("dv")){
    if (!form.relationship) petition.push(pet("relMissing"));
    else if (form.relationship === "none") petition.push(pet("relNone"));
    else petition.push(pet("relOk"));
  }
  if (form.bases.size === 1 && form.bases.has("harassment")) petition.push(pet("harassmentOnly"));
  if (form.bases.has("stalking")){
    petition.push(incidents.length < 2 ? pet("stalkingFew", incidents.length) : pet("stalkingOk", incidents.length));
  }
  if (form.dob === "yes" || form.ssn === "yes") respondent.push(pet("respondentOk"));
  else if (form.dob === "no" && form.ssn === "no") respondent.push(pet("respondentId"));
  const perIncident = incidents.map((inc, i) => ({ inc, flags: incidentFlags(inc, i + 1) }));
  return { incidents, background, petition, respondent, perIncident };
}

/* Flags that point at something to look at (gaps and questions), across the report. */
export function issues(r){
  return [...r.petition, ...r.respondent, ...r.perIncident.flatMap(x => x.flags)]
    .filter(m => m.kind === "gap" || m.kind === "question");
}
