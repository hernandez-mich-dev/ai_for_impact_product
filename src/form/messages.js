/* ================================================================
   Fixed messages for the form demo. Field checks only: every check
   compares answers the form already has. Nothing here reads the
   incident description.

   Each message names what the form holds, then relays what the court
   has published. The format is two parts: the requirement stated
   plainly with its source linked (text), then a plain-English scenario
   where it has consequences (example). None says what to write or predicts an outcome.
   Status: drafted Dec 7, 2026. Not yet reviewed against the court's
   Legal Information vs. Legal Advice guide.
   ================================================================ */
const PO0102 = "https://www.in.gov/courts/iocs/files/center-bb-po-form-po-0102.pdf";
const src = (...pages) => ({ label: `Court instructions for the petition (OJA-PO-0102, rev. 05/25), p. ${pages.join(", ")}`, url: PO0102 });
const PO0100 = "https://www.in.gov/courts/iocs/files/center-bb-po-form-po-0100.pdf";
const pet = (where) => ({ label: `The petition form (OJA-PO-0100, rev. 07/2026), ${where}`, url: PO0100 });
const lower = (s) => String(s).replace(/^./, (c) => c.toLowerCase());
const FORM = { label: "The form's own instruction on this step", url: null };
const ic = (section, sub = "") => ({ label: `Indiana Code 34-26-5-${section}${sub}`, url: `https://iga.in.gov/laws/2025/ic/titles/34#34-26-5-${section}` });

const STALKING_RULE = "The definition of stalking includes a course of conduct, which means two or more incidents.";
const EACH_TIME = "If it happened more than once, the form asks for each time as its own incident.";

export const FORM_MESSAGES = {
  // Incident Details. PO-0102 p. 3 has the two definitions; p. 7 and the top of p. 8 list the common reasons an ex parte order is denied.
  stalkingFew: (n) => ({ kind: "gap", src: [src(3, 7), FORM],
    text: `Stalking is selected, and this petition lists ${n === 0 ? "no incidents yet" : "one incident"}. ${STALKING_RULE}`,
    example: `${EACH_TIME} Allegations that do not meet the definition of stalking are a common reason an immediate order is denied.` }),
  stalkingOk: (n) => ({ kind: "ok", src: [src(3)], text: `Stalking is selected, and this petition lists ${n} incidents. ${STALKING_RULE} This counts the incidents listed. It does not say whether they meet the definition.` }),
  harassmentOne: () => ({ kind: "question", src: [src(2), FORM],
    text: `Repeated acts of harassment is the only reason selected, and this petition lists one incident. Is there another incident you have not listed?`,
    example: `The petition would say the acts were repeated and describe one. ${EACH_TIME}` }),
  harassmentOnly: () => ({ kind: "info", src: [src(5), ic(9, "(b)")],
    text: "Harassment is the only reason selected. Petitions based on harassment alone require notice to the Respondent and a hearing within 30 days before any relief may be granted.",
    example: "A petition based on harassment alone cannot result in an immediate order. If you need protection right away, no order can be issued until after the hearing, and the Respondent is told about the petition first." }),
  dvNotFamily: () => ({ kind: "gap", src: [src(2, 7)],
    text: "Domestic or family violence is the only reason selected, and the relationship chosen is “not a family or household member.” Domestic or family violence means acts by a family or household member.",
    example: "Not fitting the definition of family or household member is a common reason an immediate order is denied. Stalking, sex offenses and harassment are subject to a protection order whether or not committed by a household member." }),
  dvAlsoNotFamily: () => ({ kind: "question", src: [src(2)],
    text: "Domestic or family violence is one of the reasons selected, and the relationship chosen is “not a family or household member.” Domestic or family violence means acts by a family or household member. Do both answers say what you mean?",
    example: "The other reasons selected do not depend on the relationship. The domestic or family violence reason does." }),
  // Relationship against Filing Reason. Paragraph 2 of the petition is the Relationship step.
  relNotReason: (what) => ({ kind: "question", src: [pet("paragraphs 1 and 2")],
    text: `${what} is selected on the Relationship step but not on the Filing Reason step. Do both answers say what you mean?`,
    example: `The petition would say the Respondent committed ${lower(what)} without giving it as a reason for filing.` }),
  // Committed Acts. Paragraph 1 of the petition is the Filing Reason step and paragraph 7 is this one.
  reasonNotAct: (what) => ({ kind: "question", src: [pet("paragraphs 1 and 7")],
    text: `${what} is selected on the Filing Reason step but not on the Committed Acts step. Do both answers say what you mean?`,
    example: `The petition would give ${lower(what)} as a reason for filing without saying the Respondent committed it.` }),
  actNotReason: (what) => ({ kind: "question", src: [pet("paragraphs 1 and 7")],
    text: `${what} is selected on the Committed Acts step but not on the Filing Reason step. Do both answers say what you mean?`,
    example: `The petition would say the Respondent committed ${lower(what)} without giving it as a reason for filing.` }),
  dvNoActs: () => ({ kind: "question", src: [src(2), pet("paragraph 7")],
    text: "Domestic or family violence is selected on the Filing Reason step, but none of the acts listed under it is checked on the Committed Acts step. Do both answers say what you mean?",
    example: "The petition would give domestic or family violence as a reason without checking any of the acts listed under it: attempted, threatened or actual physical harm, fear of physical harm, forced sexual activity, or animal cruelty." }),
  dvActNotReason: (subject, plural) => ({ kind: "question", src: [src(2)],
    text: `${subject} ${plural === true ? "are among" : "is one of"} the acts the court’s instructions list under domestic or family violence, which is not selected on the Filing Reason step. Do both answers say what you mean?`,
    example: "With a family or household member as the Respondent, the petition would say an act listed under domestic or family violence happened without giving that as a reason for filing." }),
  notWitnessAny: (n) => ({ kind: "gap", src: [pet("the affirmation"), src(8, 9), FORM],
    text: `Your name is not on the witness list for ${n === 1 ? "the incident listed" : "any incident"}. A petition made solely on what other people saw or said must have their sworn affidavits attached.`,
    example: "If you were present, the form asks for your own name on the list. If you rely solely on what another person saw or told you, a missing affidavit is a common reason an immediate order is denied." }),
  seeAttachment: (i) => ({ kind: "question", src: [FORM],
    text: `Incident ${i} says “See Attachment,” and no file is attached to it. Is the description uploaded?`,
    example: "The petition would point to an attachment that is not there, and this incident would have no description." }),
  notWitness: (i) => ({ kind: "question", src: [FORM, src(8, 9)],
    text: `Your name is not on the witness list for incident ${i}. The form asks for your own name if you were present. Were you there?`,
    example: "A petition based on information from other people, and not on what you personally observed, must have affidavits attached from the people with personal knowledge. They also testify if a hearing is set." }),
  dateNotDate: (i, p) => ({ kind: "question", src: [FORM, src(7)],
    text: `Incident ${i} gives the date as “${p}.” The form asks for a month and year or a full date, and the date can be approximate. Is this as exact as you can be?`,
    example: "If you do not remember the day, the form takes a month and year. Allegations that lack a clear description of the time, place or acts are a common reason an immediate order is denied." }),
  dateFuture: (i, p) => ({ kind: "question", src: [], text: `Incident ${i} has a date that has not happened yet (${p}). Is the date right?` }),
  respondentId: () => ({ kind: "info", src: [src(1, 8)],
    text: "No date of birth or Social Security number is entered for the Respondent. Without one, the order cannot go into the national Protection Order Registry. It is still in Indiana’s registry and valid in every state.",
    example: "Officers in every state can check the national registry. If you call the police about the Respondent outside Indiana, the order would not be in it. The court’s instructions recommend carrying a copy." }),
  harassmentNoAddress: () => ({ kind: "info", src: [src(5, 8)],
    text: "Harassment is the only reason selected, and no address is entered for the Respondent. A correct, current address helps the Respondent be served with the court’s papers.",
    example: "A petition based on harassment alone needs a hearing before any order can be issued. Without service on the Respondent, there will not be a hearing." }),
  noAddress: () => ({ kind: "info", src: [src(8)],
    text: "No address is entered for the Respondent. A correct, current address helps the Respondent be served with the court’s papers.",
    example: "If the Respondent is not served, they may not be held responsible for violating the order, and a hearing that has been set will not take place." }),
  respondentMinor: () => ({ kind: "info", src: [src(4), ic(2, "(e)")],
    text: "The birth date entered makes the Respondent under 18. If the Respondent is under 18 and still lives at home, any court of record can hear the petition, and the case may be transferred to juvenile court if a hearing is set.",
    example: "If a hearing is set, it may be moved to a juvenile court, not the court where the petition was filed." }),
  sameName: () => ({ kind: "question", src: [], text: "The Respondent’s name is the same as yours. Is the name right?" }),
  twoPeople: (word) => ({ kind: "question", src: [src(4, 8), ic(2, "(d)")],
    text: `The Respondent’s name includes “${word}.” Is it more than one person? There can be only one Respondent per case.`,
    example: "To ask for protection from two people, two petitions are filed, one for each." }),
  // Relief. PO-0102 p. 4: the judge decides who is protected from the names listed. p. 9, step g: people not listed are not protected.
  reliefHarassmentOnly: () => ({ kind: "info", src: [pet("paragraph 9"), src(5), ic(9, "(b)")],
    text: "Harassment is the only reason selected. For a petition based on harassment alone, relief on this step may be granted only after notice to the Respondent and a hearing held within 30 days.",
    example: "Any heading on this step that says relief may be granted immediately would not apply to this petition as filled in. Any order would come after the hearing." }),
  reliefHearing: (n) => ({ kind: "info", src: [pet("paragraph 9 and the closing statements"), src(5, 6, 7)],
    text: `${n} of the items checked ${n === 1 ? "is" : "are"} under a heading that calls for a hearing within 30 days.`,
    example: "If a hearing is set and you do not appear, the court may end the immediate order or dismiss the case." }),
  protectedIsRespondent: (name) => ({ kind: "question", src: [], text: `${name} is marked “Needs Protected” on the Household Members step and is also the name entered for the Respondent. Is the name right?` }),
  protectedNotInRelief: (names, many) => ({ kind: "question", src: [src(4, 9)],
    text: `${names} ${many === true ? "are" : "is"} marked “Needs Protected” on the Household Members step, but the relief item that names family or household members is not checked. People not named there are not protected by the order. Do both answers say what you mean?`,
    example: "If the order is granted as filled in, you would be the only person it protects." }),
  reliefNoProtected: () => ({ kind: "question", src: [src(4, 9)],
    text: "The relief item that names family or household members is checked, but no one on the Household Members step is marked “Needs Protected,” so the item lists no names. People not named there are not protected by the order. Do both answers say what you mean?",
    example: "If the order is granted as filled in, you would be the only person it protects, because no family or household member is named." }),
  /* Text checks (text-checks.js). These read the description, so each one quotes what it saw. */
  privateDetails: (i, seen, where = "description") => ({ kind: "info", src: [src(8)],
    text: `Incident ${i}’s ${where} includes what looks like ${seen}. The petition is public, and the Respondent gets a copy if an order is granted or a hearing is set.`,
    example: "If this is something the Respondent does not know, such as where you are staying now, they would see it in their copy." }),
  dateDiffers: (i, box, seen) => ({ kind: "question", src: [FORM],
    text: `Incident ${i}’s date box says ${box}, and its description mentions ${seen}. The form asks for each incident’s date, which can be approximate. Is the date in the box the one you mean?`,
    example: "If both are one event, the petition would give two dates for it. If they are two events, the form asks for each as its own incident." }),
  couldNotRead: (i, why, seen) => ({ kind: "info", src: [],
    text: why === "attachment" ? `Incident ${i}’s description says “${seen}”. The description checks do not read attached files, so the description of this incident was not checked.`
      : why === "pointer" ? `Incident ${i}’s description says “${seen}”. The description checks read each box on its own, so the description of this incident was not checked.`
      : `Incident ${i}’s description (“${seen}”) does not look like English. The description checks read English only, so it was not checked.` }),
  witnessNamed: (i, seen, name) => ({ kind: "question", src: [FORM, pet("paragraph 8")],
    text: `Incident ${i}’s description says “${seen}”, and ${name} is not on its witness list. The form asks for the names of all of the people who were present during the incident. Was ${name} there?`,
    example: "The petition would name this person in the description and leave them off the list of people who were present." }),
  secondHand: (i, seen) => ({ kind: "question", src: [FORM, src(8, 9)],
    text: `Your name is on incident ${i}’s witness list, and its description says “${seen}”. The form asks for your own name if you were present. Were you there?`,
    example: "A petition based on information from other people, and not on what you personally observed, must have affidavits attached from the people with personal knowledge. They also testify if a hearing is set." }),
  relationWord: (i, seen, kin) => ({ kind: "question", src: [src(2), pet("paragraphs 2 and 8")],
    text: `Incident ${i}’s description says “${seen}”, and the Relationship step says the Respondent is not a family or household member. ${kin === true ? "People related by blood or adoption" : "Current and former spouses, people who date or used to date, and people with a child in common"} are family or household members. Do both say what you mean?`,
    example: "The petition would say one thing in an incident and another in its relationship paragraph." }),
  // PO-0100 paragraph 7 is the list of acts ("check those which apply") and paragraph 8 opens "Describe what happened in each of the above incidents". PO-0102 p. 7 says what the Judge does with the petition.
  actNotChecked: (i, seen, box) => ({ kind: "info", src: [pet("paragraphs 7 and 8"), src(7)],
    text: `Incident ${i}’s description says “${seen}”, and “${box}” is not checked on the Committed Acts step. The petition asks for the acts the Respondent committed to be checked, and then for a description of what happened in each.`,
    example: "The Judge examines the information in the petition to decide whether it meets the legal requirements for an immediate order." }),
  // PO-0102 p. 4 (who is covered) and p. 9, step 5.g (the only person protected).
  householdNamed: (i, seen, name) => ({ kind: "info", src: [src(4, 9)],
    text: `Incident ${i}’s description says “${seen}”, and ${name} is on the Household Members step without “Needs Protected” marked. The judicial officer decides who will be protected from the names listed for protection.`,
    example: "A Petitioner who does not list the other family or household members they want protected is the only person protected by the order." }),
  severalEvents: (i, seen, basis) => ({ kind: "question", src: [FORM, basis === "stalking" ? src(3) : src(2)],
    text: `Incident ${i}’s description mentions ${seen}, and this petition lists one incident. The form asks for each incident to be listed separately. Are these separate events?`,
    example: `${basis === "stalking" ? STALKING_RULE : "Repeated acts of harassment is the only reason selected."} Listed separately, each event has its own date, place and witnesses.` }),
  // PO-0100 paragraph 5 has the three reasons. PO-0102 p. 8, step 5.e: no minimum residency requirement.
  placesElsewhere: (county, seen, n) => ({ kind: "info", src: [pet("paragraph 5"), src(8)],
    text: `The Filing Reason step says the incidents happened in ${county} County, and ${n === 1 ? "the incident’s Place box names" : "every incident’s Place box names"} somewhere else (${seen}). The form gives three reasons for filing in a county: the Respondent lives there, the incidents happened there, or you live there.`,
    example: "There is no minimum residency requirement, so how long a person has lived in a county does not matter." }),
  sameDatePlace: (a, b, basis) => ({ kind: "question", src: [basis === "stalking" ? src(3) : src(2)],
    text: `Incidents ${a} and ${b} have the same date and place${basis === "stalking" ? `. ${STALKING_RULE}` : ", and repeated acts of harassment is the only reason selected."} Are they two separate incidents?`,
    example: "If one event was entered twice, the petition describes one incident, not two." })
};

/* Help lines: shown beside a question whatever the answers are. Not checks, so they are not counted. */
export const FORM_HELP = {
  countyLive: { src: [ic(4, "(b), (c)"), src(8)],
    text: "A petition may be filed in the county where you currently or temporarily reside. There is no minimum residency requirement to file.",
    example: "If you left home and are staying with family or at a shelter in another county, you may be temporarily residing there." },
  noCharges: { src: [src(4)],
    text: "A petition based on stalking or a sex offense does not need criminal charges to have been filed.",
    example: "If no one was ever charged with a crime, stalking or a sex offense can still be given as a reason for filing." }
};

export const KIND_LABEL = { gap: "Possible gap", question: "Question", info: "Good to know", ok: "Count met" };

/* The same phrases the reviewer panel on the petitioner page tests for. */
export const ADVICE_PHRASES = /\b(you should|you need to|you must|we recommend|i recommend|you ought to)\b/i;
