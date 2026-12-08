import "./form.css";
import { esc, toast } from "../util.js";
import { initSafeExit, beforeSafeExit } from "../safe-exit.js";
import { runTextChecks } from "./text-checks.js";
import { COUNTIES } from "./places.js";
import { runChecks } from "./checks.js";
import { KIND_LABEL, FORM_HELP } from "./messages.js";
import { itemsAsText, openItems } from "./copy-text.js";

/* ================================================================
   Form demo: seven steps of the court's online form, mocked, with a
   switch that turns Petition Check's field checks off and on.
   With checks off the page applies only the rules the court's form
   applies today (is each required item filled in). Nothing is stored
   or sent; reloading the page clears it.
   ================================================================ */
const PETITIONER = "Jordan Avery"; // fictional account holder for the demo


// Question wording follows the court's form.
const COUNTY_REASONS = [
  ["respondent", "the Respondent lives in this county."],
  ["happened", "the incident(s) of domestic or family violence, stalking, sex offense, or harassment happened in this county."],
  ["live", "I live in this county."]
];
const REASONS = [
  ["dv", "I am or have been a victim of domestic or family violence;"],
  ["sex", "I am or have been a victim of a sex offense;"],
  ["stalking", "I am or have been a victim of stalking."],
  ["harassment", "I am or have been a victim of repeated acts of harassment."]
];
const FAMILY_LINES = [
  ["spouse", "the Respondent is my spouse;"],
  ["exspouse", "the Respondent used to be my spouse;"],
  ["resided", "the Respondent and I resided together in an intimate relationship;"],
  ["dating", "the Respondent and I are dating, or have dated, each other;"],
  ["sexual", "the Respondent and I are, or have been, engaged in a sexual relationship;"],
  ["child", "the Respondent and I have a child in common;"],
  ["blood", "the Respondent and I are related by blood or adoption. The Respondent is my", true],
  ["marriage", "the Respondent and I are, or used to be, related by marriage. The Respondent is my", true],
  ["guardian", "the Respondent is, or used to be, my guardian;"],
  ["ward", "the Respondent is, or used to be, my ward;"],
  ["custodian", "the Respondent is, or used to be, my custodian;"],
  ["foster", "the Respondent is, or used to be, my foster parent; or,"],
  ["minor", "I am a minor child of a person in one of the types of relationships described above."]
];
const NONFAMILY_LINES = [
  ["stalking", "the Respondent has committed stalking against me."],
  ["sex", "the Respondent has committed a sex offense against me."],
  ["harassment", "the Respondent has committed repeated acts of harassment against me."]
];
const ACTS = [
  ["attempt", "the Respondent attempted to cause physical harm to me;"],
  ["threat", "the Respondent threatened to cause physical harm to me;"],
  ["harm", "the Respondent did cause physical harm to me;"],
  ["fear", "the Respondent placed me in fear of physical harm;"],
  ["sexual", "the Respondent caused me to involuntarily engage in sexual activity by force, threat of force, or duress;"],
  ["stalking", "the Respondent committed stalking against me;"],
  ["sex", "the Respondent committed a sex offense against me;"],
  ["animal", "the Respondent committed an act of animal cruelty by beating, torturing, mutilating, or killing a vertebrate animal without justification with an intent to threaten, intimidate, coerce, harass or terrorize a family or household member."],
  ["harassment", "the Respondent committed repeated acts of harassment against me."]
];
// The court's step list, in the court's order. "live" steps are mocked here because Petition Check
// has something to compare on them. "skip" and "later" steps would be the same with checks off or
// on, so they are listed and not built; "later" ones come after the last mocked step and are greyed
// out the way the court's list greys out steps that have not been reached.
const STEPS = [
  ["filing", "Filing Reason", "live"], ["protected", "Protected Person", "skip"], ["household", "Household Members", "live"],
  ["respondent", "Respondent", "live"], ["relationship", "Relationship", "live"], ["cases", "Cases", "skip"],
  ["acts", "Committed Acts", "live"], ["incidents", "Incident Details", "live"], ["relief", "Relief", "live"],
  ["address", "Public Mailing Address", "later"], ["notifications", "Notifications", "later"], ["sign", "Sign Petition", "later"],
  ["view", "View Petition", "later"], ["confidential", "View Confidential Form", "later"], ["exclusion", "View Notice Of Exclusion", "later"],
  ["appearance", "View Appearance Form", "later"], ["envelope", "E-File Envelope", "later"], ["submit", "Submit Petition", "later"],
  ["complete", "Complete", "later"]
];
const LIVE = [...STEPS.filter(s => s[2] === "live").map(s => s[0]), "summary"]; // the summary is ours, not a court step
const STEP_NAME = { ...Object.fromEntries(STEPS.map(s => [s[0], s[1]])), summary: "Demo summary" };

// Relief items as shown in the court's tutorial, without their detail fields. The three groups and
// their headings are the court's: the form already tells every filer which items need a hearing.
const RELIEF = [
  { title: "I am asking the Court to order the following relief", items: [
    ["self", "Prohibit the Respondent from committing, or threatening to commit, acts of domestic or family violence, stalking, or sex offenses against me;"],
    ["family", "Prohibit the Respondent from committing, or threatening to commit, acts of domestic or family violence, stalking, or sex offenses against my family or household members, whose names are:"],
    ["contact", "Prohibit the Respondent from harassing, annoying, telephoning, contacting, or directly or indirectly communicating with me;"],
    ["stayaway", "Order the Respondent to stay away from my residence, school, place of employment, or other place;"],
    ["places", "Order the Respondent to stay away from the following location(s) frequented by my family or household member(s), which may include a residence, school, or place of employment."]
  ] },
  { note: "NOTE: The following requested relief may be granted immediately by the Judge, but the Court must hold a hearing within thirty (30) days:", items: [
    ["evict", "Evict the Respondent from my residence;"],
    ["possession", "Order the Respondent to give me possession and use of the residence, an automobile/other motor vehicle, or other necessary personal items;"],
    ["animals", "Prohibit Respondent from removing, transferring, injuring, concealing, harming, attacking, mistreating, threatening to harm, or otherwise disposing of the animal(s) listed. (Limit 5)"],
    ["animalcare", "Order that I will have the exclusive possession, care, custody, or control of an animal(s) owned, possessed, kept, or cared for by myself, the Respondent, a minor child of myself or the Respondent, or any other family or household member listed. (Limit 5)"],
    ["other", "Order the following additional relief necessary to provide for my safety and welfare and the safety and welfare of my family or household members."]
  ] },
  { note: "NOTE: The following requested relief may be granted ONLY after notice to the Respondent and at a hearing to be held within thirty (30) days:", items: [
    ["parenting", "Specify the arrangements for parenting time with our minor child(ren);"],
    ["supervised", "Require that parenting time be supervised by a third party;"],
    ["deny", "Deny the Respondent parenting time;"],
    ["fees", "Order the Respondent to pay my attorney fees;"],
    ["rent", "Order the Respondent to pay rent for my residence;"],
    ["mortgage", "Order the Respondent to make payment on a mortgage for my residence;"],
    ["childsupport", "Order the Respondent to pay child support for our minor child(ren);"],
    ["maintenance", "Order the Respondent to pay support/maintenance for me;"],
    ["reimburse", "Order the Respondent to reimburse me for expenses related to the domestic or family violence, stalking, or sex offense;"],
    ["firearm", "Prohibit the Respondent from using or possessing a firearm, ammunition, or deadly weapon;"],
    ["surrender", "Order the Respondent to surrender firearm(s), ammunition, or deadly weapon(s) to a specified law enforcement agency;"],
    ["wireless", "Order a wireless service provider to transfer to me the right to continued use of, and financial responsibility for, telephone number(s) used by me or by a minor child in my custody. (Limit 10)"]
  ] }
];
// The items under the two headings that call for a hearing (every group after the first)
const HEARING_RELIEF = new Set(RELIEF.slice(1).flatMap(g => g.items.map(([v]) => v)));
const HOUSEHOLD_MAX = 9; // the court's form hides "Add Person" once nine people are listed

/* ---------------------------------------------------------------- state */
function emptyState(){
  return { county: "", countyReasons: new Set(), reasons: new Set(), relGroup: "", relLine: "", relText: { blood: "", marriage: "" }, acts: new Set(), incidents: [],
    household: [], respondent: { last: "", first: "", middle: "", dob: "", ssn: "", hair: "", eye: "", address: "" }, relief: new Set() };
}
let state = emptyState();
let checksOn = false;
let textOn = false;      // the third position of the switch: also read the incident descriptions
let step = "filing";
const tried = new Set();   // steps where Next was pressed with required items missing
let editing = -1;          // incident being edited in the dialog, or -1 for a new one
let editingPerson = -1;    // household member being edited in the dialog, or -1 for a new one

const EXAMPLES = {
  gaps: () => ({
    county: "Allen", countyReasons: new Set(["live", "happened"]), reasons: new Set(["stalking"]),
    relGroup: "nonfamily", relLine: "stalking", relText: { blood: "", marriage: "" }, acts: new Set(["fear"]),
    incidents: [{ date: "last month", place: "Parking lot outside my work", details: "My coworker told me he was waiting by my car again after my shift ended.", witnesses: [{ name: "Dana Whitfield", self: false }] }],
    household: [{ last: "Avery", first: "Riley", dob: "", age: "9", protected: true }],
    respondent: { last: "Hale", first: "Morgan", middle: "", dob: "", ssn: "", hair: "Brown", eye: "", address: "" },
    relief: new Set(["self", "contact"])
  }),
  complete: () => ({
    county: "Allen", countyReasons: new Set(["live", "happened"]), reasons: new Set(["stalking"]),
    relGroup: "nonfamily", relLine: "stalking", relText: { blood: "", marriage: "" }, acts: new Set(["fear", "stalking"]),
    incidents: [
      { date: "10/14/2026", place: "Parking lot outside my work", details: "He was waiting by my car when I finished my shift and stood in front of the door so I could not get in.", witnesses: [{ name: PETITIONER, self: true }, { name: "Dana Whitfield", self: false }] },
      { date: "11/02/2026", place: "Outside my apartment building", details: "He followed me from the bus stop to my building and waited outside for about an hour.", witnesses: [{ name: PETITIONER, self: true }] }
    ],
    household: [{ last: "Avery", first: "Riley", dob: "", age: "9", protected: true }],
    respondent: { last: "Hale", first: "Morgan", middle: "", dob: "03/14/1988", ssn: "", hair: "Brown", eye: "", address: "Fort Wayne, IN" },
    relief: new Set(["self", "family", "contact"])
  })
};

/* Fictional answers for one page at a time. Each starts from the complete example above and changes
   only what is needed to show one check on that page, so nothing else on the page is flagged. */
const base = (change) => { const s = EXAMPLES.complete(); change?.(s); return s; };
const harassmentBase = (change) => base(s => { s.reasons = new Set(["harassment"]); s.relLine = "harassment"; s.acts = new Set(["harassment"]); change?.(s); });
const nextYear = () => `10/14/${new Date().getFullYear() + 1}`; // always in the future, whenever the demo is run
const CLEAN = ["clean", "Nothing to flag", base];
const PAGE_EXAMPLES = {
  filing: [
    ["harassment", "Harassment only", harassmentBase],
    ["later", "Disagrees with a later step", () => base(s => { s.acts = new Set(["fear"]); })],
    CLEAN
  ],
  respondent: [
    ["noid", "No birth date or SSN", () => base(s => { s.respondent.dob = ""; })],
    ["noaddress", "No address", () => base(s => { s.respondent.address = ""; })],
    ["harassaddress", "Harassment only, no address", () => harassmentBase(s => { s.respondent.address = ""; })],
    ["minor", "Under 18", () => base(s => { s.respondent.dob = "05/01/2012"; })],
    ["two", "Two names", () => base(s => { s.respondent.first = "Morgan and Lee"; })],
    ["same", "Same name as filer", () => base(s => { [s.respondent.first, s.respondent.last] = PETITIONER.split(" "); })],
    CLEAN
  ],
  relationship: [
    ["dv", "Domestic violence, not family", () => base(s => { s.reasons = new Set(["dv"]); s.relLine = "harassment"; s.acts = new Set(["harm"]); })],
    ["dvalso", "Domestic violence and stalking, not family", () => base(s => { s.reasons = new Set(["dv", "stalking"]); s.acts = new Set(["harm", "stalking"]); })],
    ["mismatch", "Stalking here, not on Filing Reason", () => base(s => { s.reasons = new Set(["sex"]); s.acts = new Set(["sex"]); })],
    CLEAN
  ],
  acts: [
    ["missing", "Stalking not ticked here", () => base(s => { s.acts = new Set(["fear"]); })],
    ["extra", "Harassment ticked only here", () => base(s => { s.acts.add("harassment"); })],
    ["dvnone", "Domestic violence, none of its acts", () => base(s => { s.reasons = new Set(["dv", "stalking"]); s.relGroup = "family"; s.relLine = "dating"; s.acts = new Set(["stalking"]); })],
    ["dvact", "Family member, physical harm ticked", () => base(s => { s.relGroup = "family"; s.relLine = "dating"; s.acts = new Set(["harm", "stalking"]); })],
    CLEAN
  ],
  incidents: [
    ["one", "Stalking, one incident", () => base(s => { s.incidents.length = 1; })],
    ["harassone", "Harassment, one incident", () => harassmentBase(s => { s.incidents.length = 1; })],
    ["nodate", "Date is not a date", () => base(s => { s.incidents[0].date = "last month"; })],
    ["future", "Date in the future", () => base(s => { s.incidents[1].date = nextYear(); })],
    ["witness", "Filer not a witness", () => base(s => { s.incidents[0].witnesses = [{ name: "Dana Whitfield", self: false }]; })],
    ["nowitness", "Filer at no incident", () => base(s => { s.incidents.forEach(inc => { inc.witnesses = [{ name: "Dana Whitfield", self: false }]; }); })],
    ["attach", "See Attachment, no file", () => base(s => { s.incidents[1].details = "See Attachment"; })],
    ["private", "Phone number in the description", () => base(s => { s.incidents[1].details += " Since then he keeps calling my new number, 260-555-0142."; })],
    ["datediff", "Another date in the description", () => base(s => { s.incidents[1].details = "On November 12, 2026, he followed me from the bus stop to my building and waited outside for about an hour."; })],
    ["told", "Told by someone else", () => base(s => { s.incidents[0].details = "My coworker told me he was waiting by my car again after my shift ended."; })],
    ["relword", "Relationship word", () => base(s => { s.incidents[1].details = "My ex-husband Morgan followed me from the bus stop to my building and waited outside for about an hour."; })],
    ["actword", "Act not checked", () => base(s => { s.incidents[0].details += " He punched me in the arm when I tried to get past."; })],
    ["member", "Household member named", () => base(s => { s.household.push({ last: "Avery", first: "Sam", dob: "", age: "6", protected: false }); s.incidents[1].details = "He grabbed Sam by the arm outside my apartment building and would not let go."; })],
    ["several", "Two events in one box", () => base(s => { s.incidents.length = 1; s.incidents[0].details = "On October 14 he was waiting by my car when I finished my shift. The next day he followed me home."; })],
    ["present", "Person not on the witness list", () => base(s => { s.incidents[1].details = "Dana and I were walking from the bus stop when he followed us to my building and waited outside for about an hour."; })],
    ["unread", "Not in English", () => base(s => { s.incidents[1].details = "Me siguió desde la parada del autobús hasta mi edificio y esperó afuera como una hora."; })],
    ["elsewhere", "Places in another county", () => base(s => { s.incidents[0].place = "Parking lot outside my work, Marion County"; s.incidents[1].place = "Outside my apartment building, Marion County"; })],
    ["same", "Same date and place twice", () => base(s => { s.incidents[1].date = s.incidents[0].date; s.incidents[1].place = s.incidents[0].place; })],
    CLEAN
  ],
  relief: [
    ["unnamed", "Protected person not named", () => base(s => { s.relief.delete("family"); })],
    ["nobody", "Family item, no one marked", () => base(s => { s.household[0].protected = false; })],
    ["harassment", "Harassment only", harassmentBase],
    ["hearing", "Items that need a hearing", () => base(s => { s.relief.add("evict"); s.relief.add("firearm"); })],
    ["resp", "Respondent marked as protected", () => base(s => { s.household.push({ last: s.respondent.last, first: s.respondent.first, dob: "", age: "38", protected: true }); })],
    CLEAN
  ]
};

/* ------------------------------------------------- the form's own rules */
// What the court's form enforces today: required items are filled in. Nothing more.
function formErrors(id){
  const e = [];
  if (id === "filing"){
    if (!state.county) e.push("Select a county.");
    if (!state.countyReasons.size) e.push("Check at least one reason this case is filed in this county.");
    if (!state.reasons.size) e.push("Check at least one reason you are filing this Petition.");
  } else if (id === "relationship"){
    if (!state.relGroup || !state.relLine) e.push("Check the line which best applies.");
    // As on the court's form: a line that ends "The Respondent is my ___" needs the blank filled in.
    else if (state.relLine in state.relText && !state.relText[state.relLine].trim()) e.push("Fill in the blank on the line you checked.");
  } else if (id === "acts"){
    if (!state.acts.size) e.push("Check at least one act.");
  } else if (id === "respondent"){
    if (!state.respondent.last.trim() || !state.respondent.first.trim()) e.push("Last Name and First Name are required.");
  } else if (id === "relief"){
    if (!state.relief.size) e.push("Check at least one item of relief.");
  } else if (id === "incidents"){
    if (!state.incidents.length) e.push("You must supply at least one incident.");
    else if (state.incidents.some(i => !i.witnesses.length)) e.push("At least one witness is required for each incident.");
  }
  return e;
}
const formSteps = LIVE.filter(s => s !== "summary");
const personName = h => `${h.first} ${h.last}`.trim();
const NUMBER_WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const stepCount = () => `${NUMBER_WORD[formSteps.length] || formSteps.length} steps`;
/* The answers as plain data, for both layers of checks. */
function answers(){
  const r = state.respondent;
  return {
    county: state.county, countyReasons: [...state.countyReasons],
    reasons: [...state.reasons], relGroup: state.relGroup, relLine: state.relLine, acts: [...state.acts], incidents: state.incidents,
    household: state.household.map(h => ({ name: personName(h), protected: h.protected })),
    petitioner: PETITIONER,
    respondent: { name: `${r.first} ${r.last}`.trim(), middle: r.middle, dob: r.dob, ssn: r.ssn, address: r.address },
    relief: [...state.relief], hearingRelief: [...state.relief].filter(v => HEARING_RELIEF.has(v))
  };
}
/* Field checks always; the text checks only in the third position of the switch. */
const textChecks = () => runTextChecks(answers());
const checks = () => [...runChecks(answers()), ...(textOn ? textChecks() : [])];

/* ------------------------------------------------------------ rendering */
const $ = id => document.getElementById(id);
const optList = (name, type, items, selected, extra = "") => items.map(([v, label]) =>
  `<label><input type="${type}" name="${name}" value="${v}" ${selected(v) ? "checked" : ""} ${extra}><span>${esc(label)}</span></label>`).join("");
const errorBox = id => tried.has(id) && formErrors(id).length
  ? `<p class="alert danger" role="alert">${formErrors(id).map(esc).join(" ")}</p>` : "";

function renderFiling(){
  return `<h2>Filing Reason</h2><hr>${errorBox("filing")}
    <p class="alert info">You may choose the court where you want this petition filed. You are not required to select a court. If you have no preference, your petition will still be filed.</p>
    <div class="pair">
      <div class="field"><label for="county">In what County are you filing this petition? <span class="req">*</span></label>
        <select id="county"><option value="">- please select -</option>${COUNTIES.map(c => `<option ${c === state.county ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
      <div class="field"><label for="court">In what Court are you filing this petition?</label>
        <select id="court"><option>None</option></select></div>
    </div>
    <p class="q" id="q-cr">This case is filed in this county because <em>(Check those which apply):*</em></p>
    <div class="opts" role="group" aria-labelledby="q-cr">${optList("countyReasons", "checkbox", COUNTY_REASONS, v => state.countyReasons.has(v))}</div>
    ${helpNote(FORM_HELP.countyLive)}
    <p class="q" id="q-r">I am filing this Petition for myself because <em>(Check those which apply):*</em></p>
    <div class="opts" role="group" aria-labelledby="q-r">${optList("reasons", "checkbox", REASONS, v => state.reasons.has(v))}</div>
    ${helpNote(FORM_HELP.noCharges)}
    <p class="alert warn only-off">If the Petition is based on repeated acts of harassment only, it would be helpful to provide an address for the Respondent. The Court is required to hold a hearing and send notice to the Respondent when the petition is based on harassment alone.</p>`;
}
function relLines(group, items){
  const off = state.relGroup === group ? "" : "disabled";
  return items.map(([v, label, hasText]) => `<label><input type="radio" name="relLine-${group}" value="${v}" ${state.relGroup === group && state.relLine === v ? "checked" : ""} ${off}><span>${esc(label)}</span></label>${
    hasText ? `<input type="text" data-reltext="${v}" aria-label="The Respondent is my" value="${esc(state.relText[v])}" ${off}>` : ""}`).join("");
}
function renderRelationship(){
  return `<h2>Relationship between the Respondent and the Protected Person</h2><hr>${errorBox("relationship")}
    <p class="q" id="q-rel">The Respondent’s relationship to me is: <em>(Check only the line which best applies):*</em></p>
    <div class="opts" role="group" aria-labelledby="q-rel">
      <label><input type="radio" name="relGroup" value="family" ${state.relGroup === "family" ? "checked" : ""}><span><strong>The Respondent is a family or household member.</strong></span></label>
      <div class="opts sub" id="sub-family">${relLines("family", FAMILY_LINES)}</div>
      <label><input type="radio" name="relGroup" value="nonfamily" ${state.relGroup === "nonfamily" ? "checked" : ""}><span><strong>If Respondent is not a family or household member as indicated above, but Respondent has committed stalking, a sex offense, or repeated acts of harassment (check only the line below which best applies):</strong></span></label>
      <div class="opts sub" id="sub-nonfamily">${relLines("nonfamily", NONFAMILY_LINES)}</div>
    </div>`;
}
function renderActs(){
  return `<h2>Act(s) committed by the Respondent</h2><hr>${errorBox("acts")}
    <p class="q" id="q-acts">The Respondent has committed the following act(s) of domestic or family violence, stalking, a sex offense, or harassment <em>(Check those which apply):*</em></p>
    <div class="opts" role="group" aria-labelledby="q-acts">${optList("acts", "checkbox", ACTS, v => state.acts.has(v))}</div>`;
}
function renderIncidents(){
  const textNotes = textChecks();   // drawn every time, shown only in the third position of the switch
  const cards = state.incidents.map((inc, i) => `
    <div class="card">
      <div class="card-title"><span>Incident ${i + 1} : ${esc(inc.date)} : ${esc(inc.place)}</span>
        <span class="tools"><button class="btn btn-default btn-xs" type="button" data-edit="${i}" title="Edit" aria-label="Edit incident ${i + 1}"><span class="ic edit" aria-hidden="true">✎</span></button><button class="btn btn-default btn-xs" type="button" data-remove="${i}" title="Remove" aria-label="Remove incident ${i + 1}"><span class="ic no" aria-hidden="true">✖</span></button></span></div>
      <div class="lbl">Incident Details:</div>
      <div class="details">${esc(inc.details)}</div>
      ${textNotes.filter(m => m.incident === i + 1).map(textNote).join("")}
      <hr>
      <p class="alert warn">List the names of all of the people who were present during the incident. You must include your own name if you were present.</p>
      <div class="wit-head">
        <div class="lbl">Witness(es):<span class="req">*</span></div>
        <div class="wit-add">
          ${inc.witnesses.some(w => w.self) ? "" : `<button class="btn btn-default" type="button" data-addme="${i}">Add me (${esc(PETITIONER)})</button>`}
          <input type="text" id="wit-${i}" aria-label="Name of another witness for incident ${i + 1}" placeholder="Another person’s name" autocomplete="off">
          <button class="btn btn-default" type="button" data-addwit="${i}">Add Witness</button>
        </div>
      </div>
      ${inc.witnesses.length ? `<div class="wit-row">${inc.witnesses.map((w, k) => `<div class="wit"><span>${esc(w.name)}${w.self ? " (me)" : ""}</span><button class="btn btn-default btn-xs" type="button" data-unwit="${i}:${k}" title="Remove" aria-label="Remove ${esc(w.name)}"><span class="ic no" aria-hidden="true">✖</span></button></div>`).join("")}</div>`
        : `<p class="alert danger" style="margin-top:5px">At least one witness is required</p>`}
      <hr>
      <div class="wit-head">
        <div class="lbl">File(s):</div>
        <div class="wit-add"><button class="btn btn-default" type="button" data-addfile="${i}">Upload</button></div>
      </div>
      ${(inc.files || []).length ? `<div class="wit-row">${inc.files.map((f, k) => `<div class="wit"><span>${esc(f)}</span><button class="btn btn-default btn-xs" type="button" data-unfile="${i}:${k}" title="Remove" aria-label="Remove ${esc(f)}"><span class="ic no" aria-hidden="true">✖</span></button></div>`).join("")}</div>` : ""}
      <p class="mocknote">Mock: “Upload” adds a made-up file name. Nothing is uploaded.</p>
    </div>`).join("");
  return `<h2>Incident Details</h2><hr>${tried.has("incidents") && state.incidents.length && formErrors("incidents").length ? errorBox("incidents") : ""}
    <p class="alert info">Using your own words, explain what happened, where it happened, when it happened, how it happened, and who was there.</p>
    <div class="inc-head"><h4>Incident(s) - (List each incident separately)</h4><button class="btn btn-default btn-xs" type="button" id="addInc"><span class="ic plus" aria-hidden="true">✚</span>Add Incident</button></div>
    ${state.incidents.length ? `<hr>${textNotes.filter(m => !m.incident).map(textNote).join("")}${cards}` : `<p class="alert danger">You must supply at least one incident.</p>`}`;
}
const srcLine = (src) => src.length ? `<div class="src">Source: ${src.map(s => s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)).join("; ")}</div>` : "";
const egLine = (m) => m.example ? `<p class="eg"><strong>For example:</strong> ${esc(m.example)}</p>` : "";
function flagList(list){
  return `<ul class="flags">${list.map(m => `<li class="flag ${m.kind}"><span class="kind">${KIND_LABEL[m.kind]}${m.fromText ? ` · from the ${m.from}` : ""}</span><p>${esc(m.text)}</p>${egLine(m)}${srcLine(m.src)}</li>`).join("")}</ul>`;
}
/* A text check's message: on the card of the incident whose text set it off, or above the cards
   when it is about all of them. */
const textNote = (m) => `<div class="pc-note only-text ${m.kind}"><span class="pc-tag">Petition Check · from ${m.incident ? "this" : "the"} ${m.from} · ${KIND_LABEL[m.kind]}</span><p>${esc(m.text)}</p>${egLine(m)}${srcLine(m.src)}</div>`;
/* A help line of ours inside the court's form. Hidden when the checks are off. */
const helpNote = (h) => `<div class="pc-note only-on"><span class="pc-tag">Petition Check</span><p>${esc(h.text)}</p>${egLine(h)}${srcLine(h.src)}</div>`;
function renderSummary(){
  const missing = formSteps.filter(s => formErrors(s).length);
  const all = checks();
  const raised = all.filter(m => m.kind !== "ok");
  const formLine = missing.length
    ? `Required items are still missing on: ${missing.map(s => STEP_NAME[s]).join(", ")}.`
    : `Every required item on these ${stepCount()} is filled in. The form reports nothing else and lets the petition continue.`;
  return `<h2>Demo summary</h2><hr>
    <p>The same answers, as each version of the form sees them.</p>
    <div class="summary-box"><b>Form as it is today</b>${esc(formLine)}</div>
    <div class="summary-box"><b>With Petition Check</b>${checksOn
      ? (raised.length ? `${raised.length} ${raised.length === 1 ? "item" : "items"} to look at before filing, listed below. None of them stops the petition from continuing.` : `Nothing to look at on these ${stepCount()}.`)
      : "Switch to “With Petition Check” above to see what the checks add for these answers."}</div>`;
}
function renderHousehold(){
  const cards = state.household.map((h, i) => `
    <div class="card person">
      <div class="card-title"><span>${esc(personName(h))}</span>
        <span class="tools"><button class="btn btn-default btn-xs" type="button" data-editperson="${i}" title="Edit" aria-label="Edit ${esc(personName(h))}"><span class="ic edit" aria-hidden="true">✎</span></button><button class="btn btn-default btn-xs" type="button" data-removeperson="${i}" title="Remove" aria-label="Remove ${esc(personName(h))}"><span class="ic no" aria-hidden="true">✖</span></button></span></div>
      <div>Age ${esc(h.age)}</div>
      <label class="inline"><input type="checkbox" data-protect="${i}" ${h.protected ? "checked" : ""}> Needs Protected</label>
    </div>`).join("");
  return `<h2>Additional Household Members</h2><hr>
    <p>Please list all people currently living in your home and specify if they also need protection.</p>
    <div class="card pad20">
      <div class="inc-head"><h4>Additional Family or Household Members</h4>${state.household.length < HOUSEHOLD_MAX ? `<button class="btn btn-default btn-xs" type="button" id="addPerson"><span class="ic plus" aria-hidden="true">✚</span>Add Person</button>` : ""}</div>
      <p class="alert warn" style="margin-top:20px">Please be advised that IDACS/NCIC will only allow 9 protected household members per order. If you have more than 9 household members who need protection, a second petition must be filed, and a separate order must grant protection for the additional household members that need protection.</p>
      ${state.household.length ? `<hr><div class="people">${cards}</div>` : ""}
    </div>`;
}
function renderRespondent(){
  const r = state.respondent;
  const field = (key, label, extra = "") => `<div class="field"><label for="r-${key}">${label}</label><input type="text" id="r-${key}" data-resp="${key}" value="${esc(r[key])}" autocomplete="off" ${extra}></div>`;
  return `<h2>Respondent</h2><hr>${errorBox("respondent")}
    <div class="grid3">
      ${field("last", `Last Name <span class="req">*</span>`)}${field("first", `First Name <span class="req">*</span>`)}${field("middle", "Middle Name")}
      ${field("dob", "Birth Date", `placeholder="MM/DD/YYYY"`)}${field("ssn", "SSN", `placeholder="made-up digits only" maxlength="11" inputmode="numeric"`)}<div></div>
    </div>
    <p class="mocknote">Mock: this page is not the court’s. Use made-up details only, never a real Social Security number.</p>
    <h4>Address(es):</h4>
    <p>An address is not required to complete and submit this petition. This information is necessary to serve the Respondent with a copy of the order, if one is granted.</p>
    ${field("address", "Address")}
    <h4>Party Description:</h4>
    <div class="grid3">${field("hair", "Hair Color")}${field("eye", "Eye Color")}<div></div></div>`;
}
function renderRelief(){
  const protectedNames = state.household.filter(h => h.protected).map(personName);
  const group = (g, n) => `
    ${g.title ? `<p class="q" id="q-relief${n}">${esc(g.title)} <em>(Check all which apply):</em></p>` : `<hr><p class="q note" id="q-relief${n}">${esc(g.note)}</p>`}
    <div class="opts" role="group" aria-labelledby="q-relief${n}">${g.items.map(([v, label]) =>
      `<label><input type="checkbox" name="relief" value="${v}" ${state.relief.has(v) ? "checked" : ""}><span>${esc(label)}</span></label>${
        v === "family" ? `<ol class="names" id="reliefNames" ${state.relief.has("family") ? "" : "hidden"}>${protectedNames.map(nm => `<li>${esc(nm)}</li>`).join("")}</ol>` : ""}`).join("")}</div>`;
  return `<h2>Requested Relief</h2><hr>${errorBox("relief")}${RELIEF.map(group).join("")}
    <p class="mocknote">Mock: the relief items are the ones shown in the court’s tutorial, without their detail fields.</p>`;
}
const RENDER = { filing: renderFiling, household: renderHousehold, respondent: renderRespondent, relationship: renderRelationship, acts: renderActs, incidents: renderIncidents, relief: renderRelief, summary: renderSummary };

function renderChecksPanel(){
  const pc = $("pc");
  pc.hidden = !checksOn;
  if (!checksOn) return;
  const all = checks();
  const head = `<div class="pc-head"><h4 id="pcH">Petition Check</h4><span>Legal information, not legal advice</span></div>`;
  const sub = `<p class="sub">Compares the answers on this form with what the court has published. It never stops you from continuing.</p>`;
  let list;
  if (step === "summary"){
    const groups = formSteps.map(s => [s, all.filter(m => m.step === s)]).filter(([, l]) => l.length);
    const n = openItems(all).length;
    // The open items as plain text, for the filer to take elsewhere. The text is built when the button is pressed.
    const copyRow = n ? `<div class="pc-copy"><button class="btn btn-default btn-xs" type="button" id="copyItems">Copy ${n === 1 ? "this item" : `these ${n} items`}</button><span>Copies ${n === 1 ? "it" : "them"} as plain text, with sources. The text repeats parts of your answers.</span></div>` : "";
    list = groups.length ? `${copyRow}${groups.map(([s, l]) => `<h5>${esc(STEP_NAME[s])}</h5>${flagList(l)}`).join("")}` : `<p class="none">Nothing to show for these answers.</p>`;
  } else {
    const here = all.filter(m => m.step === step && !m.fromText);   // text messages are on the incident cards
    // Messages that compare a later step with this one are shown here too, under the name of that step.
    const echoed = formSteps.map(s => [s, all.filter(m => m.also === step && m.step === s)]).filter(([, l]) => l.length);
    list = here.length || echoed.length
      ? `${here.length ? flagList(here) : ""}${echoed.map(([s, l]) => `<h5>Also shown on ${esc(STEP_NAME[s])}</h5>${flagList(l)}`).join("")}`
      : `<p class="none">Nothing to show for this step.</p>`;
  }
  pc.innerHTML = `${head}<div class="pc-body">${sub}${list}</div>`;
}
function renderStepList(){
  const all = checksOn ? checks() : [];
  $("stepList").innerHTML = STEPS.map(([id, name, mode]) => {
    if (mode !== "live") return `<li class="${mode}"><span class="row">${esc(name)}<small>same in both</small></span></li>`;
    const n = all.filter(m => (m.step === id || m.also === id) && m.kind !== "ok").length;
    const done = !formErrors(id).length;
    return `<li class="${id === step ? "active" : done ? "complete" : ""}"><button type="button" data-step="${id}" ${id === step ? 'aria-current="step"' : ""}>${esc(name)}${
      n ? `<span class="badge" aria-label="${n} from Petition Check">${n}</span>` : done ? `<span class="mark" aria-label="complete">✔</span>` : ""}</button></li>`;
  }).join("");
  $("summaryLink").innerHTML = `<button class="btn" type="button" data-step="summary" ${step === "summary" ? 'aria-current="step"' : ""}>Demo summary ›</button>`;
}
function renderNav(){
  const i = LIVE.indexOf(step);
  $("stepNav").innerHTML = `<button class="btn btn-default" type="button" data-inert="Home">Home</button><span class="right">${
    i > 0 ? `<button class="btn btn-default" type="button" id="prev">‹ Previous</button>` : ""}${
    i < LIVE.length - 1 ? `<button class="btn btn-default" type="button" id="next">Next ›</button>` : ""}</span>`;
}
// Full redraw of the step. Lighter updates (a ticked box) call refreshSide() so focus is not lost.
function render(){
  $("stepBody").innerHTML = RENDER[step]();
  renderPageExamples();
  refreshSide();
  renderNav();
}
/* The demo strip's second row: fictional answers for the page being shown. */
function renderPageExamples(){
  const list = PAGE_EXAMPLES[step];
  const el = $("pageExamples");
  el.hidden = !list;
  el.innerHTML = !list ? "" : `<span>This page:</span><div class="chips">${list.map(([key, label]) => `<button type="button" data-page-example="${key}">${esc(label)}</button>`).join("")}</div>`;
}
function refreshSide(){
  // The court's fixed harassment notice shows with the checks off; with them on, Petition Check shows it only when it applies.
  document.body.dataset.checks = checksOn ? "on" : "off";
  document.body.dataset.text = textOn ? "on" : "off";
  renderChecksPanel();
  renderStepList();
  $("abOff").setAttribute("aria-pressed", String(!checksOn));
  $("abOn").setAttribute("aria-pressed", String(checksOn && !textOn));
  $("abText").setAttribute("aria-pressed", String(textOn));
}
function go(id){ step = id; render(); window.scrollTo({ top: 0 });  }

/* --------------------------------------------------------------- events */
const body = $("stepBody");
body.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "county") state.county = t.value;
  else if (t.name === "relief"){
    t.checked ? state.relief.add(t.value) : state.relief.delete(t.value);
    // As on the court's page, the names appear only while the item is checked.
    if (t.value === "family") $("reliefNames").hidden = !t.checked;
  }
  else if (t.dataset.protect){
    state.household[+t.dataset.protect].protected = t.checked;
  }
  else if (t.name === "countyReasons" || t.name === "reasons" || t.name === "acts") t.checked ? state[t.name].add(t.value) : state[t.name].delete(t.value);
  else if (t.name === "relGroup"){ state.relGroup = t.value; state.relLine = ""; render(); body.querySelector(`input[name="relGroup"][value="${t.value}"]`)?.focus(); return; }
  else if (t.name?.startsWith("relLine-")) state.relLine = t.value;
  else if (t.dataset.reltext) state.relText[t.dataset.reltext] = t.value;
  else return;
  refreshSide();
});
body.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (b.id === "addInc") return openIncident(-1);
  if (b.id === "addPerson") return openPerson(-1);
  if (d.editperson) return openPerson(+d.editperson);
  if (d.removeperson){ state.household.splice(+d.removeperson, 1); return render(); }
  if (d.edit) return openIncident(+d.edit);
  if (d.remove){ state.incidents.splice(+d.remove, 1); return render(); }
  if (d.addme){ state.incidents[+d.addme].witnesses.unshift({ name: PETITIONER, self: true }); return render(); }
  if (d.addwit){
    const input = $(`wit-${d.addwit}`), name = input.value.trim();
    if (!name){ input.focus(); return; }
    state.incidents[+d.addwit].witnesses.push({ name, self: false }); return render();
  }
  if (d.addfile){
    const inc = state.incidents[+d.addfile]; (inc.files ||= []).push(`incident-${+d.addfile + 1}-description${inc.files?.length ? `-${inc.files.length + 1}` : ""}.pdf`);
    toast("Mock file added. Nothing was uploaded."); return render();
  }
  if (d.unfile){ const [i, k] = d.unfile.split(":").map(Number); state.incidents[i].files.splice(k, 1); return render(); }
  if (d.unwit){ const [i, k] = d.unwit.split(":").map(Number); state.incidents[i].witnesses.splice(k, 1); return render(); }
});
body.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id?.startsWith("wit-")){ e.preventDefault(); body.querySelector(`[data-addwit="${e.target.id.slice(4)}"]`).click(); }
});
document.querySelector(".steps").addEventListener("click", e => { const b = e.target.closest("[data-step]"); if (b) go(b.dataset.step); });
// Controls that exist on the court's page but lead outside the four mocked steps.
document.addEventListener("click", e => { const b = e.target.closest("[data-inert]"); if (b) toast(`“${b.dataset.inert}” is not part of this demo`); });
$("stepNav").addEventListener("click", e => {
  const i = LIVE.indexOf(step);
  if (e.target.id === "prev") return go(LIVE[i - 1]);
  if (e.target.id !== "next") return;
  // Like the court's form, Next is held back only by missing required items. Petition Check messages never block.
  if (formErrors(step).length){ tried.add(step); render(); body.querySelector(".alert.danger")?.scrollIntoView({ block: "center" }); return; }
  tried.delete(step); go(LIVE[i + 1]);
});
/* Copy the open items. The clipboard API needs a secure page (localhost or https); the fallback
   covers the built files opened some other way. */
let copied = false;
async function copyOut(text){
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(ta); ta.select();
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch { return false; }
}
$("pc").addEventListener("click", async e => {
  if (e.target.id !== "copyItems") return;
  const all = checks(), n = openItems(all).length;
  const ok = await copyOut(itemsAsText(all, formSteps, STEP_NAME));
  if (ok) copied = true;
  toast(ok ? `Copied ${n} ${n === 1 ? "item" : "items"}` : "Could not copy from this browser");
});
// Safe exit tries to empty the clipboard if this page put something on it. Best effort: the browser may refuse.
beforeSafeExit(() => { if (copied) navigator.clipboard?.writeText("").catch(() => {}); });
/* Hide or show the demo controls. The line that says this is a mock stays, with the name of the
   version on screen, since the switch that shows it is hidden. Nothing is remembered on reload. */
const strip = document.querySelector(".demo-strip");
$("stripToggle").addEventListener("click", () => {
  const hide = !strip.classList.contains("collapsed");
  strip.classList.toggle("collapsed", hide);
  $("stripToggle").textContent = hide ? "Show controls" : "Hide controls";
  $("stripToggle").setAttribute("aria-expanded", String(!hide));
  $("stripMode").textContent = hide ? `Showing: ${textOn ? "Plus description checks" : checksOn ? "With Petition Check" : "Form as it is today"}. ` : "";
});
$("abOff").addEventListener("click", () => { checksOn = false; textOn = false; refreshSide(); if (step === "summary") render(); });
$("abOn").addEventListener("click", () => { checksOn = true; textOn = false; refreshSide(); if (step === "summary") render(); });
$("abText").addEventListener("click", () => { checksOn = true; textOn = true; refreshSide(); if (step === "summary") render(); });
document.querySelectorAll("[data-example]").forEach(b => b.addEventListener("click", () => {
  const key = b.dataset.example;
  state = key === "clear" ? emptyState() : EXAMPLES[key]();
  tried.clear(); go("filing");
  toast(key === "clear" ? "Form cleared" : "Fictional answers loaded");
}));

$("pageExamples").addEventListener("click", e => {
  const key = e.target.closest("[data-page-example]")?.dataset.pageExample;
  const found = key && PAGE_EXAMPLES[step]?.find(([k]) => k === key);
  if (!found) return;
  state = found[2]();
  tried.clear(); render(); // stays on this page
  toast(`Loaded: ${found[1]}`);
});

/* ------------------------------------------------------ incident dialog */
const dlg = $("incDlg");
function openIncident(i){
  editing = i;
  const inc = i >= 0 ? state.incidents[i] : { date: "", place: "", details: "" };
  $("incDlgH").textContent = i >= 0 ? "Edit Incident" : "New Incident";
  $("incDate").value = inc.date; $("incPlace").value = inc.place; $("incDetails").value = inc.details;
  $("incCount").textContent = inc.details.length; $("incErr").hidden = true;
  dlg.showModal(); $("incDate").focus();
}
$("incDetails").addEventListener("input", e => { $("incCount").textContent = e.target.value.length; });
$("incCancel").addEventListener("click", () => dlg.close());
$("incForm").addEventListener("submit", e => {
  e.preventDefault();
  const date = $("incDate").value.trim(), place = $("incPlace").value.trim(), details = $("incDetails").value.trim();
  if (!date || !place || !details){ $("incErr").hidden = false; return; } // the form's own rule: all three are required
  if (editing >= 0) Object.assign(state.incidents[editing], { date, place, details });
  else state.incidents.push({ date, place, details, witnesses: [], files: [] });
  dlg.close(); render();
});

/* ---------------------------------------- Respondent fields and household dialog */
// Typing updates the checks as you go; the fields themselves are not redrawn, so focus stays put.
body.addEventListener("input", e => {
  const key = e.target.dataset.resp; if (!key) return;
  state.respondent[key] = e.target.value;
  refreshSide();
});
const hhDlg = $("hhDlg");
function openPerson(i){
  editingPerson = i;
  const h = i >= 0 ? state.household[i] : { last: "", first: "", dob: "", age: "", protected: false };
  $("hhDlgH").textContent = i >= 0 ? "Edit Household Member" : "New Household Member";
  $("hhLast").value = h.last; $("hhFirst").value = h.first; $("hhDob").value = h.dob; $("hhAge").value = h.age; $("hhProtected").checked = h.protected;
  $("hhErr").hidden = true;
  hhDlg.showModal(); $("hhLast").focus();
}
$("hhCancel").addEventListener("click", () => hhDlg.close());
$("hhForm").addEventListener("submit", e => {
  e.preventDefault();
  const person = { last: $("hhLast").value.trim(), first: $("hhFirst").value.trim(), dob: $("hhDob").value.trim(), age: $("hhAge").value.trim(), protected: $("hhProtected").checked };
  if (!person.last || !person.first || !person.age){ $("hhErr").hidden = false; return; } // the form's own rule
  if (editingPerson >= 0) state.household[editingPerson] = person; else state.household.push(person);
  hhDlg.close(); render();
});

initSafeExit();
render();
