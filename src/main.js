import "./styles.css";
import { evaluate } from "./rules.js";
import { renderReport, clearReport, hasReport, setStepNavigator } from "./report.js";
import { EXAMPLES } from "./examples.js";
import { initPhotos, photoCount } from "./photos.js";
import { initSafeExit } from "./safe-exit.js";
import { buildReviewPanel, onReviewOpened } from "./review-panel.js";
import { initDialogs } from "./dialog.js";
import { loadSaved, writeSaved, clearSaved } from "./save.js";
import { toast } from "./util.js";

const $ = id => document.getElementById(id);
const draftEl = $("draft");
const saveToggle = $("saveToggle");
const TITLES = ["", "Filing basis", "Respondent", "Your draft", "Results", "Photos"];

/* ================================================================
   Form
   ================================================================ */
function readForm(){
  const bases = new Set([...document.querySelectorAll('input[name="basis"]:checked')].map(i => i.value));
  const val = n => (document.querySelector(`input[name="${n}"]:checked`) || {}).value || "";
  return { bases, relationship: $("relationship").value, dob: val("dob"), ssn: val("ssn"), draft: draftEl.value };
}
function updateCount(){
  const w = (draftEl.value.trim().match(/\S+/g) || []).length;
  $("count").textContent = `${w} word${w === 1 ? "" : "s"}`;
}
function syncRel(){ $("relWrap").hidden = !document.querySelector('input[name="basis"][value="dv"]').checked; }

/* ================================================================
   Steps. The URL hash holds the screen: #start (or none) is the landing
   page, #step-1 to #step-5 the tool, so Back and Forward move between steps.
   ================================================================ */
let current = 0;
function route(){
  const m = location.hash.match(/^#step-([1-5])$/);
  if (m) return +m[1];
  if (!location.hash || location.hash === "#start") return 0;
  return current; // other anchors (such as the skip link) keep the current screen
}
const CHECK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function stepDone(n){
  const f = readForm();
  if (n === 1) return f.bases.size > 0;
  if (n === 2) return !!(f.dob && f.ssn);
  if (n === 3) return !!f.draft.trim();
  if (n === 4) return hasReport();
  return photoCount() > 0;
}
function paintStepper(){
  if (!current) return;
  document.querySelectorAll(".stepper a").forEach(a => {
    const n = +a.dataset.step, done = n !== current && stepDone(n);
    a.classList.toggle("done", done);
    if (n === current) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
    a.querySelector(".dot").innerHTML = done ? `${CHECK}<span class="sr">, done</span>` : String(n);
  });
}
let firstRender = true;
function render(){
  current = route();
  $("view-start").hidden = current !== 0;
  $("view-tool").hidden = current === 0;
  document.querySelectorAll(".panel").forEach(p => { p.hidden = +p.dataset.step !== current; });
  paintStepper();
  document.title = current ? `Step ${current} of 5: ${TITLES[current]} | Petition Check` : "Petition Check: Indiana protection orders";
  if (!firstRender){
    window.scrollTo(0, 0);
    (current ? $(`p${current}h`) : $("startH")).focus({ preventScroll: true });
  }
  firstRender = false;
}
function goToStep(n){
  return new Promise(resolve => {
    if (route() === n){ resolve(); return; }
    addEventListener("hashchange", () => resolve(), { once: true });
    location.hash = `#step-${n}`;
  });
}

/* ================================================================
   Saving (opt-in, see save.js)
   ================================================================ */
const when = t => t ? new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "earlier";
function snapshot(){
  const f = readForm();
  return { bases: [...f.bases], relationship: f.relationship, dob: f.dob, ssn: f.ssn, draft: f.draft };
}
function showSaved(on, text){
  $("deleteSavedTool").hidden = !on;
  $("saveStatus").textContent = on ? text : "";
}
function persist(){
  if (!saveToggle.checked) return;
  if (writeSaved(snapshot())) showSaved(true, `Saved on this device at ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`);
  else { saveToggle.checked = false; showSaved(false); toast("This browser can’t save here, so saving is off"); }
}
let saveTimer;
const persistSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(persist, 400); };
function deleteSaved(){
  clearSaved();
  saveToggle.checked = false;
  showSaved(false);
  $("resumeBox").hidden = true;
  toast("Saved progress deleted");
}
function restore(saved){
  document.querySelectorAll('input[name="basis"]').forEach(i => { i.checked = (saved.bases || []).includes(i.value); });
  syncRel();
  $("relationship").value = saved.relationship || "";
  ["dob", "ssn"].forEach(n => document.querySelectorAll(`input[name="${n}"]`).forEach(i => { i.checked = i.value === saved[n]; }));
  draftEl.value = saved.draft || "";
  saveToggle.checked = true;
  showSaved(true, `Restored progress saved ${when(saved.savedAt)}`);
  $("resumeText").textContent = `You have progress saved on this device from ${when(saved.savedAt)}.`;
  $("resumeBox").hidden = false;
}
saveToggle.addEventListener("change", () => {
  if (saveToggle.checked){ persist(); if (saveToggle.checked) toast("Saving on this device. Exit deletes it."); }
  else { clearSaved(); showSaved(false); $("resumeBox").hidden = true; toast("Saving is off. Saved progress deleted."); }
});
document.addEventListener("click", e => { if (e.target.closest("[data-delete-saved]")) deleteSaved(); });

/* ================================================================
   Wiring
   ================================================================ */
draftEl.addEventListener("input", () => { updateCount(); $("draftErr").hidden = true; persistSoon(); });
document.querySelectorAll('input[name="basis"]').forEach(i => i.addEventListener("change", () => { syncRel(); persist(); paintStepper(); }));
$("relationship").addEventListener("change", persist);
document.querySelectorAll('input[name="dob"], input[name="ssn"]').forEach(i => i.addEventListener("change", () => { persist(); paintStepper(); }));

$("runBtn").addEventListener("click", () => {
  const form = readForm();
  if (!form.draft.trim()){ $("draftErr").hidden = false; draftEl.focus(); return; }
  renderReport(form, evaluate(form));
  location.hash = "#step-4";
});
$("clearBtn").addEventListener("click", () => {
  draftEl.value = ""; updateCount(); clearReport(); persist(); paintStepper(); draftEl.focus();
});

/* Fictional drafts fill in step 3 only, so the basis, the respondent
   answers and the check itself stay with the person. */
document.querySelectorAll("[data-example]").forEach(b => b.addEventListener("click", () => {
  draftEl.value = EXAMPLES[b.dataset.example].draft;
  updateCount(); clearReport(); $("draftErr").hidden = true; persist(); paintStepper();
  toast(`${b.textContent} added`);
}));

setStepNavigator(goToStep);
initPhotos();
initSafeExit();
buildReviewPanel();
initDialogs(d => { if (d.id === "howDialog") onReviewOpened(); });
const saved = loadSaved();
if (saved) restore(saved);
updateCount();
addEventListener("hashchange", render);
render();

/* Welcome guide: opens by itself on the landing page the first time in a
   browser tab. "Seen" lives in sessionStorage, which the browser drops when
   the tab closes; no draft content is involved. The i button reopens it. */
const WELCOME_KEY = "petitionCheck.welcomeSeen";
const welcome = $("welcomeDialog");
welcome.addEventListener("close", () => { try { sessionStorage.setItem(WELCOME_KEY, "1"); } catch {} });
let seen = false;
try { seen = !!sessionStorage.getItem(WELCOME_KEY); } catch {}
if (!seen && current === 0) welcome.showModal();
