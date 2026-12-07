/* ================================================================
   Fixed messages for the form demo. Field checks only: every check
   compares answers the form already has. Nothing here reads the
   incident description.

   Each message names what the form holds, then relays what the court
   has published. None says what to write or predicts an outcome.
   Status: drafted Dec 7, 2026. Not yet reviewed against the court's
   Legal Information vs. Legal Advice guide.
   ================================================================ */
const PO0102 = "https://www.in.gov/courts/iocs/files/center-bb-po-form-po-0102.pdf";
const src = (...pages) => ({ label: `Court instructions for the petition (OJA-PO-0102, rev. 05/25), p. ${pages.join(", ")}`, url: PO0102 });
const FORM = { label: "The form's own instruction on this step", url: null };
const ic = (section, sub = "") => ({ label: `Indiana Code 34-26-5-${section}${sub}`, url: `https://iga.in.gov/laws/2025/ic/titles/34#34-26-5-${section}` });

const STALKING_RULE = "The court’s instructions say stalking means two or more incidents.";
const HARASSMENT_RULE = "The court’s instructions describe harassment as repeated or continuing contact.";

export const FORM_MESSAGES = {
  stalkingFew: (n) => ({ kind: "gap", src: [src(3)], text: `Stalking is selected. ${STALKING_RULE} This petition lists ${n === 0 ? "none yet." : "one. Is there another incident you have not listed?"}` }),
  stalkingOk: (n) => ({ kind: "ok", src: [src(3)], text: `Stalking is selected. ${STALKING_RULE} This petition lists ${n}.` }),
  harassmentOne: () => ({ kind: "question", src: [src(2, 3)], text: `Repeated acts of harassment is the only reason selected for this petition, and it lists one incident. ${HARASSMENT_RULE} Is there another incident you have not listed?` }),
  harassmentOnly: () => ({ kind: "info", src: [src(1, 5, 7, 8), ic(9, "(b)")],
    text: "Harassment is the only reason selected for this petition. Petitions based on harassment alone require notice to the Respondent and a hearing within 30 days before any relief is granted.",
    plain: [
      ["Notice", "The Respondent is told that this petition was filed and when the hearing is, and is sent a copy of the petition."],
      ["Hearing", "A date in court where the judge hears from both you and the Respondent before deciding."],
      ["What this means for this petition", "For petitions based on the other reasons, a judge may issue an order without a hearing first. When harassment is the only reason, no order can be issued until after the hearing, so the Respondent learns about the petition before any order is in place."],
      ["Why the Respondent’s address comes up", "The court uses it to deliver the notice. The court’s instructions say that without service there will not be a court hearing."]
    ] }),
  dvNotFamily: () => ({ kind: "gap", src: [src(2, 7)], text: "Domestic or family violence is the only reason selected for this petition, and the relationship chosen is “not a family or household member.” The court’s instructions say domestic or family violence means acts by a family or household member." }),
  mismatch: (what, hasStep, lacksStep) => ({ kind: "question", src: [], text: `${what} is selected on the ${hasStep} step but not on the ${lacksStep} step. Do both answers say what you mean?` }),
  notWitness: (i) => ({ kind: "question", src: [FORM, src(8, 9)], text: `Your name is not on the witness list for incident ${i}. The form asks you to add your own name if you were present. If you were not there, the court’s instructions say an account from another person needs that person’s sworn affidavit, and that person must attend any hearing.` }),
  dateNotDate: (i, p) => ({ kind: "gap", src: [FORM, src(7)], text: `Incident ${i} gives the date as “${p}.” The form asks for a month and year, or a full date. The court’s instructions list allegations without a clear time, place, or acts as a common reason an emergency order is denied.` }),
  dateFuture: (i, p) => ({ kind: "question", src: [], text: `Incident ${i} has a date that has not happened yet (${p}). Is the date right?` }),
  respondentId: () => ({ kind: "info", src: [src(1)], text: "No date of birth or Social Security number is entered for the Respondent. The court’s instructions say that without one of them the order cannot be entered into the national Protection Order Registry. It is still included in the Indiana registry and is valid throughout the United States." }),
  harassmentNoAddress: () => ({ kind: "info", src: [src(5, 8)], text: "Harassment is the only reason selected for this petition, and no address is entered for the Respondent. Petitions based on harassment alone require notice to the Respondent and a hearing. The court’s instructions say a current address helps the Respondent be served." }),
  protectedNotInRelief: (names, many) => ({ kind: "question", src: [], text: `${names} ${many ? "are" : "is"} marked “Needs Protected” on the Household Members step, but the relief item that names family or household members is not checked. Do both answers say what you mean?` }),
  reliefNoProtected: () => ({ kind: "question", src: [], text: "The relief item for family or household members is checked, but no one on the Household Members step is marked “Needs Protected,” so the item lists no names. Do both answers say what you mean?" }),
  sameDatePlace: (a, b, basis) => ({ kind: "question", src: [src(basis === "stalking" ? 3 : 2, ...(basis === "stalking" ? [] : [3]))], text: `Incidents ${a} and ${b} have the same date and place. ${basis === "stalking" ? STALKING_RULE : HARASSMENT_RULE} Did these happen at different times?` })
};

/* Help lines: shown beside a question whatever the answers are. Not checks, so they are not counted. */
export const FORM_HELP = {
  countyLive: { src: [ic(4, "(b), (c)"), src(8)], text: "Living in a county includes staying there temporarily. There is no minimum residency requirement for filing: no set length of time a person has to have lived there first." }
};

export const KIND_LABEL = { gap: "Possible gap", question: "Question", info: "Good to know", ok: "Looks complete" };

/* The same phrases the reviewer panel on the petitioner page tests for. */
export const ADVICE_PHRASES = /\b(you should|you need to|you must|we recommend|i recommend|you ought to)\b/i;
