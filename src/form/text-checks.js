import { FORM_MESSAGES as M } from "./messages.js";
import { formats, within } from "./signals.js";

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
   ================================================================ */
const PER_INCIDENT = 2;                       // at most this many text messages on one incident
const PRIORITY = ["privateDetails"];          // shown first to last; later rules are added here in order

const list = (parts) => parts.length > 2 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts.join(" and ");

export function runTextChecks(form){
  const out = [];
  const incidents = form.incidents || [];
  const resp = form.respondent || {};

  incidents.forEach((inc, i) => {
    const n = i + 1, here = [];
    const add = (id, msg, seen) => here.push({ id, step: "incidents", incident: n, fromText: true, seen, ...msg });

    /* Rule 14, private details. A phone number or Social Security number in the description or the
       Place box, or a street address in the description. The Place box is where the form asks
       for the place, so an address there is the filer answering the question. An address that is
       the one entered for the Respondent is left alone: the Respondent knows their own address. */
    const inDetails = formats(inc.details), inPlace = formats(inc.place);
    const phones = [...inDetails.phones, ...inPlace.phones], ssns = [...inDetails.ssns, ...inPlace.ssns];
    const addresses = inDetails.addresses.filter(a => !within(a.text, resp.address));
    const found = [
      ...ssns.slice(0, 1).map(s => ["a Social Security number", s.text]),
      ...phones.slice(0, 1).map(p => ["a phone number", p.text]),
      ...addresses.slice(0, 1).map(a => ["a street address", a.text])
    ];
    if (found.length) add("privateDetails", M.privateDetails(n, list(found.map(([what, text]) => `${what} (“${text}”)`))), found.map(([, text]) => text));

    here.sort((a, b) => PRIORITY.indexOf(a.id) - PRIORITY.indexOf(b.id));
    out.push(...here.slice(0, PER_INCIDENT));
  });
  return out;
}
