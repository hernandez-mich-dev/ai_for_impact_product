/* Pop-up dialogs. Any element with data-open="<dialog id>" opens it; the
   close button, Esc (built into <dialog>) and a click on the backdrop close it. */
export function initDialogs(onOpen){
  document.addEventListener("click", e => {
    const opener = e.target.closest("[data-open]");
    if (opener){
      const d = document.getElementById(opener.dataset.open);
      if (d && !d.open){ d.showModal(); if (onOpen) onOpen(d); }
      return;
    }
    const closer = e.target.closest("[data-close]");
    if (closer) closer.closest("dialog").close();
  });
  document.querySelectorAll("dialog.modal").forEach(d =>
    d.addEventListener("click", e => { if (e.target === d) d.close(); }));
}
