/* ================================================================
   Exit: wipe the page and any saved progress first, then leave for a
   neutral site. The neutral site is added as a new history entry, so
   pressing Back returns to this app, empty: a page restored from the
   browser's back/forward cache is reloaded instead of shown.
   ================================================================ */
import { revokeAllPhotoUrls } from "./photos.js";
import { clearSaved } from "./save.js";

let exited = false;
const before = [];
/* A page can register something to do first, such as emptying a clipboard it filled. */
export const beforeSafeExit = (fn) => { before.push(fn); };

function exitNow(){
  exited = true;
  for (const fn of before){ try { fn(); } catch {} }
  clearSaved();
  try { revokeAllPhotoUrls(); } catch {}
  document.body.innerHTML = "";
  document.title = "Weather";
  const dest = "https://www.google.com/search?q=weather";
  try { window.top.location.assign(dest); return; } catch {}
  try { window.location.assign(dest); } catch {}
}

export function initSafeExit(){
  document.querySelectorAll("#exitBtn, [data-exit]").forEach(b => b.addEventListener("click", exitNow));
  let lastEsc = 0;
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    // Esc that closes an open pop-up doesn't count toward Exit.
    if (document.querySelector("dialog[open]")){ lastEsc = 0; return; }
    const now = Date.now(); if (now - lastEsc < 900) exitNow(); lastEsc = now;
  });
  window.addEventListener("pageshow", e => { if (e.persisted && exited) location.reload(); });
}
