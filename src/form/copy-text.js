/* ================================================================
   The open Petition Check items as plain text, for the filer to copy
   and take somewhere else (a note, an email to an advocate, another
   tool). It repeats the messages exactly as the page shows them and
   adds nothing: no instruction, no summary, no advice.
   "Count met" notes are left out because they are not items to look at.
   ================================================================ */
import { KIND_LABEL } from "./messages.js";

export const openItems = (messages) => messages.filter(m => m.kind !== "ok");

export function itemsAsText(messages, stepOrder, stepNames){
  const open = openItems(messages);
  const n = open.length;
  const lines = [
    `Petition Check: ${n} ${n === 1 ? "item" : "items"} to look at before filing`,
    "Legal information, not legal advice. None of these stops a petition from being filed.",
    ""
  ];
  let i = 0;
  for (const step of stepOrder){
    const list = open.filter(m => m.step === step);
    if (!list.length) continue;
    lines.push(stepNames[step]);
    for (const m of list){
      i++;
      lines.push(`${i}. ${KIND_LABEL[m.kind]}${m.fromText ? ` (from the ${m.from})` : ""}: ${m.text}`);
      if (m.example) lines.push(`   For example: ${m.example}`);
      if (m.src.length) lines.push(`   Source: ${m.src.map(s => s.url ? `${s.label} (${s.url})` : s.label).join("; ")}`);
    }
    lines.push("");
  }
  return lines.join("\n").trim() + "\n";
}
