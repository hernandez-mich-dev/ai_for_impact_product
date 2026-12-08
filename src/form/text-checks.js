import { FORM_MESSAGES as M } from "./messages.js";
import { formats, within, dates, elsewhere, sentences, reported, relation, act, repeats, aimedAt, unreadable, present, FAMILY_TELLER_WORDS } from "./signals.js";
import { parseIncidentDate } from "./checks.js";
import { COUNTIES, STATE_NAMES, STATE_CODES } from "./places.js";

/* ================================================================
   Text checks for the form demo: rules that read what the filer typed
   in an incident's description or Place box.

   Kept apart from checks.js on purpose. The field checks compare
   answers and are exact. These rules read free text with patterns, so
   they can be wrong, and the page shows them as a separate layer.

   Each rule combines signals (signals.js) with answers the form
   already has, and speaks only about what it saw: every message quotes
   the words that set it off, and none claims that something is missing.

   runTextChecks(form) takes the same form object as runChecks and
   returns results of the same shape, plus:
     fromText: true
     seen:     [string]   the words that set the rule off
     from:     string     which box was read ("description", "Place box", "Place boxes")
     incident: number     the incident it belongs to; absent when it is about all of them
   ================================================================ */
const PER_INCIDENT = 2;                       // at most this many text messages on one incident
// Shown first to last: safety, this incident's own fields, other pages, then the description itself.
const PRIORITY = ["privateDetails", "couldNotRead", "dateDiffers", "secondHand", "witnessNamed", "relationWord", "actNotChecked", "householdNamed", "severalEvents"];
const ACT_BOX = { harm: "the Respondent did cause physical harm to me", animal: "the Respondent committed an act of animal cruelty" };
const KIN_LINES = ["blood", "marriage", "guardian", "ward", "custodian", "foster", "minor"];
const same = (a, b) => String(a || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() === String(b || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const PLACES = { counties: COUNTIES, stateNames: STATE_NAMES, stateCodes: STATE_CODES };
const DAY = 24 * 60 * 60 * 1000;
const IT_HAPPENED = /^(?:this|it|that|the incident)\s+(?:all\s+)?(?:happened|occurred|took place|started|began)\b/i;   // "This happened on 10/24/2026."
const quoted = (parts) => list(parts.map(t => `“${t}”`));

const list = (parts) => parts.length > 2 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts.join(" and ");

export function runTextChecks(form){
  const out = [];
  const incidents = form.incidents || [];
  const resp = form.respondent || {};

  const nameWords = String(resp.name || "").split(/\s+/).filter(w => w.length >= 3).map(w => w.replace(/[^A-Za-z’'-]/g, "")).filter(Boolean);
  const aboutRespondent = new RegExp(`\\b(?:he|she|they|him|her|them|his|their|respondent${nameWords.map(w => `|${w}`).join("")})\\b`, "i");

  // Names the form already holds, other than the filer and the Respondent.
  const people = [...new Set([...(form.household || []).map(h => h.name), ...incidents.flatMap(inc => (inc.witnesses || []).filter(w => !w.self).map(w => w.name))]
    .map(name => String(name || "").trim()).filter(name => name.split(/\s+/)[0].length >= 3
      && !same(name, form.petitioner) && !nameWords.some(w => same(w, name.split(/\s+/)[0]))))];

  incidents.forEach((inc, i) => {
    const n = i + 1, here = [];
    const add = (id, msg, seen, from = "description", also) => here.push({ id, step: "incidents", ...(also ? { also } : {}), incident: n, fromText: true, seen, from, ...msg });
    const parts = sentences(inc.details);

    /* Rule 14, private details. A phone number or Social Security number in the description or the
       Place box, or a street address in the description. The Place box is where the form asks
       for the place, so an address there is the filer answering the question. An address that is
       the one entered for the Respondent is left alone: the Respondent knows their own address. */
    const tag = (hits, box) => hits.map(h => ({ ...h, box }));
    const inDetails = formats(inc.details), inPlace = formats(inc.place);
    const ssns = [...tag(inDetails.ssns, "description"), ...tag(inPlace.ssns, "Place box")];
    const phones = [...tag(inDetails.phones, "description"), ...tag(inPlace.phones, "Place box")];
    const addresses = tag(inDetails.addresses.filter(a => !within(a.text, resp.address)), "description");
    const found = [
      ...ssns.slice(0, 1).map(s => ["a Social Security number", s]),
      ...phones.slice(0, 1).map(p => ["a phone number", p]),
      ...addresses.slice(0, 1).map(a => ["a street address", a])
    ];
    if (found.length){
      const boxes = [...new Set(found.map(([, hit]) => hit.box))];
      const where = boxes.length === 2 ? "description and Place box" : boxes[0];
      add("privateDetails", M.privateDetails(n, list(found.map(([what, hit]) => `${what} (“${hit.text}”)`)), where), found.map(([, hit]) => hit.text), where);
    }

    /* Rule 5, could not read. The box only points somewhere else ("See Attachment", "same as
       above") or is not in English. This describes the checks, not the petition: without it,
       silence on such a box could be taken as "nothing found". When it shows, every rule below
       is skipped for this incident, because they read English sentences. */
    const cannot = unreadable(inc.details);
    if (cannot) add("couldNotRead", M.couldNotRead(n, cannot.why, cannot.text), [cannot.text]);
    const readable = !cannot;

    /* Rule 6, a date in the description that differs from the date box. Fires only when the box
       holds a real date, the description gives at least one date for something the Respondent
       did (the sentence mentions the Respondent, and the date is not a "since" or "before"
       date or the date of an arrest, a court hearing and the like), and no date anywhere in
       the description agrees with the box. One day apart counts as
       agreeing: the box is labelled "on or about", and one night can span two dates. */
    const box = parseIncidentDate(inc.date);
    if (readable && (box.kind === "full" || box.kind === "month")){
      const inText = dates(inc.details);
      const agrees = (d) => {
        const year = d.year ?? box.date.getFullYear();
        if (box.kind === "month") return d.month === box.date.getMonth() && year === box.date.getFullYear();
        return Math.abs(new Date(year, d.month, d.day) - box.date) <= DAY + 60 * 60 * 1000;   // the hour allows for a clock change
      };
      const forIncident = inText.filter(d => !d.context && (aboutRespondent.test(d.sentence) || IT_HAPPENED.test(d.sentence)));
      if (forIncident.length && !inText.some(agrees)){
        const seen = [forIncident[0].text];   // the first one is enough to ask the question
        add("dateDiffers", M.dateDiffers(n, String(inc.date).trim(), quoted(seen)), seen);
      }
    }

    /* Rules 3 and 8, second-hand wording against the witness list. Fires only when the filer's
       own name is on this incident's witness list AND every sentence that mentions the
       Respondent is told as what someone else saw or said (or says the filer was not there).
       One sentence in the filer's own voice ("He punched me.") keeps it quiet. When the filer
       is not on the list, the field check already asks, so this says nothing. */
    const onList = (inc.witnesses || []).some(w => w.self || (form.petitioner && same(w.name, form.petitioner)));
    if (readable && onList){
      const tellers = { respondentWords: nameWords, skipTellers: form.relGroup === "family" && KIN_LINES.includes(form.relLine) ? FAMILY_TELLER_WORDS : [] };
      const about = parts.filter(p => aboutRespondent.test(p.text));
      const told = about.map(p => reported(p.text, tellers));
      if (about.length && told.every(Boolean)) add("secondHand", M.secondHand(n, told[0]), [told[0]]);
    }

    /* Rule 7, a person the description says was there who is not on this incident's witness
       list. Only for names the form already holds: household members, and people typed as
       witnesses on another incident. The Respondent and the filer are left out. */
    if (readable){
      const listed = (inc.witnesses || []).map(w => String(w.name || ""));
      const onThisList = (name) => listed.some(l => same(l, name) || same(l.split(/\s+/)[0], name.split(/\s+/)[0]));
      for (const name of people){
        const first = name.split(/\s+/)[0];
        if (onThisList(name)) continue;
        const hit = parts.map(p => present(p.text, first)).find(Boolean);
        if (hit){ add("witnessNamed", M.witnessNamed(n, hit, name), [hit]); break; }
      }
    }

    /* Rule 9, a relationship word against the Relationship step. Fires only when that step says
       "not a family or household member" AND the description ties a partner or blood-relative
       word to the Respondent. */
    if (readable && form.relGroup === "nonfamily"){
      const rel = relation(inc.details, nameWords);
      if (rel) add("relationWord", M.relationWord(n, rel.text, rel.kind === "kin"), [rel.text], "description", "relationship");
    }

    /* Rule 10, an act in plain words against an unchecked box. One way only: described but not
       checked. Physical harm: the Respondent struck, choked, bit or stabbed the filer. Animal
       cruelty: only when the Relationship step says family or household member, because that
       box is worded around one. */
    const acts = form.acts || [];
    const said = (readable ? parts : []).map(p => act(p.text, nameWords)).filter(Boolean)
      .find(a => !acts.includes(a.box) && (a.box !== "animal" || form.relGroup === "family"));
    if (said) add("actNotChecked", M.actNotChecked(n, said.text, ACT_BOX[said.box]), [said.text], "description", "acts");

    /* Rule 12, a household member the description says an act or threat was aimed at, who is on
       the Household Members step without "Needs Protected". */
    for (const person of readable ? form.household || [] : []){
      const first = String(person.name || "").trim().split(/\s+/)[0] || "";
      if (person.protected || first.length < 3 || nameWords.some(w => same(w, first))) continue;
      const hit = parts.map(p => aimedAt(p.text, first)).find(Boolean);
      if (hit){ add("householdNamed", M.householdNamed(n, hit, person.name), [hit], "description", "household"); break; }
    }

    /* Rule 4, more than one event in one box. Fires only when the count matters: stalking is
       selected, or harassment is the only reason, and the petition lists one incident. The text
       signal is two different dates for things the Respondent did, or words like "the next
       day", "another time", "every day". */
    const reasons = form.reasons || [];
    const basis = reasons.includes("stalking") ? "stalking" : reasons.length === 1 && reasons[0] === "harassment" ? "harassment" : null;
    if (readable && basis && incidents.length === 1){
      const days = dates(inc.details).filter(d => !d.context && (aboutRespondent.test(d.sentence) || IT_HAPPENED.test(d.sentence)));
      const distinct = days.filter((d, k) => days.findIndex(e => e.month === d.month && e.day === d.day) === k);
      const phrase = parts.filter(p => aboutRespondent.test(p.text)).map(p => repeats(p.text, nameWords)).find(Boolean);
      const seen = distinct.length >= 2 ? distinct.slice(0, 2).map(d => d.text) : phrase ? [phrase] : null;
      if (seen) add("severalEvents", M.severalEvents(n, quoted(seen), basis), seen);
    }

    here.sort((a, b) => PRIORITY.indexOf(a.id) - PRIORITY.indexOf(b.id));
    out.push(...here.slice(0, PER_INCIDENT));
  });

  /* Rule 13, every place names somewhere else. Fires only when "the incident(s) happened in this
     county" is checked on Filing Reason and every incident's Place box names another Indiana
     county or another state. A place that names no county or state says nothing, so one such
     incident is enough to keep this quiet. About all incidents together, so it is not on a card. */
  if (form.county && (form.countyReasons || []).includes("happened") && incidents.length){
    const named = incidents.map(inc => elsewhere(inc.place, form.county, PLACES));
    if (named.every(Boolean)){
      const seen = [...new Set(named)].slice(0, 2);
      out.push({ id: "placesElsewhere", step: "incidents", also: "filing", fromText: true, seen, from: incidents.length === 1 ? "Place box" : "Place boxes",
        ...M.placesElsewhere(form.county, quoted(seen), incidents.length) });
    }
  }
  return out;
}
