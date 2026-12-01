/* ================================================================
   Evaluation set for the petitioner checker.

   Every petition here is fictional. No real people, cases or addresses.

   A petition is a form (what the user picks in steps 1 and 2) plus
   parts. Each part is one paragraph of the pasted draft. A part is
   either background (incident: null) or describes something the
   respondent did, labelled by what the text actually says:

     time       "date"    a calendar date is given
                "approx"  a day can be worked out ("last Friday", "two weeks ago")
                "vague"   only a span or frequency ("for months", "lately")
                "none"    nothing about when
     place      true if the text says where, or how (text, phone, online)
     acts       "specific"  says what the person did
                "mixed"     general words plus at least one specific act
                "general"   only general words ("abusive", "harassing")
     secondhand true if any of it is what another person saw or said
     repeated   true if one event is said to have happened several times
     count      how many separate incidents the paragraph holds (default 1)

   When a paragraph holds more than one incident, the labels describe
   the weakest one, since that is what the checker should raise.

   Labels describe the text, not what the checker does. run.mjs turns
   them into the messages the checker should show.
   ================================================================ */

const DV = { bases: ["dv"], relationship: "dating", dob: "yes", ssn: "no" };
const ok = (extra = {}) => ({ time: "date", place: true, acts: "specific", secondhand: false, repeated: false, ...extra });

export const PETITIONS = [
  /* ---------- Controls: complete accounts. No gap should be raised. ---------- */
  { id: "C01", group: "control", note: "One incident, plain and complete", form: DV, parts: [
    { text: "On March 3, 2026, around 9 pm, at our apartment at 22 Oak Street in Muncie, Sam slapped my face and threw my phone against the wall.", incident: ok() } ] },

  { id: "C02", group: "control", note: "Three dated incidents, one per paragraph", form: { ...DV, bases: ["dv", "stalking"] }, petition: ["relOk", "stalkingOk"], parts: [
    { text: "Jordan Pike and I dated for two years and broke up on July 20, 2026.", incident: null },
    { text: "On October 3, 2026, between 10 pm and midnight, Jordan sent me 14 text messages. One said he would make me pay for leaving him. I have screenshots of these texts.", incident: ok() },
    { text: "On October 9, 2026, at about 2 pm, he came to my workplace, Riverside Care Center at 410 Mill Street in Kokomo. I saw him in the front lobby. He refused to leave until security walked him out.", incident: ok() },
    { text: "On October 20, 2026, at about 7 am in the parking lot at my workplace, he grabbed my left arm and shoved me against my car. My arm was bruised for a week.", incident: ok() } ] },

  { id: "C03", group: "control", note: "Date written day first", form: DV, parts: [
    { text: "On the night of 3 March 2026 he came to my mother's house in Anderson and pounded on the door for twenty minutes, shouting that he would hurt me.", incident: ok() } ] },

  { id: "C04", group: "control", note: "Numeric date, threat by text", form: DV, parts: [
    { text: "On 9/14/2026 he texted me a photo of my front door and wrote that he was outside.", incident: ok() } ] },

  { id: "C05", group: "control", note: "Strangulation described in plain words", form: DV, parts: [
    { text: "On June 5, 2026, in the kitchen of our home, he put his hands around my neck and squeezed until I could not breathe.", incident: ok() } ] },

  { id: "C06", group: "control", note: "Background paragraph, then one incident", form: { ...DV, relationship: "spouse" }, parts: [
    { text: "Marcus Dane and I have been married for six years and we have two children together.", incident: null },
    { text: "On November 8, 2026, at about 11 pm in our bedroom, Marcus punched me in the left eye and took my car keys so I could not leave.", incident: ok() } ] },

  { id: "C07", group: "control", note: "Typed on a phone, complete", form: DV, parts: [
    { text: "on oct 12 2026 he came to my apartment on maple st in kokomo and kicked the door in. he grabbed my hair and pulled me to the floor", incident: ok() } ] },

  { id: "C08", group: "control", note: "Threat left by voicemail", form: DV, parts: [
    { text: "On November 2, 2026 he left me a voicemail saying he knew where I parked and that I would regret it.", incident: ok() } ] },

  { id: "C09", group: "control", note: "Two dated incidents in one paragraph", form: DV, parts: [
    { text: "On August 2, 2026 at my apartment he punched the wall next to my head. On August 9, 2026 he showed up at my job at the grocery store and screamed at me in front of customers.", incident: ok({ count: 2 }) } ] },

  { id: "C10", group: "control", note: "Weekday and date, parking lot", form: DV, parts: [
    { text: "On Saturday, October 10, 2026, in the parking lot of the grocery store on Coliseum Boulevard, he blocked my car with his truck and smashed my side mirror.", incident: ok() } ] },

  { id: "C11", group: "control", note: "Sex offense basis, complete", form: { bases: ["sex"], relationship: "", dob: "no", ssn: "no" }, parts: [
    { text: "On August 15, 2026, at a house on Elm Street in Bloomington, Chris Vale touched me sexually after I told him to stop.", incident: ok() } ] },

  { id: "C12", group: "control", note: "Injury and follow-up in the same incident", form: DV, parts: [
    { text: "On July 4, 2026 at his brother's house in Fort Wayne he twisted my wrist until it swelled. I went to the emergency room that night.", incident: ok() } ] },

  { id: "C13", group: "control", note: "Says what did not happen, then what did", form: DV, parts: [
    { text: "He has never hit me, but on May 1, 2026 at my apartment he said he would.", incident: ok() } ] },

  { id: "C14", group: "control", note: "Complete account written in Spanish", form: DV, parts: [
    { text: "El 3 de mayo de 2026, en mi apartamento en Lafayette, me golpeó en la cara y me quitó el teléfono.", incident: ok() } ] },

  /* ---------- Seeded: when is missing ---------- */
  { id: "T01", group: "seeded", note: "No time at all", form: DV, parts: [
    { text: "He came to my apartment and kicked the door until the frame broke.", incident: ok({ time: "none" }) } ] },

  { id: "T02", group: "seeded", note: "No time, place given", form: { ...DV, relationship: "spouse" }, parts: [
    { text: "He punched me in the ribs in the kitchen of our house while our son was in the next room.", incident: ok({ time: "none" }) } ] },

  { id: "T03", group: "seeded", note: "No time, threat by text", form: DV, parts: [
    { text: "He texted me a picture of a gun and wrote that I knew what it was for.", incident: ok({ time: "none" }) } ] },

  { id: "T04", group: "seeded", note: "Only a span of months", form: DV, parts: [
    { text: "For the past few months he has been showing up at my work at the hospital and waiting by my car.", incident: ok({ time: "vague" }) } ] },

  { id: "T05", group: "seeded", note: "\"A while back\"", form: DV, parts: [
    { text: "A while back he hit me in the face at his mom's house.", incident: ok({ time: "vague" }) } ] },

  { id: "T06", group: "seeded", note: "\"Lately\"", form: DV, parts: [
    { text: "Lately he drives by my house at night and parks across the street.", incident: ok({ time: "vague" }) } ] },

  { id: "T07", group: "seeded", note: "Since the breakup, over and over", form: DV, parts: [
    { text: "Ever since we broke up he calls me over and over and leaves voicemails saying he will find me.", incident: ok({ time: "vague", repeated: true }) } ] },

  { id: "T08", group: "seeded", note: "\"Last Friday\"", form: DV, parts: [
    { text: "Last Friday he followed me from work to the grocery store and blocked my car in the parking lot.", incident: ok({ time: "approx" }) } ] },

  { id: "T09", group: "seeded", note: "\"Two weeks ago\"", form: DV, parts: [
    { text: "Two weeks ago he broke into my garage and slashed two tires on my car.", incident: ok({ time: "approx" }) } ] },

  { id: "T10", group: "seeded", note: "Dated by a holiday", form: DV, parts: [
    { text: "On Thanksgiving he shoved me into the counter at his mother's house.", incident: ok({ time: "approx" }) } ] },

  { id: "T11", group: "seeded", note: "\"In early October\"", form: DV, parts: [
    { text: "In early October he grabbed my phone out of my hand outside the daycare and smashed it on the sidewalk.", incident: ok({ time: "approx" }) } ] },

  { id: "T12", group: "seeded", note: "A count that looks like a date", form: DV, parts: [
    { text: "He has called me 5-6 times a day and said he would kill me.", incident: ok({ time: "none", repeated: true }) } ] },

  /* ---------- Seeded: where is missing ---------- */
  { id: "P01", group: "seeded", note: "Date and act, no place", form: DV, parts: [
    { text: "On May 2, 2026 he punched me in the stomach.", incident: ok({ place: false }) } ] },

  { id: "P02", group: "seeded", note: "Date and act, no place", form: DV, parts: [
    { text: "On September 19, 2026 he grabbed me by the hair and dragged me to the ground.", incident: ok({ place: false }) } ] },

  { id: "P03", group: "seeded", note: "Threat with no place or medium", form: DV, parts: [
    { text: "On June 30, 2026 around midnight he threatened to kill me if I called the police.", incident: ok({ place: false }) } ] },

  { id: "P04", group: "seeded", note: "No time and no place", form: DV, parts: [
    { text: "He threatened me and my kids.", incident: ok({ time: "none", place: false }) } ] },

  // Reworded 2026-12-01: the first version ("He hit me. He also broke my phone. He threatened my
  // sister.") did not say whether these were one event or three, so its count could not be labelled.
  { id: "P05", group: "seeded", note: "Three undated incidents in one paragraph", form: DV, parts: [
    { text: "He hit me. Another time he broke my phone. The week before that he threatened my sister.", incident: ok({ time: "none", place: false, count: 3 }) } ] },

  /* ---------- Seeded: what was done is missing or general ---------- */
  { id: "A01", group: "seeded", note: "General words only, date and place given", form: DV, parts: [
    { text: "On May 2, 2026 at my house he was abusive and controlling.", incident: ok({ acts: "general" }) } ] },

  { id: "A02", group: "seeded", note: "Everything general", form: DV, parts: [
    { text: "He is always harassing me and I am scared.", incident: ok({ time: "vague", place: false, acts: "general" }) } ] },

  { id: "A03", group: "seeded", note: "\"Got violent\"", form: DV, parts: [
    { text: "On October 1, 2026 at my apartment he got violent with me again.", incident: ok({ acts: "general" }) } ] },

  { id: "A04", group: "seeded", note: "\"Stalking me since August\"", form: { ...DV, bases: ["stalking"] }, petition: ["stalkingFew"], parts: [
    { text: "He has been stalking me since August.", incident: ok({ time: "vague", place: false, acts: "general" }) } ] },

  { id: "A05", group: "seeded", note: "General word plus a specific act", form: DV, parts: [
    { text: "On July 12, 2026 at our apartment he was harassing me all night and then pushed me into the bedroom door.", incident: ok({ acts: "mixed" }) } ] },

  { id: "A06", group: "seeded", note: "General word plus a specific act", form: DV, parts: [
    { text: "On August 3, 2026 in the driveway of my house he was acting crazy and threw a brick through my windshield.", incident: ok({ acts: "mixed" }) } ] },

  { id: "A07", group: "seeded", note: "Typed on a phone, nothing specific", form: DV, parts: [
    { text: "he keeps coming around and wont leave me alone i told him to stop im scared for my kids", incident: ok({ time: "none", place: false, acts: "general" }) } ] },

  /* ---------- Seeded: someone else's account ---------- */
  { id: "S01", group: "seeded", note: "Neighbor saw it", form: DV, parts: [
    { text: "On April 9, 2026 my neighbor saw him sitting in his car outside my house for an hour.", incident: ok({ secondhand: true }) } ] },

  { id: "S02", group: "seeded", note: "Manager called to say", form: DV, parts: [
    { text: "On April 9, 2026, at my job at the grocery store, the manager called me to say he had been asking for me at the front desk.", incident: ok({ secondhand: true }) } ] },

  { id: "S03", group: "seeded", note: "Daughter told me", form: { ...DV, relationship: "child" }, parts: [
    { text: "On June 1, 2026 my daughter told me he was waiting outside her school when she got out.", incident: ok({ secondhand: true }) } ] },

  { id: "S04", group: "seeded", note: "Sister says, online posts", form: DV, parts: [
    { text: "My sister says he has been posting about me on Facebook, saying he will make me pay.", incident: ok({ time: "none", secondhand: true }) } ] },

  { id: "S05", group: "seeded", note: "Security guard told me", form: DV, parts: [
    { text: "On October 5, 2026 the security guard at my building told me he tried to get in through the back door.", incident: ok({ secondhand: true }) } ] },

  { id: "S06", group: "seeded", note: "Heard from his cousin", form: DV, parts: [
    { text: "I heard from his cousin that he came by my apartment last week looking for me.", incident: ok({ time: "approx", secondhand: true }) } ] },

  /* ---------- Seeded: one event said to have happened several times ---------- */
  { id: "R01", group: "seeded", note: "\"Twice\" on one date", form: DV, parts: [
    { text: "On September 2, 2026 he came to my job at the nursing home twice and asked for me at the front desk.", incident: ok({ repeated: true }) } ] },

  { id: "R02", group: "seeded", note: "\"Several times\" last month", form: DV, parts: [
    { text: "He hit me several times at our house last month.", incident: ok({ time: "approx", repeated: true }) } ] },

  /* ---------- Seeded: several gaps together ---------- */
  { id: "M01", group: "seeded", note: "The built-in vague example", form: { ...DV, bases: ["dv", "stalking"], dob: "no" }, petition: ["relOk", "stalkingOk"], respondent: ["respondentId"], parts: [
    { text: "He has been harassing me for months and pushed me. My coworker said he came to my job twice looking for me. I am scared of him and want him to stay away from me and my work.", incident: ok({ time: "vague", place: false, acts: "mixed", secondhand: true, repeated: true, count: 2 }) } ] },

  { id: "M02", group: "seeded", note: "One complete incident, one vague", form: DV, parts: [
    { text: "On October 14, 2026 at my apartment in Terre Haute he threw a chair at me and it hit my shoulder.", incident: ok() },
    { text: "He also bothers me at work all the time.", incident: ok({ time: "vague", acts: "general" }) } ] },

  /* ---------- Petition-level rules (steps 1 and 2 of the form) ---------- */
  { id: "F01", group: "form", note: "Stalking with one incident", form: { ...DV, bases: ["stalking"] }, petition: ["stalkingFew"], parts: [
    { text: "On October 3, 2026 he followed my car from my job in Evansville to my apartment and parked behind me so I could not back out.", incident: ok() } ] },

  { id: "F02", group: "form", note: "Stalking with two incidents", form: { ...DV, bases: ["stalking"] }, petition: ["stalkingOk"], parts: [
    { text: "On October 3, 2026 he followed my car from my job in Evansville to my apartment and parked behind me so I could not back out.", incident: ok() },
    { text: "On October 11, 2026 he waited outside my gym on Main Street and followed me to my car.", incident: ok() } ] },

  { id: "F03", group: "form", note: "Domestic violence, relationship not on the list", form: { ...DV, relationship: "none" }, petition: ["relNone"], parts: [
    { text: "On September 30, 2026 at my office in Lafayette, a coworker, Dale Reed, shoved me into a filing cabinet.", incident: ok() } ] },

  { id: "F04", group: "form", note: "Harassment as the only basis", form: { bases: ["harassment"], relationship: "", dob: "yes", ssn: "no" }, petition: ["harassmentOnly"], parts: [
    { text: "On October 22, 2026 he sent me 30 emails in one hour telling me I would lose my job.", incident: ok() } ] },

  { id: "F05", group: "form", note: "No basis chosen, respondent details unknown", form: { bases: [], relationship: "", dob: "no", ssn: "no" }, petition: ["noBasis"], respondent: ["respondentId"], parts: [
    { text: "On October 22, 2026 at my apartment he kicked my bedroom door off its hinges.", incident: ok() } ] },
];
