import "./form.css";
import { esc, toast } from "../util.js";
import { initSafeExit } from "../safe-exit.js";
import { runChecks } from "./checks.js";
import { KIND_LABEL } from "./messages.js";

/* ================================================================
   Form demo: four steps of the court's online form, mocked, with a
   switch that turns Petition Check's field checks off and on.
   With checks off the page applies only the rules the court's form
   applies today (is each required item filled in). Nothing is stored
   or sent; reloading the page clears it.
   ================================================================ */
const PETITIONER = "Jordan Avery"; // fictional account holder for the demo

const COUNTIES = "Adams,Allen,Bartholomew,Benton,Blackford,Boone,Brown,Carroll,Cass,Clark,Clay,Clinton,Crawford,Daviess,Dearborn,Decatur,DeKalb,Delaware,Dubois,Elkhart,Fayette,Floyd,Fountain,Franklin,Fulton,Gibson,Grant,Greene,Hamilton,Hancock,Harrison,Hendricks,Henry,Howard,Huntington,Jackson,Jasper,Jay,Jefferson,Jennings,Johnson,Knox,Kosciusko,LaGrange,Lake,LaPorte,Lawrence,Madison,Marion,Marshall,Martin,Miami,Monroe,Montgomery,Morgan,Newton,Noble,Ohio,Orange,Owen,Parke,Perry,Pike,Porter,Posey,Pulaski,Putnam,Randolph,Ripley,Rush,St. Joseph,Scott,Shelby,Spencer,Starke,Steuben,Sullivan,Switzerland,Tippecanoe,Tipton,Union,Vanderburgh,Vermillion,Vigo,Wabash,Warren,Warrick,Washington,Wayne,Wells,White,Whitley".split(",");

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
// The court's step list, in the court's order. "live" steps are mocked here, "skip" steps come
// before the last mocked step and are left out, "later" steps come after it and are greyed out
// the way the court's list greys out steps that have not been reached.
const STEPS = [
  ["filing", "Filing Reason", "live"], ["protected", "Protected Person", "skip"], ["household", "Household Members", "skip"],
  ["respondent", "Respondent", "skip"], ["relationship", "Relationship", "live"], ["cases", "Cases", "skip"],
  ["acts", "Committed Acts", "live"], ["incidents", "Incident Details", "live"], ["relief", "Relief", "later"],
  ["address", "Public Mailing Address", "later"], ["notifications", "Notifications", "later"], ["sign", "Sign Petition", "later"],
  ["view", "View Petition", "later"], ["confidential", "View Confidential Form", "later"], ["exclusion", "View Notice Of Exclusion", "later"],
  ["appearance", "View Appearance Form", "later"], ["envelope", "E-File Envelope", "later"], ["submit", "Submit Petition", "later"],
  ["complete", "Complete", "later"]
];
const LIVE = [...STEPS.filter(s => s[2] === "live").map(s => s[0]), "summary"]; // the summary is ours, not a court step
const STEP_NAME = { ...Object.fromEntries(STEPS.map(s => [s[0], s[1]])), summary: "Demo summary" };

/* ---------------------------------------------------------------- state */
function emptyState(){
  return { county: "", countyReasons: new Set(), reasons: new Set(), relGroup: "", relLine: "", relText: { blood: "", marriage: "" }, acts: new Set(), incidents: [] };
}
let state = emptyState();
let checksOn = false;
let step = "filing";
const tried = new Set();   // steps where Next was pressed with required items missing
let editing = -1;          // incident being edited in the dialog, or -1 for a new one

const EXAMPLES = {
  gaps: () => ({
    county: "Allen", countyReasons: new Set(["live", "happened"]), reasons: new Set(["stalking"]),
    relGroup: "nonfamily", relLine: "stalking", relText: { blood: "", marriage: "" }, acts: new Set(["fear"]),
    incidents: [{ date: "last month", place: "Parking lot outside my work", details: "My coworker told me he was waiting by my car again after my shift ended.", witnesses: [{ name: "Dana Whitfield", self: false }] }]
  }),
  complete: () => ({
    county: "Allen", countyReasons: new Set(["live", "happened"]), reasons: new Set(["stalking"]),
    relGroup: "nonfamily", relLine: "stalking", relText: { blood: "", marriage: "" }, acts: new Set(["fear", "stalking"]),
    incidents: [
      { date: "10/14/2026", place: "Parking lot outside my work", details: "He was waiting by my car when I finished my shift and stood in front of the door so I could not get in.", witnesses: [{ name: PETITIONER, self: true }, { name: "Dana Whitfield", self: false }] },
      { date: "11/02/2026", place: "Outside my apartment building", details: "He followed me from the bus stop to my building and waited outside for about an hour.", witnesses: [{ name: PETITIONER, self: true }] }
    ]
  })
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
  } else if (id === "acts"){
    if (!state.acts.size) e.push("Check at least one act.");
  } else if (id === "incidents"){
    if (!state.incidents.length) e.push("You must supply at least one incident.");
    else if (state.incidents.some(i => !i.witnesses.length)) e.push("At least one witness is required for each incident.");
  }
  return e;
}
const formSteps = LIVE.filter(s => s !== "summary");
function checks(){
  return runChecks({ reasons: [...state.reasons], relGroup: state.relGroup, relLine: state.relLine, acts: [...state.acts], incidents: state.incidents });
}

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
    <p class="q" id="q-r">I am filing this Petition for myself because <em>(Check those which apply):*</em></p>
    <div class="opts" role="group" aria-labelledby="q-r">${optList("reasons", "checkbox", REASONS, v => state.reasons.has(v))}</div>
    <p class="alert warn">If the Petition is based on repeated acts of harassment only, it would be helpful to provide an address for the Respondent. The Court is required to hold a hearing and send notice to the Respondent when the petition is based on harassment alone.</p>`;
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
  const cards = state.incidents.map((inc, i) => `
    <div class="card">
      <div class="card-title"><span>Incident ${i + 1} : ${esc(inc.date)} : ${esc(inc.place)}</span>
        <span class="tools"><button class="btn btn-default btn-xs" type="button" data-edit="${i}" title="Edit" aria-label="Edit incident ${i + 1}"><span class="ic edit" aria-hidden="true">✎</span></button><button class="btn btn-default btn-xs" type="button" data-remove="${i}" title="Remove" aria-label="Remove incident ${i + 1}"><span class="ic no" aria-hidden="true">✖</span></button></span></div>
      <div class="lbl">Incident Details:</div>
      <div class="details">${esc(inc.details)}</div>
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
    </div>`).join("");
  return `<h2>Incident Details</h2><hr>${tried.has("incidents") && state.incidents.length && formErrors("incidents").length ? errorBox("incidents") : ""}
    <p class="alert info">Using your own words, explain what happened, where it happened, when it happened, how it happened, and who was there.</p>
    <div class="inc-head"><h4>Incident(s) - (List each incident separately)</h4><button class="btn btn-default btn-xs" type="button" id="addInc"><span class="ic plus" aria-hidden="true">✚</span>Add Incident</button></div>
    ${state.incidents.length ? `<hr>${cards}` : `<p class="alert danger">You must supply at least one incident.</p>`}`;
}
function flagList(list){
  return `<ul class="flags">${list.map(m => `<li class="flag ${m.kind}"><span class="kind">${KIND_LABEL[m.kind]}</span><p>${esc(m.text)}</p>${
    m.src.length ? `<div class="src">Source: ${m.src.map(s => s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)).join("; ")}</div>` : ""}</li>`).join("")}</ul>`;
}
function renderSummary(){
  const missing = formSteps.filter(s => formErrors(s).length);
  const all = checks();
  const raised = all.filter(m => m.kind !== "ok");
  const formLine = missing.length
    ? `Required items are still missing on: ${missing.map(s => STEP_NAME[s]).join(", ")}.`
    : "Every required item on these four steps is filled in. The form reports nothing else and lets the petition continue to the Relief step.";
  return `<h2>Demo summary</h2><hr>
    <p>The same answers, as each version of the form sees them.</p>
    <div class="summary-box"><b>Form as it is today</b>${esc(formLine)}</div>
    <div class="summary-box"><b>With Petition Check</b>${checksOn
      ? (raised.length ? `${raised.length} ${raised.length === 1 ? "item" : "items"} to look at before filing, listed below. None of them stops the petition from continuing.` : "Nothing to look at on these four steps.")
      : "Switch to “With Petition Check” above to see what the checks add for these answers."}</div>`;
}
const RENDER = { filing: renderFiling, relationship: renderRelationship, acts: renderActs, incidents: renderIncidents, summary: renderSummary };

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
    list = groups.length ? groups.map(([s, l]) => `<h5>${esc(STEP_NAME[s])}</h5>${flagList(l)}`).join("") : `<p class="none">Nothing to show for these answers.</p>`;
  } else {
    const here = all.filter(m => m.step === step);
    list = here.length ? flagList(here) : `<p class="none">Nothing to show for this step.</p>`;
  }
  pc.innerHTML = `${head}<div class="pc-body">${sub}${list}</div>`;
}
function renderStepList(){
  const all = checksOn ? checks() : [];
  $("stepList").innerHTML = STEPS.map(([id, name, mode]) => {
    if (mode === "later") return `<li class="later"><span class="row">${esc(name)}</span></li>`;
    if (mode === "skip") return `<li class="skip"><span class="row">${esc(name)}<small>not in demo</small></span></li>`;
    const n = all.filter(m => m.step === id && m.kind !== "ok").length;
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
  refreshSide();
  renderNav();
}
function refreshSide(){
  renderChecksPanel();
  renderStepList();
  $("abOff").setAttribute("aria-pressed", String(!checksOn));
  $("abOn").setAttribute("aria-pressed", String(checksOn));
}
function go(id){ step = id; render(); window.scrollTo({ top: 0 });  }

/* --------------------------------------------------------------- events */
const body = $("stepBody");
body.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "county") state.county = t.value;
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
  if (d.edit) return openIncident(+d.edit);
  if (d.remove){ state.incidents.splice(+d.remove, 1); return render(); }
  if (d.addme){ state.incidents[+d.addme].witnesses.unshift({ name: PETITIONER, self: true }); return render(); }
  if (d.addwit){
    const input = $(`wit-${d.addwit}`), name = input.value.trim();
    if (!name){ input.focus(); return; }
    state.incidents[+d.addwit].witnesses.push({ name, self: false }); return render();
  }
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
$("abOff").addEventListener("click", () => { checksOn = false; refreshSide(); if (step === "summary") render(); });
$("abOn").addEventListener("click", () => { checksOn = true; refreshSide(); if (step === "summary") render(); });
document.querySelectorAll("[data-example]").forEach(b => b.addEventListener("click", () => {
  const key = b.dataset.example;
  state = key === "clear" ? emptyState() : EXAMPLES[key]();
  tried.clear(); go("filing");
  toast(key === "clear" ? "Form cleared" : "Fictional answers loaded");
}));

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
  else state.incidents.push({ date, place, details, witnesses: [] });
  dlg.close(); render();
});

initSafeExit();
render();
