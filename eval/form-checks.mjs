// Tests for the form demo's field checks. Run: node eval/form-checks.mjs
// All petitions here are fictional.
import { runChecks, parseIncidentDate } from "../src/form/checks.js";
import { FORM_MESSAGES, FORM_HELP, ADVICE_PHRASES } from "../src/form/messages.js";

const TODAY = new Date(2026, 11, 7); // Dec 7, 2026, fixed so the future-date case stays stable
const me = { name: "Jordan Avery", self: true };
const other = { name: "Dana Whitfield", self: false };
const inc = (date, place, witnesses = [me]) => ({ date, place, details: "(not read by these checks)", witnesses });
const form = (o) => ({ reasons: [], relGroup: "", relLine: "", acts: [], incidents: [], household: [], respondent: {}, relief: [], ...o });
const kid = { name: "Riley Avery", protected: true };

let failed = 0;
function expect(name, got, want){
  const g = [...got].sort().join(", "), w = [...want].sort().join(", ");
  const ok = g === w;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : `\n        got:  ${g || "(nothing)"}\n        want: ${w || "(nothing)"}`}`);
}
const ids = (f) => runChecks(f, TODAY).map(m => m.id + (m.incident ? `#${m.incident}` : ""));

// Dates
const dateCases = [
  ["10/14/2026", "full"], ["10-14-26", "full"], ["10/2026", "month"], ["October 14, 2026", "full"],
  ["Oct 2026", "month"], ["14 October 2026", "full"], ["02/31/2026", "none"], ["13/2026", "none"],
  ["last summer", "none"], ["a while ago", "none"], ["around Halloween", "none"], ["", "none"]
];
for (const [text, kind] of dateCases) expect(`date "${text}" reads as ${kind}`, [parseIncidentDate(text).kind], [kind]);

// Nothing to say
expect("complete domestic violence petition raises nothing",
  ids(form({ reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["harm"], incidents: [inc("10/14/2026", "Our kitchen")] })), []);
expect("empty form raises nothing", ids(form({})), []);

// Stalking count
expect("stalking with one incident",
  ids(form({ reasons: ["stalking"], acts: ["stalking"], incidents: [inc("10/14/2026", "My work")] })), ["stalkingFew"]);
expect("stalking with no incidents yet",
  ids(form({ reasons: ["stalking"], acts: ["stalking"] })), ["stalkingFew"]);
expect("stalking with two incidents",
  ids(form({ reasons: ["stalking"], acts: ["stalking"], incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] })), ["stalkingOk"]);
expect("stalking chosen only on the Relationship step still counts",
  ids(form({ relGroup: "nonfamily", relLine: "stalking", incidents: [inc("10/14/2026", "My work")] })), ["stalkingFew"]);

// Harassment
expect("harassment only, one incident",
  ids(form({ reasons: ["harassment"], acts: ["harassment"], incidents: [inc("10/14/2026", "My work")] })), ["harassmentOnly", "harassmentOne"]);
expect("harassment only, two incidents",
  ids(form({ reasons: ["harassment"], acts: ["harassment"], incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] })), ["harassmentOnly"]);
expect("harassment with another reason is not harassment alone",
  ids(form({ reasons: ["harassment", "dv"], relGroup: "family", relLine: "dating", acts: ["harassment", "harm"], incidents: [inc("10/14/2026", "My work")] })), []);

// Relationship
expect("domestic violence only, not a family or household member",
  ids(form({ reasons: ["dv"], relGroup: "nonfamily", relLine: "harassment", acts: ["harm"], incidents: [inc("10/14/2026", "My work")] })), ["dvNotFamily"]);
expect("domestic violence with stalking, not a family or household member",
  ids(form({ reasons: ["dv", "stalking"], relGroup: "nonfamily", relLine: "stalking", acts: ["harm", "stalking"], incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] })), ["dvAlsoNotFamily", "stalkingOk"]);
expect("domestic violence with stalking, relationship line names a third reason: both questions",
  ids(form({ reasons: ["dv", "stalking"], relGroup: "nonfamily", relLine: "harassment", acts: ["harm", "stalking"], incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] })), ["dvAlsoNotFamily", "relNotReason", "stalkingOk"]);
expect("domestic violence with a family relationship raises nothing",
  ids(form({ reasons: ["dv", "stalking"], relGroup: "family", relLine: "dating", acts: ["harm", "stalking"], incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] })), ["stalkingOk"]);
expect("relationship says stalking, filing reason does not",
  ids(form({ reasons: ["sex"], relGroup: "nonfamily", relLine: "stalking", acts: ["sex"], incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] })), ["relNotReason", "stalkingOk"]);

// Same choice on two steps
expect("stalking on Filing Reason, not on Committed Acts",
  ids(form({ reasons: ["stalking"], acts: ["fear"], incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] })), ["reasonNotAct", "stalkingOk"]);
expect("harassment on Committed Acts, not on Filing Reason",
  ids(form({ reasons: ["sex"], acts: ["sex", "harassment"] })), ["actNotReason"]);
const two = [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")];
const actsOnly = (o) => runChecks(form(o), TODAY).filter(r => r.step === "acts");
expect("domestic violence as a reason, none of its six acts checked",
  actsOnly({ reasons: ["dv", "stalking"], relGroup: "family", relLine: "dating", acts: ["stalking"], incidents: two }).map(r => r.id), ["dvNoActs"]);
expect("each of the six acts alone answers it",
  ["attempt", "threat", "harm", "fear", "sexual", "animal"].flatMap(a => actsOnly({ reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: [a] }).map(r => `${a}:${r.id}`)), []);
expect("not asked before Committed Acts is answered",
  actsOnly({ reasons: ["dv"], relGroup: "family", relLine: "spouse" }).map(r => r.id), []);
expect("a domestic violence act, a family relationship, and no domestic violence reason",
  actsOnly({ reasons: ["stalking"], relGroup: "family", relLine: "dating", acts: ["harm", "stalking"], incidents: two }).map(r => r.id), ["dvActNotReason"]);
expect("the same acts with a non-family relationship raise nothing",
  actsOnly({ reasons: ["stalking"], relGroup: "nonfamily", relLine: "stalking", acts: ["fear", "stalking"], incidents: two }).map(r => r.id), []);
expect("nor before the Relationship step is answered",
  actsOnly({ reasons: ["stalking"], acts: ["fear", "stalking"], incidents: two }).map(r => r.id), []);
const dvActText = (acts) => actsOnly({ reasons: ["stalking"], relGroup: "family", relLine: "dating", acts: [...acts, "stalking"], incidents: two })[0];
expect("one act is named", [dvActText(["harm"]).text.startsWith("Caused physical harm is one of the acts")], [true]);
expect("two acts are named", [dvActText(["harm", "fear"]).text.startsWith("Caused physical harm and fear of physical harm are among the acts")], [true]);
expect("more than two are counted", [dvActText(["attempt", "threat", "harm", "fear"]).text.startsWith("4 of the boxes checked on the Committed Acts step are among the acts")], [true]);
// Messages that compare a later step with Filing Reason are marked so the page can show them there too
const echoIds = (o) => runChecks(form(o), TODAY).filter(r => r.also === "filing").map(r => `${r.step}:${r.id}`);
expect("echo: a reason not on Committed Acts", echoIds({ reasons: ["stalking"], acts: ["fear"], incidents: two }), ["acts:reasonNotAct"]);
expect("echo: domestic violence, not family", echoIds({ reasons: ["dv"], relGroup: "nonfamily", relLine: "harassment", acts: ["harm"] }), ["relationship:dvNotFamily"]);
expect("echo: the relationship line not on Filing Reason", echoIds({ reasons: ["sex"], relGroup: "nonfamily", relLine: "stalking", acts: ["sex"] }), ["relationship:relNotReason"]);
expect("no echo for messages that are about one step", echoIds({ reasons: ["stalking"], acts: ["stalking"], incidents: [inc("last summer", "My work")], respondent: { name: "Morgan Hale" } }), []);
expect("no message says here, since it can show on two steps", runChecks(form({ reasons: ["dv", "stalking"], relGroup: "family", relLine: "dating", acts: ["stalking"], incidents: two }), TODAY).filter(r => r.also && /\bhere\b/.test(`${r.text} ${r.example || ""}`)).map(r => r.id), []);
expect("the longest version stays within 70 words",
  [["fear", "sexual"], ["attempt", "threat"]].map(a => dvActText(a)).filter(m => `${m.text} ${m.example}`.trim().split(/\s+/).length > 70).map(m => m.text), []);
expect("the scenario puts the reason in lower case", [runChecks(form({ reasons: ["sex"], acts: ["fear"] }), TODAY)[0].example], ["The petition would give a sex offense as a reason for filing without saying the Respondent committed it."]);
expect("no comparison before Committed Acts is answered",
  ids(form({ reasons: ["sex"] })), []);

// Each incident
expect("date field is not a date",
  ids(form({ reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["harm"], incidents: [inc("last summer", "Our kitchen")] })), ["dateNotDate#1"]);
expect("month and year is accepted",
  ids(form({ reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["harm"], incidents: [inc("10/2026", "Our kitchen")] })), []);
expect("date in the future",
  ids(form({ reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["harm"], incidents: [inc("12/25/2026", "Our kitchen")] })), ["dateFuture#1"]);
expect("filer not on the witness list",
  ids(form({ reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["harm"], incidents: [inc("10/14/2026", "Our kitchen", [other])] })), ["notWitnessAny"]);
const dvBase = { reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["harm"] };
expect("filer on one witness list of two",
  ids(form({ ...dvBase, incidents: [inc("10/14/2026", "Our kitchen", [other]), inc("11/02/2026", "Our kitchen")] })), ["notWitness#1"]);
expect("filer on neither witness list: one message, not two",
  ids(form({ ...dvBase, incidents: [inc("10/14/2026", "Our kitchen", [other]), inc("11/02/2026", "Our kitchen", [other])] })), ["notWitnessAny"]);
expect("an incident with no witnesses yet keeps it per incident",
  ids(form({ ...dvBase, incidents: [inc("10/14/2026", "Our kitchen", [other]), inc("11/02/2026", "Our kitchen", [])] })), ["notWitness#1"]);
const anyText = (n) => runChecks(form({ ...dvBase, incidents: Array.from({ length: n }, (_, k) => inc(`10/${k + 10}/2026`, "Our kitchen", [other])) }), TODAY).find(r => r.id === "notWitnessAny").text;
expect("one incident says the incident listed", [anyText(1).startsWith("Your name is not on the witness list for the incident listed.")], [true]);
expect("two incidents say any incident", [anyText(2).startsWith("Your name is not on the witness list for any incident.")], [true]);
const att = (details, files) => ({ ...inc("10/14/2026", "Our kitchen"), details, ...(files ? { files } : {}) });
expect("See Attachment with no file",
  ids(form({ ...dvBase, incidents: [att("See Attachment")] })), ["seeAttachment#1"]);
expect("see attached statement, any case",
  ids(form({ ...dvBase, incidents: [att("Please SEE ATTACHED statement.")] })), ["seeAttachment#1"]);
expect("a description that mentions an attachment still describes the incident",
  ids(form({ ...dvBase, incidents: [att("He hit me in the kitchen, see attached photos.")] })), []);
expect("the filer typed in as a witness counts as the filer",
  ids(form({ ...dvBase, petitioner: "Jordan Avery", incidents: [inc("10/14/2026", "Our kitchen", [{ name: "jordan  avery", self: false }])] })), []);
for (const [text, kind] of [["2026-10-14", "full"], ["10.14.2026", "full"], ["around March 2026", "month"], ["on or about 10/14/2026", "full"], ["early 10/2026", "month"], ["about a month ago", "none"], ["2026-13-40", "none"]])
  expect(`date "${text}" reads as ${kind}`, [parseIncidentDate(text).kind], [kind]);
expect("See Attachment with a file",
  ids(form({ ...dvBase, incidents: [att("See Attachment", ["statement.pdf"])] })), []);
expect("an ordinary description is not looked at",
  ids(form({ ...dvBase, incidents: [att("He attached a note to my door and I could see it from the street.")] })), []);
expect("the passing stalking message says what it counts",
  [runChecks(form({ reasons: ["stalking"], acts: ["stalking"], incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] }), TODAY)[0].text.endsWith("It does not say whether they meet the definition.")], [true]);
expect("no witnesses yet is left to the form's own rule",
  ids(form({ reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["harm"], incidents: [inc("10/14/2026", "Our kitchen", [])] })), []);

// Two incidents that look like one
expect("same date and place when stalking is selected",
  ids(form({ reasons: ["stalking"], acts: ["stalking"], incidents: [inc("10/14/2026", "My work"), inc("10/14/2026", "my work.")] })), ["sameDatePlace#2"]); // no "Looks complete" beside the question
expect("same date and place does not matter for domestic violence",
  ids(form({ reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["harm"], incidents: [inc("10/14/2026", "Our kitchen"), inc("10/14/2026", "Our kitchen")] })), []);

// Respondent
const who = (o) => ({ name: "Morgan Hale", dob: "03/14/1988", address: "Fort Wayne, IN", ...o });
expect("respondent fully filled in raises nothing", ids(form({ respondent: who() })), []);
expect("respondent with no date of birth or Social Security number",
  ids(form({ respondent: who({ dob: "" }) })), ["respondentId"]);
expect("a Social Security number alone is enough for the registry message",
  ids(form({ respondent: who({ dob: "", ssn: "000-00-0000" }) })), []);
expect("respondent step not started says nothing",
  ids(form({ reasons: ["harassment"], respondent: {} })), ["harassmentOnly"]);
expect("no address, any filing reason",
  ids(form({ reasons: ["dv"], respondent: who({ address: "" }) })), ["noAddress"]);
expect("no address, harassment only, gets the harassment version and not both",
  ids(form({ reasons: ["harassment"], respondent: who({ address: " " }) })), ["harassmentOnly", "harassmentNoAddress"]);
expect("harassment only with an address",
  ids(form({ reasons: ["harassment"], respondent: who() })), ["harassmentOnly"]);
expect("respondent under 18", ids(form({ respondent: who({ dob: "12/08/2008" }) })), ["respondentMinor"]);
expect("respondent turned 18 today", ids(form({ respondent: who({ dob: "12/07/2008" }) })), []);
expect("a birth date that is not a date says nothing about age", ids(form({ respondent: who({ dob: "2010" }) })), []);
expect("a birth date in the future says nothing about age", ids(form({ respondent: who({ dob: "01/01/2030" }) })), []);
expect("respondent has the filer's name", ids(form({ petitioner: "Jordan Avery", respondent: who({ name: "jordan  AVERY" }) })), ["sameName"]);
expect("a different name", ids(form({ petitioner: "Jordan Avery", respondent: who() })), []);
for (const [name, hit] of [["Morgan and Lee Hale", true], ["Morgan & Lee Hale", true], ["Morgan/Lee Hale", true], ["Morgan AND Lee Hale", true],
  ["Morgan Anderson", false], ["Sandy Hale", false], ["Alexander Brand", false], ["Mary-Ann Hale", false], ["Andy Land", false]])
  expect(`name "${name}" ${hit ? "looks like" : "does not look like"} two people`, ids(form({ respondent: who({ name }) })), hit ? ["twoPeople"] : []);
expect("the joining word can be in the middle name", ids(form({ respondent: who({ middle: "and Lee" }) })), ["twoPeople"]);

// Household Members against Relief
expect("person marked Needs Protected, family relief item not checked",
  ids(form({ household: [kid], relief: ["self", "contact"] })), ["protectedNotInRelief"]);
expect("person marked Needs Protected, family relief item checked",
  ids(form({ household: [kid], relief: ["self", "family"] })), []);
expect("family relief item checked, nobody marked Needs Protected",
  ids(form({ household: [{ name: "Riley Avery", protected: false }], relief: ["family"] })), ["reliefNoProtected"]);
expect("no comparison before Relief is answered",
  ids(form({ household: [kid] })), []);
const reliefOnly = (o) => runChecks(form(o), TODAY).filter(r => r.step === "relief").map(r => r.id);
expect("harassment alone, relief answered",
  reliefOnly({ reasons: ["harassment"], relief: ["self", "evict"], hearingRelief: ["evict"] }), ["reliefHarassmentOnly"]);
expect("harassment alone, Relief not answered yet",
  reliefOnly({ reasons: ["harassment"] }), []);
expect("harassment with another reason is not harassment alone",
  reliefOnly({ reasons: ["harassment", "stalking"], relief: ["self"] }), []);
expect("items under a hearing heading",
  reliefOnly({ reasons: ["stalking"], relief: ["self", "evict", "firearm"], hearingRelief: ["evict", "firearm"] }), ["reliefHearing"]);
expect("no items under a hearing heading",
  reliefOnly({ reasons: ["stalking"], relief: ["self", "contact"], hearingRelief: [] }), []);
const hearingText = (ids) => runChecks(form({ reasons: ["stalking"], relief: ["self", ...ids], hearingRelief: ids }), TODAY).find(r => r.id === "reliefHearing").text;
expect("one item is singular", [hearingText(["evict"])], ["1 of the items checked is under a heading that calls for a hearing within 30 days."]);
expect("two items are plural", [hearingText(["evict", "firearm"]).startsWith("2 of the items checked are under")], [true]);
const respKid = { name: "Morgan Hale", protected: true };
expect("a protected household member with the Respondent's name",
  reliefOnly({ household: [kid, respKid], respondent: { name: "morgan  hale", dob: "03/14/1988", address: "Fort Wayne, IN" }, relief: ["self", "family"] }), ["protectedIsRespondent"]);
expect("the same name, not marked Needs Protected",
  reliefOnly({ household: [kid, { ...respKid, protected: false }], respondent: { name: "Morgan Hale", dob: "03/14/1988", address: "Fort Wayne, IN" }, relief: ["self", "family"] }), []);
expect("a different name",
  reliefOnly({ household: [kid], respondent: { name: "Morgan Hale", dob: "03/14/1988", address: "Fort Wayne, IN" }, relief: ["self", "family"] }), []);
const three = runChecks(form({ household: [kid, { name: "Sam Avery", protected: true }, { name: "Lee Avery", protected: true }], relief: ["self"] }), TODAY)[0].text;
const threeMsg = runChecks(form({ household: [kid, { name: "Sam Avery", protected: true }, { name: "Lee Avery", protected: true }], relief: ["self"] }), TODAY)[0];
expect("three names stay within 70 words", [`${threeMsg.text} ${threeMsg.example}`.trim().split(/\s+/).length <= 70], [true]);
expect("three names are joined in a sentence", [three.startsWith("Riley Avery, Sam Avery and Lee Avery are marked")], [true]);

// Wording: no advice phrases in any message
const whole = (m) => [m.text, m.example || ""].join(" ");
const samples = [...Object.entries(FORM_MESSAGES).map(([k, fn]) => [k, whole(fn(1, "example", "example"))]), ...Object.entries(FORM_HELP).map(([k, h]) => [k, whole(h)])];
const advice = samples.filter(([, text]) => ADVICE_PHRASES.test(text)).map(([k]) => k);
expect(`advice test on ${samples.length} messages`, advice, []);
const noSource = Object.entries(FORM_MESSAGES).filter(([k, fn]) => !fn(1, "example", "example").src.length).map(([k]) => k);
expect("only the plain consistency messages, and the one that describes the checks, have no source", noSource, ["dateFuture", "sameName", "protectedIsRespondent", "couldNotRead"]);

expect("every help line names a source", Object.entries(FORM_HELP).filter(([, h]) => !h.src.length).map(([k]) => k), []);
const words = (t) => t.trim().split(/\s+/).length;
expect("no message runs past 70 words", samples.filter(([, t]) => words(t) > 70).map(([k, t]) => `${k} (${words(t)})`), []);

const all = Object.entries(FORM_MESSAGES).map(([k, fn]) => [k, fn(1, "example", "example")]);
expect("every message labelled Question asks one", all.filter(([, m]) => m.kind === "question" && !m.text.includes("?")).map(([k]) => k), []);
expect("no message labelled Good to know or Count met asks a question", all.filter(([, m]) => (m.kind === "info" || m.kind === "ok") && m.text.includes("?")).map(([k]) => k), []);
const withEg = [...Object.entries(FORM_MESSAGES).map(([k, fn]) => [k, fn(1, "example", "example")]), ...Object.entries(FORM_HELP)].filter(([, m]) => m.example);
expect("a message with a scenario also names a source", withEg.filter(([, m]) => !m.src.length).map(([k]) => k), []);
expect("messages that carry a scenario so far (every page)", withEg.map(([k]) => k), ["stalkingFew", "harassmentOne", "notWitness", "notWitnessAny", "seeAttachment", "privateDetails", "dateDiffers", "witnessNamed", "secondHand", "relationWord", "actNotChecked", "householdNamed", "severalEvents", "placesElsewhere", "dateNotDate", "sameDatePlace", "protectedNotInRelief", "reliefNoProtected", "reliefHarassmentOnly", "reliefHearing", "harassmentOnly", "dvNotFamily", "dvAlsoNotFamily", "relNotReason", "noCharges", "reasonNotAct", "actNotReason", "dvNoActs", "dvActNotReason", "respondentId", "harassmentNoAddress", "noAddress", "respondentMinor", "twoPeople", "countyLive"]);

// Text checks: wording only. Whether they fire correctly is scored by eval/text-checks.mjs.
const { runTextChecks } = await import("../src/form/text-checks.js");
const worst = runTextChecks(form({ respondent: { name: "Morgan Hale", address: "" }, incidents: [{ ...inc("10/14/2026", "My work"), details: "My SSN is 123-45-6789. He called 260-555-0142 and came to 1420 Oak Street, Apt 3." }] }));
expect("private details: one message for the incident", worst.map(r => `${r.id}#${r.incident}`), ["privateDetails#1"]);
expect("private details: the longest version stays within 70 words", [`${worst[0].text} ${worst[0].example}`.trim().split(/\s+/).length <= 70], [true]);
expect("private details: the Social Security number is masked", [worst[0].text.includes("123-45-6789"), worst[0].text.includes("***-**-6789")], [false, true]);
expect("private details: quotes what it saw", worst[0].seen, ["***-**-6789", "260-555-0142", "1420 Oak Street, Apt 3"]);
const inPlace = runTextChecks(form({ incidents: [{ ...inc("10/14/2026", "My sister’s house, 260-555-0142"), details: "He stood outside for an hour." }] }));
expect("private details: a number in the Place box is said to be in the Place box", [inPlace[0].from, inPlace[0].text.startsWith("Incident 1’s Place box includes")], ["Place box", true]);
const longDate = runTextChecks(form({ incidents: [{ ...inc("on or about 10/14/2026", "My work"), details: "On the 24th of September, 2026, he came to my job. On October 3, 2026 he came back." }] }));
expect("date differs: one question on the incident, quoting the first date", longDate.map(r => `${r.id}#${r.incident}:${r.kind}:${r.seen.join("|")}`), ["dateDiffers#1:question:24th of September, 2026"]);
expect("date differs: repeats the date box as typed", [longDate[0].text.includes("date box says on or about 10/14/2026,")], [true]);
expect("date differs: the longest version stays within 70 words", [`${longDate[0].text} ${longDate[0].example}`.trim().split(/\s+/).length <= 70], [true]);
const away = runTextChecks(form({ county: "St. Joseph", countyReasons: ["happened"], incidents: [inc("10/14/2026", "My mother’s house, Vanderburgh County"), inc("11/02/2026", "A parking garage in Louisville, Kentucky")] }));
expect("places elsewhere: one note about the whole petition, echoed on Filing Reason", away.map(r => `${r.id}:${r.kind}:${r.step}:${r.also}:${r.incident}`), ["placesElsewhere:info:incidents:filing:undefined"]);
expect("places elsewhere: quotes what it saw", away[0].seen, ["Vanderburgh County", "Louisville, Kentucky"]);
expect("places elsewhere: the longest version stays within 70 words", [`${away[0].text} ${away[0].example}`.trim().split(/\s+/).length <= 70], [true]);
expect("places elsewhere: silent when the county reason is not the incidents", runTextChecks(form({ county: "Allen", countyReasons: ["live"], incidents: [inc("10/14/2026", "Marion County")] })).map(r => r.id), []);
// The five two-signal rules: one worst-case wording check each. Firing is scored by eval/text-checks.mjs.
const filerW = { name: "Jordan Avery", self: true };
const textForm = (o, details) => runTextChecks(form({ petitioner: "Jordan Avery", respondent: { name: "Morgan Hale", address: "" }, reasons: ["stalking"], relGroup: "nonfamily", relLine: "stalking", acts: ["stalking"],
  incidents: [{ ...inc("10/14/2026", "My work", [filerW]), details }], ...o }));
const fits70 = (m) => `${m.text} ${m.example}`.trim().split(/\s+/).length <= 70;
const t2_told = textForm({ incidents: [{ ...inc("10/14/2026", "My work", [filerW]), details: "x" }, { ...inc("11/02/2026", "My home", [filerW]), details: "The security guard at my apartment building told me he tried to get in through the back door." }] }, "");
expect("second-hand: a question on that incident only, quoting the teller", t2_told.map(r => `${r.id}#${r.incident}:${r.kind}:${r.seen[0]}`), ["secondHand#2:question:The security guard at my apartment building told me"]);
const t2_rel = textForm({ incidents: [{ ...inc("10/14/2026", "My work", [filerW]), details: "x" }, { ...inc("11/02/2026", "My home", [filerW]), details: "Morgan Hale, my ex-boyfriend, texted me 30 times in an hour." }] }, "");
expect("relationship word: a question, echoed on Relationship", t2_rel.map(r => `${r.id}:${r.kind}:${r.also}:${r.seen[0]}`), ["relationWord:question:relationship:Morgan Hale, my ex-boyfriend"]);
const t2_cruelty = textForm({ reasons: ["dv", "stalking"], relGroup: "family", relLine: "dating", acts: ["fear", "stalking"], incidents: [{ ...inc("10/14/2026", "My work", [filerW]), details: "x" }, { ...inc("11/02/2026", "My home", [filerW]), details: "He kicked our little dog across the room." }] }, "");
expect("act not checked: a note, echoed on Committed Acts", t2_cruelty.map(r => `${r.id}:${r.kind}:${r.also}:${r.seen[0]}`), ["actNotChecked:info:acts:kicked our little dog"]);
const t2_kid = textForm({ household: [{ name: "Riley Jordan Avery-Whitfield", protected: false }], incidents: [{ ...inc("10/14/2026", "My work", [filerW]), details: "x" }, { ...inc("11/02/2026", "My home", [filerW]), details: "He grabbed my little daughter Riley by the arm." }] }, "");
expect("household member: a note, echoed on Household Members", t2_kid.map(r => `${r.id}:${r.kind}:${r.also}:${r.seen[0]}`), ["householdNamed:info:household:grabbed my little daughter Riley"]);
const t2_several = textForm({}, "On the 3rd of October, 2026 he called 40 times. On the 9th of October, 2026 he came to my work.");
expect("several events: one question beside the date question, quoting both dates", t2_several.map(r => `${r.id}:${r.kind}`), ["dateDiffers:question", "severalEvents:question"]);
expect("several events: quotes both dates", t2_several[1].seen, ["3rd of October, 2026", "9th of October, 2026"]);
expect("two-signal messages stay within 70 words in the longest versions", [t2_told, t2_rel, t2_cruelty, t2_kid, t2_several].flat().filter(m => !fits70(m)).map(m => m.id), []);
expect("at most two text messages on one incident, in priority order",
  textForm({ household: [{ name: "Riley Avery", protected: false }] }, "My ex-husband Morgan punched me and threatened to take Riley. My number is 260-555-0142. The next day he came back.").map(r => r.id), ["privateDetails", "relationWord"]);
expect("the worked examples in the demo raise no text message", [textForm({}, "He was waiting by my car when I finished my shift and stood in front of the door so I could not get in."), textForm({}, "He followed me from the bus stop to my building and waited outside for about an hour.")].flat().map(r => r.id), []);
const t2_unread = textForm({ acts: [] }, "El 3 de mayo me golpeó en la cara y me quitó el teléfono. Mi número es 260-555-0142.");
expect("could not read: shown with the private-details note, and nothing else is said about that description", t2_unread.map(r => `${r.id}:${r.kind}`), ["privateDetails:info", "couldNotRead:info"]);
expect("could not read: quotes the opening words only", t2_unread[1].seen, ["El 3 de mayo me …"]);
const t2_attached = textForm({}, "See Attachment.");
expect("could not read: an attachment is said not to be read", [t2_attached[0].id, t2_attached[0].text.includes("do not read attached files")], ["couldNotRead", true]);
const t2_present = textForm({ household: [{ name: "Riley Jordan Avery-Whitfield", protected: true }] }, "He screamed at me in front of my little daughter Riley until the neighbors came out.");
expect("person present: a question on the incident, quoting the words", t2_present.map(r => `${r.id}:${r.kind}:${r.seen[0]}`), ["witnessNamed:question:in front of my little daughter Riley"]);
expect("could not read and person present stay within 70 words", [t2_unread, t2_attached, t2_present].flat().filter(m => !fits70(m)).map(m => m.id), []);
expect("every text message says which box it read", [inPlace, longDate, away, worst, t2_told, t2_rel, t2_cruelty, t2_kid, t2_several, t2_unread, t2_attached, t2_present].flat().filter(r => !r.from || !r.fromText).map(r => r.id), []);
expect("text checks say nothing about a plain description", runTextChecks(form({ incidents: [inc("10/14/2026", "My work")] })).map(r => r.id), []);

// Copying the open items: the same words as the page, nothing added.
const { itemsAsText, openItems } = await import("../src/form/copy-text.js");
const COPY_STEPS = ["filing", "household", "respondent", "relationship", "acts", "incidents", "relief"];
const COPY_NAMES = { filing: "Filing Reason", household: "Household Members", respondent: "Respondent", relationship: "Relationship", acts: "Committed Acts", incidents: "Incident Details", relief: "Relief" };
const oneInc = form({ petitioner: "Jordan Avery", respondent: { name: "Morgan Hale", address: "", dob: "01/01/1990" }, reasons: ["stalking"], relGroup: "nonfamily", relLine: "stalking", acts: ["stalking"], incidents: [inc("10/14/2026", "My work")] });
const oneMsgs = runChecks(oneInc, TODAY);
const oneText = itemsAsText(oneMsgs, COPY_STEPS, COPY_NAMES);
const stalk = oneMsgs.find(m => m.id === "stalkingFew");
expect("copy: the heading counts the open items", [oneText.split("\n")[0]], [`Petition Check: ${openItems(oneMsgs).length} ${openItems(oneMsgs).length === 1 ? "item" : "items"} to look at before filing`]);
expect("copy: says it is information and that nothing blocks filing", [oneText.split("\n")[1]], ["Legal information, not legal advice. None of these stops a petition from being filed."]);
expect("copy: carries the message, its scenario and its source address word for word", [oneText.includes(stalk.text), oneText.includes(`For example: ${stalk.example}`), oneText.includes("https://www.in.gov/courts/iocs/files/center-bb-po-form-po-0102.pdf")], [true, true, true]);
expect("copy: every open item is in it, each under its step", [openItems(oneMsgs).every(m => oneText.includes(m.text)), oneText.includes("\nIncident Details\n")], [true, true]);
const twoMsgs = runChecks({ ...oneInc, incidents: [inc("10/14/2026", "My work"), inc("11/02/2026", "My home")] }, TODAY);
expect("copy: a Count met note is not an open item", [twoMsgs.some(m => m.kind === "ok"), itemsAsText(twoMsgs, COPY_STEPS, COPY_NAMES).includes("Count met")], [true, false]);
expect("copy: adds no advice wording of its own", [ADVICE_PHRASES.test(itemsAsText([], COPY_STEPS, COPY_NAMES))], [false]);
const copyText = itemsAsText([...oneMsgs, ...longDate], COPY_STEPS, COPY_NAMES);
expect("copy: an item from a description says where it was read", [copyText.includes("Question (from the description): Incident 1’s date box says")], [true]);
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
