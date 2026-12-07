import { FORM_MESSAGES as M } from "./messages.js";

/* ================================================================
   Field checks for the form demo. No DOM access, and the incident
   description is not read (one exception: the form's own phrase "See
   Attachment"). runChecks() takes plain answers and returns fixed messages.

   form = {
     reasons:  ["dv" | "sex" | "stalking" | "harassment"],   Filing Reason
     relGroup: "family" | "nonfamily" | "",                   Relationship
     relLine:  string,       for nonfamily: "stalking" | "sex" | "harassment"
     acts:     [string],     Committed Acts; includes "stalking" | "sex" | "harassment"
     incidents: [{ date, place, details, witnesses: [{ name, self }], files: [string] }],
     household: [{ name, protected }],                         Household Members
     petitioner: string,                                       the filer's name, from the account
     respondent: { name, middle, dob, ssn, address },          Respondent
     relief:   [string]      Relief; "family" is the item that names family or household members
     hearingRelief: [string] the checked relief items that sit under a heading calling for a hearing
   }
   Each result: { id, step, kind, text, src, example?, incident?, also? }
   also: "filing" marks a message that compares a later step with Filing Reason, so the page can
   show it on Filing Reason as well.
   ================================================================ */
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const monthIndex = (word) => MONTHS.indexOf(word.toLowerCase().slice(0, 3));
const fullYear = (y) => (y.length === 2 ? 2000 + +y : +y);
function realDate(y, m, d){
  const dt = new Date(y, m, d);
  return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d ? dt : null;
}

/* The form asks for MM/YYYY or MM/DD/YYYY. Month names are accepted too.
   Returns { kind: "full" | "month" | "none", date } where date is the day,
   or the first of the month for a month-and-year answer. */
export function parseIncidentDate(text){
  // "on or about", "around" and the like are dropped: the form's own label is "(On or about)".
  const s = String(text || "").trim().replace(/\s+/g, " ")
    .replace(/^(?:on or about|on or around|about|around|approx(?:imately)?\.?|circa|early|mid|late|in|on)[ -]/i, "");
  let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))){
    const date = realDate(+m[1], +m[2] - 1, +m[3]);
    return date ? { kind: "full", date } : { kind: "none" };
  }
  if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})$/))){
    const date = realDate(fullYear(m[3]), +m[1] - 1, +m[2]);
    return date ? { kind: "full", date } : { kind: "none" };
  }
  if ((m = s.match(/^(\d{1,2})[/.-](\d{4})$/))){
    return +m[1] >= 1 && +m[1] <= 12 ? { kind: "month", date: new Date(+m[2], +m[1] - 1, 1) } : { kind: "none" };
  }
  if ((m = s.match(/^([A-Za-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})$/)) && monthIndex(m[1]) >= 0){
    const date = realDate(+m[3], monthIndex(m[1]), +m[2]);
    return date ? { kind: "full", date } : { kind: "none" };
  }
  if ((m = s.match(/^(\d{1,2})(?:st|nd|rd|th)? ([A-Za-z]{3,9})\.?,? (\d{4})$/)) && monthIndex(m[2]) >= 0){
    const date = realDate(+m[3], monthIndex(m[2]), +m[1]);
    return date ? { kind: "full", date } : { kind: "none" };
  }
  if ((m = s.match(/^([A-Za-z]{3,9})\.?,? (\d{4})$/)) && monthIndex(m[1]) >= 0){
    return { kind: "month", date: new Date(+m[2], monthIndex(m[1]), 1) };
  }
  return { kind: "none" };
}

// The form's own phrase: a prepared description may be uploaded after typing "See Attachment" in the details box.
// This is the one place the details box is looked at, and only when the box holds little more than
// that phrase ("See Attachment", "see attached statement"). A description that mentions an
// attachment in passing still describes the incident, so it is left alone.
const SEE_ATTACHMENT = /^(?:please )?see (?:the )?attach(?:ment|ments|ed)(?: [a-z0-9]+){0,3}$/;
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
// The six Committed Acts boxes that the court's instructions list under domestic or family violence (PO-0102 p. 2)
const DV_ACTS = { attempt: "attempted physical harm", threat: "threatened physical harm", harm: "caused physical harm", fear: "fear of physical harm", sexual: "forced sexual activity", animal: "animal cruelty" };
const NAMED = { stalking: "Stalking", sex: "A sex offense", harassment: "Repeated acts of harassment" };

export function runChecks(form, today = new Date()){
  const out = [];
  const add = (id, step, msg, incident) => out.push({ id, step, ...msg, ...(incident ? { incident } : {}) });
  // The same message, also shown on Filing Reason: the other half of the pair of answers it compares
  const addBoth = (id, step, msg) => out.push({ id, step, ...msg, also: "filing" });
  const reasons = new Set(form.reasons), acts = new Set(form.acts);
  const incidents = form.incidents || [];
  const nonfamilyLine = form.relGroup === "nonfamily" ? form.relLine : "";
  const stalking = reasons.has("stalking") || acts.has("stalking") || nonfamilyLine === "stalking";
  const harassmentOnly = reasons.size === 1 && reasons.has("harassment");
  const dvOnly = reasons.size === 1 && reasons.has("dv");

  // Filing Reason
  if (harassmentOnly) add("harassmentOnly", "filing", M.harassmentOnly());

  // Respondent: only once a name is entered, so an untouched step says nothing
  const resp = form.respondent || {};
  const has = (v) => !!String(v || "").trim();
  if (has(resp.name)){
    // The name itself. A joining word counts only as a word of its own, so "Anderson" or "Sandy" is not matched.
    const joined = `${resp.name} ${resp.middle || ""}`.match(/(?:^|\s)(and|&|\+)(?=\s|$)|(\/)/i);
    if (joined) add("twoPeople", "respondent", M.twoPeople((joined[1] || joined[2]).toLowerCase()));
    if (has(form.petitioner) && norm(resp.name) === norm(form.petitioner)) add("sameName", "respondent", M.sameName());
    if (!has(resp.dob) && !has(resp.ssn)) add("respondentId", "respondent", M.respondentId());
    // Under 18 on the day of the check, from a full birth date only
    const born = parseIncidentDate(resp.dob);
    if (born.kind === "full" && born.date <= today){
      const eighteenth = new Date(born.date.getFullYear() + 18, born.date.getMonth(), born.date.getDate());
      if (eighteenth > today) add("respondentMinor", "respondent", M.respondentMinor());
    }
    if (!has(resp.address)) add(harassmentOnly ? "harassmentNoAddress" : "noAddress", "respondent", harassmentOnly ? M.harassmentNoAddress() : M.noAddress());
  }

  // Relationship
  const dvNotFamily = dvOnly && form.relGroup === "nonfamily";
  if (dvNotFamily) addBoth("dvNotFamily", "relationship", M.dvNotFamily());
  else if (reasons.has("dv") && form.relGroup === "nonfamily") addBoth("dvAlsoNotFamily", "relationship", M.dvAlsoNotFamily());
  // The line under "not a family or household member" against Filing Reason. Left out when the message
  // above already covers the same two answers, so one pair of answers gets one message.
  if (!dvNotFamily && nonfamilyLine && reasons.size && !reasons.has(nonfamilyLine)){
    addBoth("relNotReason", "relationship", M.relNotReason(NAMED[nonfamilyLine]));
  }

  // Committed Acts: compared with Filing Reason once both steps have answers.
  if (reasons.size && acts.size){
    for (const key of Object.keys(NAMED)){
      if (reasons.has(key) && !acts.has(key)) addBoth("reasonNotAct", "acts", M.reasonNotAct(NAMED[key]));
      if (acts.has(key) && !reasons.has(key)) addBoth("actNotReason", "acts", M.actNotReason(NAMED[key]));
    }
    // Domestic or family violence has no box of its own here. It is compared through its six acts.
    const dvActs = Object.keys(DV_ACTS).filter(k => acts.has(k)).map(k => DV_ACTS[k]);
    if (reasons.has("dv") && !dvActs.length) addBoth("dvNoActs", "acts", M.dvNoActs());
    // The reverse is asked only when the relationship is family or household: a stalking petition
    // against someone else can fairly check "placed me in fear of physical harm".
    if (!reasons.has("dv") && form.relGroup === "family" && dvActs.length){
      const subject = dvActs.length > 2 ? `${dvActs.length} of the boxes checked on the Committed Acts step` : dvActs.join(" and ");
      addBoth("dvActNotReason", "acts", M.dvActNotReason(subject.replace(/^./, c => c.toUpperCase()), dvActs.length > 1));
    }
  }

  // Incident Details: two incidents that look like one, when the number of incidents matters
  const parsed = incidents.map(inc => parseIncidentDate(inc.date));
  const dupes = [];
  if (stalking || harassmentOnly){
    for (let a = 0; a < incidents.length; a++) for (let b = a + 1; b < incidents.length; b++){
      const sameDate = parsed[a].kind !== "none" && parsed[a].kind === parsed[b].kind && +parsed[a].date === +parsed[b].date;
      const sameText = norm(incidents[a].date) && norm(incidents[a].date) === norm(incidents[b].date);
      const samePlace = norm(incidents[a].place) && norm(incidents[a].place) === norm(incidents[b].place);
      if ((sameDate || sameText) && samePlace) dupes.push([a + 1, b + 1]);
    }
  }

  // Incident Details: counts. "Looks complete" is left out while a question asks whether two entries are one event.
  if (stalking){
    if (incidents.length < 2) add("stalkingFew", "incidents", M.stalkingFew(incidents.length));
    else if (!dupes.length) add("stalkingOk", "incidents", M.stalkingOk(incidents.length));
  } else if (harassmentOnly && incidents.length === 1) add("harassmentOne", "incidents", M.harassmentOne());

  // Incident Details: the filer on no witness list at all gets one message in place of one per incident
  // The filer is on a list when added with "Add me" or typed in under their own name
  const isFiler = (w) => w.self || (has(form.petitioner) && norm(w.name) === norm(form.petitioner));
  const lists = incidents.map(inc => inc.witnesses || []);
  const onNone = lists.length > 0 && lists.every(l => l.length && !l.some(isFiler));
  if (onNone) add("notWitnessAny", "incidents", M.notWitnessAny(incidents.length));

  // Incident Details: each incident's own fields
  incidents.forEach((inc, i) => {
    const n = i + 1, d = parsed[i];
    if (String(inc.date || "").trim()){
      if (d.kind === "none") add("dateNotDate", "incidents", M.dateNotDate(n, String(inc.date).trim()), n);
      else if (d.date > today) add("dateFuture", "incidents", M.dateFuture(n, String(inc.date).trim()), n);
    }
    if (!onNone && lists[i].length && !lists[i].some(isFiler)) add("notWitness", "incidents", M.notWitness(n), n);
    if (SEE_ATTACHMENT.test(norm(inc.details)) && !(inc.files || []).length) add("seeAttachment", "incidents", M.seeAttachment(n), n);
  });

  dupes.forEach(([a, b]) => add("sameDatePlace", "incidents", M.sameDatePlace(a, b, stalking ? "stalking" : "harassment"), b));

  // Relief: the item that names family or household members, against who is marked on Household Members
  const relief = new Set(form.relief || []);
  if (relief.size){
    // What the headings say about hearings. Harassment alone changes all of them, so it takes the place of the count.
    const hearing = (form.hearingRelief || []).length;
    if (harassmentOnly) add("reliefHarassmentOnly", "relief", M.reliefHarassmentOnly());
    else if (hearing) add("reliefHearing", "relief", M.reliefHearing(hearing));
    const names = (form.household || []).filter(h => h.protected).map(h => h.name);
    if (names.length && !relief.has("family")){
      const list = names.length > 2 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names.join(" and ");
      add("protectedNotInRelief", "relief", M.protectedNotInRelief(list, names.length > 1));
    }
    if (!names.length && relief.has("family")) add("reliefNoProtected", "relief", M.reliefNoProtected());
    // A person marked for protection who has the Respondent's name
    const asRespondent = has(resp.name) && names.find(n => norm(n) === norm(resp.name));
    if (asRespondent) add("protectedIsRespondent", "relief", M.protectedIsRespondent(asRespondent));
  }
  return out;
}
