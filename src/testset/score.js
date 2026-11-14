/* Scores the checker against the fictional test set. Pure, no DOM, so the
   same code runs in the reviewer panel and in `npm run eval`. */
import { evaluate, issues } from "../rules.js";
import { CASES } from "./cases.js";

const CATEGORY = {
  noTime:"time", vagueTime:"time", approxTime:"time",
  noPlace:"place",
  noActs:"acts", vagueActsOnly:"acts", vagueWords:"acts",
  secondhand:"secondhand", repeated:"repeated",
  stalkingFew:"stalking", relNone:"relationship", relMissing:"relationship", noBasis:"basis"
};

export function scoreTestSet(cases = CASES){
  const rows = cases.map(c => {
    const r = evaluate({ bases:new Set(c.bases), relationship:c.relationship || "", dob:c.dob || "no", ssn:c.ssn || "no", draft:c.draft });
    const keys = issues(r).map(m => {
      const [name, n] = m.key.split(":");
      return CATEGORY[name] + (n ? `:${n}` : "");
    });
    // With no incident found, the report tells the person the draft doesn't
    // describe anything the respondent did. That is the missing-acts reason.
    if (!r.incidents.length && c.draft.trim()) keys.push("acts:1");
    const raised = [...new Set(keys)];
    return {
      id:c.id, note:c.note, control:!c.expect.length, expected:c.expect, raised,
      caught:c.expect.filter(e => raised.includes(e)),
      missed:c.expect.filter(e => !raised.includes(e)),
      extra:raised.filter(x => !c.expect.includes(x))
    };
  });
  const total = k => rows.reduce((s, r) => s + r[k].length, 0);
  return {
    rows,
    seeded: rows.filter(r => !r.control).length,
    controls: rows.filter(r => r.control).length,
    cleanControls: rows.filter(r => r.control && !r.raised.length).length,
    planted: total("expected"), caught: total("caught"),
    raised: total("raised"), extra: total("extra")
  };
}
