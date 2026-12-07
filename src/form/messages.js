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

const STALKING_RULE = "Stalking means a course of conduct of two or more incidents.";
const HARASSMENT_RULE = "Harassment involves repeated or continuing contact.";
const EACH_TIME = "If it happened more than once, the form asks for each time as its own incident.";

export const FORM_MESSAGES = {
  // Incident Details. PO-0102 p. 3 has the two definitions; p. 7 and the top of p. 8 list the common reasons an ex parte order is denied.
  stalkingFew: (n) => ({ kind: "gap", src: [src(3, 7), FORM],
    text: `Stalking is selected, and this petition lists ${n === 0 ? "no incidents yet" : "one incident"}. ${STALKING_RULE}`,
    example: `${EACH_TIME} Allegations that do not meet the definition of stalking are a common reason an immediate order is denied.` }),
  stalkingOk: (n) => ({ kind: "ok", src: [src(3)], text: `Stalking is selected, and this petition lists ${n} incidents. ${STALKING_RULE} This counts the incidents listed. It does not say whether they meet the definition.` }),
  harassmentOne: () => ({ kind: "question", src: [src(2, 3), FORM],
    text: `Repeated acts of harassment is the only reason selected, and this petition lists one incident. ${HARASSMENT_RULE} Is there another incident you have not listed?`,
    example: `The petition would say the acts were repeated and describe one. ${EACH_TIME}` }),
  harassmentOnly: () => ({ kind: "info", src: [src(5), ic(9, "(b)")],
    text: "Harassment is the only reason selected. Petitions based on harassment alone require notice to the Respondent and a hearing within 30 days before any relief may be granted.",
    example: "If you need an order right away, this petition cannot give you one. No order can be issued until after the hearing, and the Respondent is told about the petition first." }),
  dvNotFamily: () => ({ kind: "gap", src: [src(2, 7)],
    text: "Domestic or family violence is the only reason selected, and the relationship chosen is “not a family or household member.” Domestic or family violence means acts by a family or household member.",
    example: "A petition based only on domestic or family violence may be denied if the Respondent is not a family or household member. Stalking, a sex offense and harassment apply whoever the Respondent is." }),
  dvAlsoNotFamily: () => ({ kind: "question", src: [src(2)],
    text: "Domestic or family violence is one of the reasons selected, and the relationship chosen is “not a family or household member.” Domestic or family violence means acts by a family or household member. Do both answers say what you mean?",
    example: "The other reasons selected do not depend on the relationship. The domestic or family violence reason does, so it may not apply to this Respondent." }),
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
  dvNoActs: () => ({ kind: "question", src: [src(2)],
    text: "Domestic or family violence is selected on the Filing Reason step, but none of the acts listed under it is checked on the Committed Acts step. Do both answers say what you mean?",
    example: "The petition would give domestic or family violence as a reason without checking any of the acts that the court’s instructions list under it: physical harm, fear of physical harm, forced sexual activity, or animal cruelty." }),
  dvActNotReason: (subject, plural) => ({ kind: "question", src: [src(2)],
    text: `${subject} ${plural === true ? "are among" : "is one of"} the acts the court’s instructions list under domestic or family violence, which is not selected on the Filing Reason step. Do both answers say what you mean?`,
    example: "With a family or household member as the Respondent, the petition would say an act listed under domestic or family violence happened without giving that as a reason for filing." }),
  notWitnessAny: (n) => ({ kind: "gap", src: [pet("the affirmation"), src(8, 9), FORM],
    text: `Your name is not on the witness list for ${n === 1 ? "the incident listed" : "any incident"}. A petition based only on what other people saw or said must have their sworn affidavits attached.`,
    example: "If you were present at an incident, the form asks for your own name on its list. If you were not present at any, a missing affidavit is a common reason an immediate order is denied." }),
  seeAttachment: (i) => ({ kind: "question", src: [FORM],
    text: `Incident ${i} says “See Attachment,” and no file is attached to it. Is the description uploaded?`,
    example: "The petition would point to an attachment that is not there, and this incident would have no description." }),
  notWitness: (i) => ({ kind: "question", src: [FORM, src(8, 9)],
    text: `Your name is not on the witness list for incident ${i}. The form asks for your own name if you were present. Were you there?`,
    example: "If you were not there and rely only on what someone else saw, that person’s sworn affidavit goes with the petition, and they testify at any hearing. A missing affidavit is a common reason an immediate order is denied." }),
  dateNotDate: (i, p) => ({ kind: "gap", src: [FORM, src(7)],
    text: `Incident ${i} gives the date as “${p}.” The form asks for a month and year or a full date, and the date can be approximate.`,
    example: "If you do not remember the day, the form takes a month and year. Allegations without a clear time are a common reason an immediate order is denied." }),
  dateFuture: (i, p) => ({ kind: "question", src: [], text: `Incident ${i} has a date that has not happened yet (${p}). Is the date right?` }),
  respondentId: () => ({ kind: "info", src: [src(1, 8)],
    text: "No date of birth or Social Security number is entered for the Respondent. Without one, the order cannot go into the national Protection Order Registry. It is still in Indiana’s registry and valid in every state.",
    example: "If you call the police about the Respondent while in another state, officers there may not be able to look up the order. The court’s instructions recommend always carrying a copy, especially outside Indiana." }),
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
  twoPeople: (word) => ({ kind: "question", src: [src(4), ic(2, "(d)")],
    text: `The Respondent’s name includes “${word}.” Is it more than one person? There can be only one Respondent per case.`,
    example: "To ask for protection from two people, two petitions are filed, one for each." }),
  // Relief. PO-0102 p. 4: the judge decides who is protected from the names listed. p. 9, step g: people not listed are not protected.
  reliefHarassmentOnly: () => ({ kind: "info", src: [pet("paragraph 9"), src(5), ic(9, "(b)")],
    text: "Harassment is the only reason selected. For a petition based on harassment alone, relief on this step may be granted only after notice to the Respondent and a hearing held within 30 days.",
    example: "The headings on this step that say relief may be granted immediately would not apply to this petition as filled in. Any order would come after the hearing." }),
  reliefHearing: (n) => ({ kind: "info", src: [pet("closing statements"), src(5, 6)],
    text: `${n} of the items checked ${n === 1 ? "is" : "are"} under a heading that calls for a hearing within 30 days.`,
    example: "If a hearing is set and you do not appear, the court may end the immediate order or dismiss the case." }),
  protectedIsRespondent: (name) => ({ kind: "question", src: [], text: `${name} is marked “Needs Protected” on the Household Members step and is also the name entered for the Respondent. Is the name right?` }),
  protectedNotInRelief: (names, many) => ({ kind: "question", src: [src(4, 9)],
    text: `${names} ${many === true ? "are" : "is"} marked “Needs Protected” on the Household Members step, but the relief item that names family or household members is not checked. People not named there are not protected by the order. Do both answers say what you mean?`,
    example: "If the order is granted as filled in, you would be the only person it protects." }),
  reliefNoProtected: () => ({ kind: "question", src: [src(4, 9)],
    text: "The relief item for family or household members is checked, but no one on the Household Members step is marked “Needs Protected,” so the item lists no names. People not named there are not protected by the order. Do both answers say what you mean?",
    example: "If the order is granted as filled in, you would be the only person it protects, because no family or household member is named." }),
  sameDatePlace: (a, b, basis) => ({ kind: "question", src: [basis === "stalking" ? src(3) : src(2, 3)],
    text: `Incidents ${a} and ${b} have the same date and place. ${basis === "stalking" ? STALKING_RULE : HARASSMENT_RULE} Are they two separate incidents?`,
    example: "If one event was entered twice, the petition describes one incident, not two." })
};

/* Help lines: shown beside a question whatever the answers are. Not checks, so they are not counted. */
export const FORM_HELP = {
  countyLive: { src: [ic(4, "(b), (c)"), src(8)],
    text: "The county where you live includes one where you are living temporarily. There is no minimum residency requirement to file.",
    example: "If you left home and are staying with family or at a shelter in another county, that county counts for “I live in this county.”" },
  noCharges: { src: [src(4)],
    text: "A petition based on stalking or a sex offense does not need criminal charges to have been filed.",
    example: "If the police were never called, or no one was charged, stalking or a sex offense can still be given as a reason for filing." }
};

export const KIND_LABEL = { gap: "Possible gap", question: "Question", info: "Good to know", ok: "Looks complete" };

/* The same phrases the reviewer panel on the petitioner page tests for. */
export const ADVICE_PHRASES = /\b(you should|you need to|you must|we recommend|i recommend|you ought to)\b/i;
