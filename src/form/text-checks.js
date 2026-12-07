import { FORM_MESSAGES as M } from "./messages.js";
import { formats, within, dates, elsewhere } from "./signals.js";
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
const PRIORITY = ["privateDetails", "dateDiffers"];   // shown first to last; later rules are added here in order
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

  incidents.forEach((inc, i) => {
    const n = i + 1, here = [];
    const add = (id, msg, seen, from = "description") => here.push({ id, step: "incidents", incident: n, fromText: true, seen, from, ...msg });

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

    /* Rule 6, a date in the description that differs from the date box. Fires only when the box
       holds a real date, the description gives at least one date for something the Respondent
       did (the sentence mentions the Respondent, and the date is not a "since" or "before"
       date or the date of an arrest, a court hearing and the like), and no date anywhere in
       the description agrees with the box. One day apart counts as
       agreeing: the box is labelled "on or about", and one night can span two dates. */
    const box = parseIncidentDate(inc.date);
    if (box.kind === "full" || box.kind === "month"){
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
