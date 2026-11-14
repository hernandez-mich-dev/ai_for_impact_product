import "./styles.css";
import { evaluate } from "./rules.js";
import { renderReport, renderNothingToCheck, clearReport } from "./report.js";
import { EXAMPLES } from "./examples.js";
import { initPhotos } from "./photos.js";
import { initSafeExit } from "./safe-exit.js";
import { buildReviewPanel } from "./review-panel.js";
import { toast } from "./util.js";

/* ================================================================
   Form wiring
   ================================================================ */
function readForm(){
  const bases = new Set([...document.querySelectorAll('input[name="basis"]:checked')].map(i => i.value));
  const val = n => (document.querySelector(`input[name="${n}"]:checked`) || {}).value || "";
  return { bases, relationship: document.getElementById("relationship").value, dob: val("dob"), ssn: val("ssn"), draft: document.getElementById("draft").value };
}

const draftEl = document.getElementById("draft");
function updateCount(){
  const w = (draftEl.value.trim().match(/\S+/g) || []).length;
  document.getElementById("count").textContent = `${w} word${w === 1 ? "" : "s"}`;
}
draftEl.addEventListener("input", updateCount);
function syncRel(){ document.getElementById("relWrap").hidden = !document.querySelector('input[name="basis"][value="dv"]').checked; }
document.querySelectorAll('input[name="basis"]').forEach(i => i.addEventListener("change", syncRel));

document.getElementById("runBtn").addEventListener("click", () => {
  const form = readForm();
  if (!form.draft.trim()){ renderNothingToCheck(); draftEl.focus(); return; }
  renderReport(form, evaluate(form));
});
document.getElementById("clearBtn").addEventListener("click", () => {
  draftEl.value = ""; updateCount(); clearReport(); draftEl.focus();
});

/* Fictional drafts. They fill in step 3 only, so steps 1 and 2 and the
   check itself stay with the person, the same as with a real draft. */
document.querySelectorAll("[data-example]").forEach(b => b.addEventListener("click", () => {
  draftEl.value = EXAMPLES[b.dataset.example].draft; updateCount();
  clearReport();
  toast(`${b.textContent} added to step 3`);
}));

initPhotos();
initSafeExit();
buildReviewPanel();
updateCount();
