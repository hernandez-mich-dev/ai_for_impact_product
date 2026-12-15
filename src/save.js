/* ================================================================
   Opt-in saving. Nothing is stored unless the person turns on "Save my
   progress on this device". Exit, Delete saved progress and turning the
   switch off all remove it. Photos are never saved.
   Storage can be unavailable (private windows, blocked site data), so
   every call is wrapped and reports whether it worked.
   ================================================================ */
const KEY = "petitionCheck.progress.v1";

export function loadSaved(){
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? v : null;
  } catch { return null; }
}

export function writeSaved(data){
  try { localStorage.setItem(KEY, JSON.stringify({ ...data, savedAt: Date.now() })); return true; }
  catch { return false; }
}

export function clearSaved(){
  try { localStorage.removeItem(KEY); } catch {}
}
