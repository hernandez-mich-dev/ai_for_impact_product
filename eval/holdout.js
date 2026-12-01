/* ================================================================
   Held-out petitions.

   Written on 2026-12-01 AFTER the pattern fixes on the checker-fixes
   branch, and scored once. The checker was not changed in response to
   these results. Do not tune the extractor against this file: if a
   case here fails, add a new case to petitions.js, fix against that,
   and write fresh held-out cases.

   Same labels as petitions.js. Every petition is fictional.
   ================================================================ */
const DV = { bases: ["dv"], relationship: "dating", dob: "yes", ssn: "no" };
const ok = (extra = {}) => ({ time: "date", place: true, acts: "specific", secondhand: false, repeated: false, ...extra });

export const PETITIONS = [
  /* ---------- Controls ---------- */
  { id: "HC1", group: "control", note: "Complete, with time of day", form: { ...DV, relationship: "spouse" }, parts: [
    { text: "On January 18, 2026, at about 6:30 in the evening, in the living room of our house on Birch Lane in Carmel, Derek shoved me into the bookshelf and I cut my forehead.", incident: ok() } ] },
  { id: "HC2", group: "control", note: "Numeric date, gas station", form: DV, parts: [
    { text: "On 11/02/2026 at the gas station on State Road 37 he reached into my car window and yanked the keys out of the ignition.", incident: ok() } ] },
  { id: "HC3", group: "control", note: "\"14th of September\"", form: DV, parts: [
    { text: "On the 14th of September, 2026, outside the courthouse in Marion, she spat on me and told me she would burn my house down.", incident: ok() } ] },
  { id: "HC4", group: "control", note: "Typed on a phone, complete", form: DV, parts: [
    { text: "nov 3 2026 he showed up at my work (the diner on 5th st) and yelled at me in front of my boss then keyed my car in the lot", incident: ok() } ] },
  { id: "HC5", group: "control", note: "Threat by email", form: DV, parts: [
    { text: "On December 1, 2025 he sent me an email that said he had my new address and would be coming by.", incident: ok() } ] },
  { id: "HC6", group: "control", note: "Background, then one incident", form: DV, parts: [
    { text: "We lived together for three years until I moved out in June.", incident: null },
    { text: "On August 21, 2026, in the stairwell of my apartment building in Gary, he pinned me against the wall and bit my shoulder.", incident: ok() } ] },

  /* ---------- Seeded: when ---------- */
  { id: "HT1", group: "seeded", note: "No time", form: DV, parts: [
    { text: "He slammed my hand in the car door in the driveway of his parents' house.", incident: ok({ time: "none" }) } ] },
  { id: "HT2", group: "seeded", note: "\"Some time ago\"", form: DV, parts: [
    { text: "Some time ago he ripped my necklace off my neck at a bar downtown.", incident: ok({ time: "vague" }) } ] },
  { id: "HT3", group: "seeded", note: "\"Yesterday morning\"", form: DV, parts: [
    { text: "Yesterday morning he rammed my car with his truck in the school pickup line.", incident: ok({ time: "approx" }) } ] },
  { id: "HT4", group: "seeded", note: "\"The night before my birthday\"", form: DV, parts: [
    { text: "The night before my birthday he showed up drunk at my sister's house and tried to pull me out the door.", incident: ok({ time: "approx" }) } ] },
  { id: "HT5", group: "seeded", note: "No time, messages online", form: DV, parts: [
    { text: "He sends me messages on Instagram saying he is watching me.", incident: ok({ time: "none" }) } ] },

  /* ---------- Seeded: where ---------- */
  { id: "HP1", group: "seeded", note: "Date and act, no place", form: DV, parts: [
    { text: "On February 9, 2026 he slapped me so hard my lip split.", incident: ok({ place: false }) } ] },
  { id: "HP2", group: "seeded", note: "Threat with no place or medium", form: { ...DV, relationship: "child" }, parts: [
    { text: "On October 30, 2026 at 3 in the morning he told me he would take the kids and I would never see them again.", incident: ok({ place: false }) } ] },
  { id: "HP3", group: "seeded", note: "No time and no place", form: DV, parts: [
    { text: "He choked me until I passed out.", incident: ok({ time: "none", place: false }) } ] },

  /* ---------- Seeded: what was done ---------- */
  { id: "HA1", group: "seeded", note: "\"Really aggressive\"", form: DV, parts: [
    { text: "On March 22, 2026 at our house he was being really aggressive toward me.", incident: ok({ acts: "general" }) } ] },
  { id: "HA2", group: "seeded", note: "\"Makes my life hell\"", form: DV, parts: [
    { text: "He makes my life hell and I can't take it anymore.", incident: ok({ time: "none", place: false, acts: "general" }) } ] },
  { id: "HA3", group: "seeded", note: "\"Mean and disrespectful\"", form: DV, parts: [
    { text: "On July 7, 2026 at the park he was really mean and disrespectful to me in front of everyone.", incident: ok({ acts: "general" }) } ] },
  { id: "HA4", group: "seeded", note: "General word plus a specific act", form: DV, parts: [
    { text: "On May 30, 2026 in our garage he was abusive and hit me with a belt.", incident: ok({ acts: "mixed" }) } ] },

  /* ---------- Seeded: someone else's account ---------- */
  { id: "HS1", group: "seeded", note: "Landlord told me", form: DV, parts: [
    { text: "On August 12, 2026 my landlord told me he had been trying the door handles at my building.", incident: ok({ secondhand: true }) } ] },
  { id: "HS2", group: "seeded", note: "Mom saw him", form: DV, parts: [
    { text: "My mom saw him parked outside her house on October 2, 2026.", incident: ok({ secondhand: true }) } ] },
  { id: "HS3", group: "seeded", note: "\"According to my friend\"", form: DV, parts: [
    { text: "According to my friend Tasha, he was at the bar on Friday night telling people he was going to get me.", incident: ok({ time: "approx", secondhand: true }) } ] },
  { id: "HS4", group: "seeded", note: "A nurse at work said", form: DV, parts: [
    { text: "On September 9, 2026 a nurse at the clinic where I work said a man matching his description had been asking which days I work.", incident: ok({ secondhand: true }) } ] },

  /* ---------- Seeded: repeated ---------- */
  { id: "HR1", group: "seeded", note: "\"Four times in an hour\"", form: DV, parts: [
    { text: "On June 14, 2026 he drove past my house four times in an hour.", incident: ok({ repeated: true }) } ] },
  { id: "HR2", group: "seeded", note: "\"Again and again since I filed\"", form: { ...DV, relationship: "spouse" }, parts: [
    { text: "He has shown up at my job again and again since I filed for divorce.", incident: ok({ time: "vague", repeated: true }) } ] },

  /* ---------- Seeded: several gaps ---------- */
  { id: "HM1", group: "seeded", note: "General paragraph, then one dated loosely", form: DV, parts: [
    { text: "He has been abusive for a long time.", incident: ok({ time: "vague", place: false, acts: "general" }) },
    { text: "Last week he threw a plate at my head in the kitchen.", incident: ok({ time: "approx" }) } ] },
  { id: "HM2", group: "seeded", note: "Typed on a phone, no dates", form: DV, parts: [
    { text: "i dont have exact dates but he punched me in the face at least 3 times this year at our apartment", incident: ok({ time: "vague", repeated: true }) } ] },
];
