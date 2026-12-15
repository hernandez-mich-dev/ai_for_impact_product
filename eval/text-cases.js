/* ================================================================
   Cases for the text checks (src/form/text-checks.js).

   Two kinds of evidence, kept apart:

   1. The clean corpus. Every paragraph of the 79 fictional petitions in
      petitions.js and holdout.js is used as one incident description,
      with ordinary field answers. Those texts were written before the
      text checks existed and for another purpose, so they are a fair
      place to count false alarms. CORPUS_EXPECTED lists, per rule, the
      paragraphs where the rule SHOULD fire because the text really
      contains the thing. It was labelled by reading the texts, not by
      running the rule. Any other fire on the corpus is a wrong fire.

   2. Seeded cases, written for one rule each. "yes" cases contain the
      thing and the rule should fire; a miss is reported, not failed.
      "no" cases are look-alikes that must not fire.

   A held-out set does not exist yet. It is to be written after the
   rules are frozen and scored once (see notes/week14/text-checks-plan.md
   in the class notes). Do not tune the signals against it when it exists.

   Everything here is fictional. Phone numbers use 555.
   ================================================================ */
/* The date each paragraph gives for what the Respondent did, typed by hand from reading the
   paragraph, in the form the date box asks for. Paragraphs with no calendar date are not listed.
   C02.0 is background ("broke up on July 20, 2026") and is not listed either. C14.0 is in Spanish. */
export const INCIDENT_DATE = {
  "C01.0": "03/03/2026", "C02.1": "10/03/2026", "C02.2": "10/09/2026", "C02.3": "10/20/2026", "C03.0": "03/03/2026", "C04.0": "09/14/2026",
  "C05.0": "06/05/2026", "C06.1": "11/08/2026", "C07.0": "10/12/2026", "C08.0": "11/02/2026", "C09.0": "08/02/2026", "C10.0": "10/10/2026",
  "C11.0": "08/15/2026", "C12.0": "07/04/2026", "C13.0": "05/01/2026", "C14.0": "05/03/2026", "P01.0": "05/02/2026", "P02.0": "09/19/2026",
  "P03.0": "06/30/2026", "A01.0": "05/02/2026", "A03.0": "10/01/2026", "A05.0": "07/12/2026", "A06.0": "08/03/2026", "S01.0": "04/09/2026",
  "S02.0": "04/09/2026", "S03.0": "06/01/2026", "S05.0": "10/05/2026", "R01.0": "09/02/2026", "M02.0": "10/14/2026", "F01.0": "10/03/2026",
  "F02.0": "10/03/2026", "F02.1": "10/11/2026", "F03.0": "09/30/2026", "F04.0": "10/22/2026", "F05.0": "10/22/2026", "HC1.0": "01/18/2026",
  "HC2.0": "11/02/2026", "HC3.0": "09/14/2026", "HC4.0": "11/03/2026", "HC5.0": "12/01/2025", "HC6.1": "08/21/2026", "HP1.0": "02/09/2026",
  "HP2.0": "10/30/2026", "HA1.0": "03/22/2026", "HA3.0": "07/07/2026", "HA4.0": "05/30/2026", "HS1.0": "08/12/2026", "HS2.0": "10/02/2026",
  "HS4.0": "09/09/2026", "HR1.0": "06/14/2026"
};

/* One entry per way a rule is run over the clean corpus. setup(c) turns a paragraph into an
   incident (and form answers); expected lists the paragraphs where the rule should fire.
   Paragraph ids are "<petition id>.<index of the paragraph>". */
export const CORPUS_RUNS = [
  { rule: "privateDetails", name: "paragraph as the description", setup: (c) => ({ inc: { details: c.text } }),
    expected: ["C01.0", "C02.2"] },   // "22 Oak Street"; "410 Mill Street"
  { rule: "dateDiffers", name: "date box holds the paragraph's own date", setup: (c) => ({ inc: { details: c.text, date: INCIDENT_DATE[c.id] || "10/14/2026" } }),
    expected: [] },
  { rule: "dateDiffers", name: "date box says 10/14/2026 for every paragraph", setup: (c) => ({ inc: { details: c.text, date: "10/14/2026" } }),
    expected: Object.keys(INCIDENT_DATE).filter(id => INCIDENT_DATE[id] !== "10/14/2026") },
  /* The five two-signal rules. The test form: stalking is the reason, "not a family or household
     member", only the stalking act checked, one incident, and the filer on its witness list. The
     expected lists were typed by hand from reading the 87 paragraphs:
       secondHand     everything the paragraph says the Respondent did is what someone else saw or said
       relationWord   the paragraph says the filer and the Respondent are or were partners, or have a child
       actNotChecked  the paragraph says the Respondent struck, choked or bit the filer, or an injury is named
       severalEvents  the paragraph holds more than one event; "either" marks paragraphs that can be read both ways */
  { rule: "secondHand", name: "paragraph as the description, filer on the witness list", setup: (c) => ({ inc: { details: c.text } }),
    expected: ["S01.0", "S02.0", "S03.0", "S04.0", "S05.0", "S06.0", "HS1.0", "HS2.0", "HS3.0", "HS4.0"] },
  { rule: "relationWord", name: "paragraph as the description, Relationship says not family", setup: (c) => ({ inc: { details: c.text } }),
    expected: ["C02.0", "C06.0", "T02.0", "T07.0", "HR2.0"] },
  { rule: "actNotChecked", name: "paragraph as the description, physical harm not checked", setup: (c) => ({ inc: { details: c.text } }),
    expected: ["C01.0", "C02.3", "C05.0", "C06.1", "C12.0", "C14.0", "T02.0", "T05.0", "P01.0", "P05.0", "R02.0", "M02.0", "HC1.0", "HC6.1", "HP1.0", "HP3.0", "HA4.0", "HM2.0"] },
  { rule: "severalEvents", name: "paragraph as the only incident, stalking selected", setup: (c) => ({ inc: { details: c.text } }),
    expected: ["C09.0", "P05.0", "M01.0", "T04.0", "T07.0", "T12.0", "R02.0", "HR2.0", "HM2.0"], either: ["R01.0", "HR1.0", "A04.0"] },
  { rule: "householdNamed", name: "paragraph as the description, Sam Avery in the household and not marked", setup: (c) => ({ inc: { details: c.text }, form: { household: [{ name: "Sam Avery", protected: false }] } }),
    expected: [] },
  { rule: "couldNotRead", name: "paragraph as the description", setup: (c) => ({ inc: { details: c.text } }),
    expected: ["C14.0"] },   // the one paragraph in Spanish
  { rule: "witnessNamed", name: "paragraph as the description, Dale Reed and Tasha Avery known to the form, neither on this witness list",
    setup: (c) => ({ inc: { details: c.text }, form: { household: [{ name: "Tasha Avery", protected: true }, { name: "Dale Reed", protected: true }] } }),
    expected: [] },   // F03.0 has Dale Reed as the one who shoved her and HS3.0 has "According to my friend Tasha"; neither says the person was there with the filer
  { rule: "placesElsewhere", name: "paragraph typed into the Place box", setup: (c) => ({ inc: { place: c.text, details: "He was there." }, form: { county: "Allen", countyReasons: ["happened"] } }),
    expected: [] }
];

const d = (details, extra = {}) => ({ details, ...extra });
const dana = { date: "10/14/2026", place: "My work", details: "He waited by my car.", witnesses: [{ name: "Jordan Avery", self: true }, { name: "Dana Whitfield", self: false }], files: [] };
const known = { household: [{ name: "Riley Avery", protected: true }], moreIncidents: [dana] };
const riley = { household: [{ name: "Riley Avery", protected: false }] };
const p = (place) => ({ place, details: "He would not let me leave." });
const place = (where) => ({ date: "10/14/2026", place: where, details: "He would not let me leave.", witnesses: [{ name: "Jordan Avery", self: true }], files: [] });
export const SEEDED = [
  /* ---------------- Rule 14: private details ---------------- */
  { id: "P01", rule: "privateDetails", fire: "yes", note: "Phone, dashes", inc: d("On October 3 he called me 40 times at 260-555-0142 while I was at work.") },
  { id: "P02", rule: "privateDetails", fire: "yes", note: "Phone, brackets", inc: d("I changed my number to (260) 555-0142 and he found it within a week.") },
  { id: "P03", rule: "privateDetails", fire: "yes", note: "Phone, dots", inc: d("He texted 260.555.0142 all night on November 2.") },
  { id: "P04", rule: "privateDetails", fire: "yes", note: "Phone, spaces", inc: d("The calls came to 260 555 0142, which is my mother's phone.") },
  { id: "P05", rule: "privateDetails", fire: "yes", note: "Phone, ten digits run together", inc: d("He kept calling 2605550142 after I blocked his other number.") },
  { id: "P06", rule: "privateDetails", fire: "yes", note: "Phone, seven digits", inc: d("He left voicemails on 555-0142 saying he knew where I was.") },
  { id: "P07", rule: "privateDetails", fire: "yes", note: "Phone in the Place box", inc: d("He stood outside for an hour.", { place: "My sister's house, 260-555-0142" }) },
  { id: "P08", rule: "privateDetails", fire: "yes", note: "SSN, dashed", inc: d("He opened a credit card using my Social Security number, 123-45-6789, in June.") },
  { id: "P09", rule: "privateDetails", fire: "yes", note: "SSN, nine digits after the words", inc: d("He wrote my social security number 123456789 on the note he left.") },
  { id: "P10", rule: "privateDetails", fire: "yes", note: "Address with apartment", inc: d("I am staying at 1420 Oak Street, Apt 3 now and he showed up there on October 14.") },
  { id: "P11", rule: "privateDetails", fire: "yes", note: "Address with a direction and short street word", inc: d("He waited outside 22 W. Main St. until my shift ended.") },
  { id: "P12", rule: "privateDetails", fire: "yes", note: "Numbered street", inc: d("He followed me to 305 5th Avenue, where my daughter goes to daycare.") },
  { id: "P13", rule: "privateDetails", fire: "yes", note: "Address typed in lower case", inc: d("he came to my new place at 1420 oak street on friday night.") },
  { id: "P14", rule: "privateDetails", fire: "yes", note: "PO box", inc: d("He sent letters to my new PO Box 112 in Angola.") },
  { id: "P15", rule: "privateDetails", fire: "yes", note: "Address with no street word", inc: d("He found the shelter at 77 Broadway and waited across the road.") },

  { id: "N01", rule: "privateDetails", fire: "no", note: "Dates with dashes and slashes", inc: d("On 10-14-2026 and again on 10/15/2026 he waited by my car. The first time was 3-2-2026.") },
  { id: "N02", rule: "privateDetails", fire: "no", note: "ZIP plus four", inc: d("It happened in Fort Wayne, IN 46802-1234 outside the library.") },
  { id: "N03", rule: "privateDetails", fire: "no", note: "A day of the month before a court's name", inc: d("On May 3 Family Court ordered him to stay away, and he came back the next day.") },
  { id: "N04", rule: "privateDetails", fire: "no", note: "A count before a court's name", inc: d("He missed 2 Allen Superior Court hearings and blamed me for it.") },
  { id: "N05", rule: "privateDetails", fire: "no", note: "A year range", inc: d("We lived together 2019-2021 and he hit me several times in that period.") },
  { id: "N06", rule: "privateDetails", fire: "no", note: "A case number", inc: d("This is the same person as in case 02D01-2601-PO-000123.") },
  { id: "N07", rule: "privateDetails", fire: "no", note: "Times, counts and money", inc: d("At 10:30 pm he called 14 times, then sent 3 texts demanding $1,200 for rent.") },
  { id: "N08", rule: "privateDetails", fire: "no", note: "A speed on a named street", inc: d("He drove 60 on North Clinton Street behind me with his lights off.") },
  { id: "N09", rule: "privateDetails", fire: "no", note: "Lower-case words that are also street words", inc: d("It took 5 minutes this way. I spent 3 days in court over it and 2 nights at my mother's place.") },
  { id: "N10", rule: "privateDetails", fire: "no", note: "A hotline number", inc: d("I called the hotline at 1-800-799-7233 after he left.") },
  { id: "N11", rule: "privateDetails", fire: "no", note: "911 and a badge number", inc: d("I called 911 and Officer Reyes, badge 4471, took the report.") },
  { id: "N12", rule: "privateDetails", fire: "no", note: "The address entered for the Respondent", inc: d("He dragged me into his house at 9 Elm Ave and would not let me leave."), form: { respondent: { name: "Morgan Hale", address: "9 Elm Ave, Fort Wayne, IN" } } },
  { id: "N13", rule: "privateDetails", fire: "no", note: "An address in the Place box, where the form asks for it", inc: d("He broke the window and climbed in.", { place: "1420 Oak Street, Fort Wayne" }) },
  { id: "N14", rule: "privateDetails", fire: "no", note: "A street named without a number", inc: d("He followed me down Oak Street to the bus stop on October 14.") },
  { id: "N15", rule: "privateDetails", fire: "no", note: "Ages and weeks", inc: d("I am 5-6 weeks pregnant and he is 34. Our son is 9.") },

  /* ---------------- Rule 6: a date in the description differs from the date box ----------------
     The date box is 10/14/2026 unless the case sets another. */
  { id: "D01", rule: "dateDiffers", fire: "yes", note: "Day differs", inc: d("On October 4, 2026, he came to my job and would not leave.") },
  { id: "D02", rule: "dateDiffers", fire: "yes", note: "Month differs, no year", inc: d("He hit me on September 14 at my mother's house.") },
  { id: "D03", rule: "dateDiffers", fire: "yes", note: "Numbers with slashes", inc: d("This happened on 10/24/2026 around 9 pm in the parking lot. He blocked my car.") },
  { id: "D04", rule: "dateDiffers", fire: "yes", note: "Day before the month", inc: d("It was the 4th of October when he showed up at my door.") },
  { id: "D05", rule: "dateDiffers", fire: "yes", note: "Lower case, short month", inc: d("on oct 4 he kicked my door in") },
  { id: "D06", rule: "dateDiffers", fire: "yes", note: "Year differs", inc: d("On October 14, 2025 he threw a chair at me.") },
  { id: "D07", rule: "dateDiffers", fire: "yes", note: "Box holds a month and year only", inc: d("On September 30, 2026 he followed me home.", { date: "10/2026" }) },
  { id: "D08", rule: "dateDiffers", fire: "yes", note: "Day, month, year", inc: d("He followed me home on 4 October 2026 and sat outside for an hour.") },
  { id: "D09", rule: "dateDiffers", fire: "yes", note: "Two dates, neither is the box", inc: d("On October 3 he called 40 times. On October 9 he came to my work.") },
  { id: "D10", rule: "dateDiffers", fire: "yes", note: "Year first", inc: d("2026-10-04: he came to my apartment and banged on the door.") },
  { id: "D11", rule: "dateDiffers", fire: "yes", note: "Short month with a full stop", inc: d("Oct. 4th, around midnight, he slashed my tires.") },
  { id: "D12", rule: "dateDiffers", fire: "yes", note: "Date in a later sentence", inc: d("He has a key to my building. He let himself in on November 2, 2026 and waited in my kitchen.") },
  { id: "D13", rule: "dateDiffers", fire: "yes", note: "Numbers with no year", inc: d("On 10/4 he came to my job.") },
  { id: "D14", rule: "dateDiffers", fire: "yes", note: "Month and year with no day", inc: d("In September 2026 he broke my window.") },
  { id: "D15", rule: "dateDiffers", fire: "yes", note: "Day written as a word", inc: d("On the fourth of October he came to my house.") },
  { id: "D16", rule: "dateDiffers", fire: "yes", note: "The Respondent named, not he or she", inc: d("On October 4, 2026, Morgan came to my job and would not leave.") },
  { id: "D17", rule: "dateDiffers", fire: "yes", note: "A person the form does not name", inc: d("On October 4, 2026, Sam slapped my face.") },

  { id: "E01", rule: "dateDiffers", fire: "no", note: "Same date, written out", inc: d("On October 14, 2026, he waited by my car.") },
  { id: "E02", rule: "dateDiffers", fire: "no", note: "After midnight, one day on", inc: d("He started banging on my door late at night and he was still there at 1 am on October 15.") },
  { id: "E03", rule: "dateDiffers", fire: "no", note: "A since date", inc: d("He has been texting me every day since October 1, 2026. That day he came to my job.") },
  { id: "E04", rule: "dateDiffers", fire: "no", note: "The date he was served", inc: d("He was served with the no-trespass notice on October 1, 2026. Two weeks later he came to my job anyway.") },
  { id: "E05", rule: "dateDiffers", fire: "no", note: "The date of the police report", inc: d("He broke my window. I reported it to the police on October 17, 2026 and they said he had done this before.") },
  { id: "E06", rule: "dateDiffers", fire: "no", note: "A from-to range", inc: d("From October 3 to October 9 he called me every night, and then he showed up in person.") },
  { id: "E07", rule: "dateDiffers", fire: "no", note: "The date of the break-up", inc: d("We broke up on July 20, 2026 and he has not accepted it. He came to my work and screamed at me.") },
  { id: "E08", rule: "dateDiffers", fire: "no", note: "Two dates, one is the box", inc: d("On 10/14/2026 he followed me home. He had done the same on 10/02/2026.") },
  { id: "E09", rule: "dateDiffers", fire: "no", note: "Numbers that are not dates", inc: d("He calls 24/7. He called 5-6 times that night and said we split the kids 50/50.") },
  { id: "E10", rule: "dateDiffers", fire: "no", note: "may and march as ordinary words", inc: d("He said he may 3 or 4 times come by. I march 2 miles to work and he follows me.") },
  { id: "E11", rule: "dateDiffers", fire: "no", note: "Box holds the same month and year", inc: d("On October 4, 2026 he came to my job.", { date: "10/2026" }) },
  { id: "E12", rule: "dateDiffers", fire: "no", note: "Box is not a date (the field check asks about that)", inc: d("On October 4, 2026 he came to my job.", { date: "last month" }) },
  { id: "E13", rule: "dateDiffers", fire: "no", note: "Times, money and an address", inc: d("At 10:30 pm he came to 1420 Oak Street, unit 3-2, and demanded $1,200.") },
  { id: "E14", rule: "dateDiffers", fire: "no", note: "A court date", inc: d("Our court hearing is on November 20, 2026 and he told me I would not make it there.") },
  { id: "E15", rule: "dateDiffers", fire: "no", note: "A before date", inc: d("Before October 1, 2026 he had never come to my job.") },
  { id: "E16", rule: "dateDiffers", fire: "no", note: "A birth date", inc: d("My son was born on March 3, 2019. He took him from daycare without telling me.") },
  { id: "E17", rule: "dateDiffers", fire: "no", note: "A date for something nobody did", inc: d("The lease ended on September 30, 2026. He came back and refused to leave.") },

  /* ---------------- Rules 3 and 8: second-hand wording, with the filer on the witness list ---------------- */
  { id: "S01", rule: "secondHand", fire: "yes", note: "Told by a coworker", inc: d("My coworker told me he was waiting by my car again after my shift ended.") },
  { id: "S02", rule: "secondHand", fire: "yes", note: "Seen by a neighbor", inc: d("My neighbor saw him sitting in his car outside my house for an hour.") },
  { id: "S03", rule: "secondHand", fire: "yes", note: "Says she was not there", inc: d("I was not there. My roommate told me he came to the door and asked for me.") },
  { id: "S04", rule: "secondHand", fire: "yes", note: "According to", inc: d("According to my landlord, he tried every door on my floor.") },
  { id: "S05", rule: "secondHand", fire: "yes", note: "Heard from", inc: d("I heard from a friend that he has been asking people where I live now.") },
  { id: "S06", rule: "secondHand", fire: "yes", note: "A named person told her, Respondent named", inc: d("Dana told me Morgan was outside my office all afternoon.") },
  { id: "S07", rule: "secondHand", fire: "yes", note: "Away when it happened", inc: d("He broke into my garage while I was at work.") },
  { id: "S08", rule: "secondHand", fire: "yes", note: "A call from work", inc: d("The manager at my job called to say he had been asking for my schedule.") },
  { id: "S09", rule: "secondHand", fire: "yes", note: "Present tense", inc: d("My mom says he drives past her house looking for me.") },
  { id: "S10", rule: "secondHand", fire: "yes", note: "Someone told me", inc: d("Someone told me he was at the bar asking where I live.") },
  { id: "S11", rule: "secondHand", fire: "yes", note: "The Respondent is not called he or she", inc: d("A nurse at the clinic where I work said a man matching his description had been asking which days I work.") },
  { id: "S12", rule: "secondHand", fire: "yes", note: "Another person found out", inc: d("My sister found out he made a fake profile of me.") },

  { id: "T01", rule: "secondHand", fire: "no", note: "The Respondent speaking", inc: d("He told me he would kill me if I left.") },
  { id: "T02", rule: "secondHand", fire: "no", note: "The Respondent's name as the teller", inc: d("Morgan told me he was outside and that I had better come down.") },
  { id: "T03", rule: "secondHand", fire: "no", note: "Own account, then what a sister said", inc: d("He punched me in the arm. My sister told me he had done the same to her.") },
  { id: "T04", rule: "secondHand", fire: "no", note: "Saw it too", inc: d("I saw him by my car and my neighbor saw him too.") },
  { id: "T05", rule: "secondHand", fire: "no", note: "Told me to", inc: d("My sister told me to call the police after he left.") },
  { id: "T06", rule: "secondHand", fire: "no", note: "The Respondent is the brother", inc: d("My brother told me he was coming over, and an hour later he kicked my door in."), form: { relGroup: "family", relLine: "blood" } },
  { id: "T07", rule: "secondHand", fire: "no", note: "Filer not on the witness list (the field check asks)", inc: d("My coworker told me he was waiting by my car.", { witnesses: [{ name: "Dana Whitfield", self: false }] }) },
  { id: "T08", rule: "secondHand", fire: "no", note: "A boss speaking about the filer", inc: d("My boss said I could leave early, and he followed me to my car.") },
  { id: "T09", rule: "secondHand", fire: "no", note: "The Respondent quoting a neighbor", inc: d("He said my neighbor saw him and that he did not care.") },
  { id: "T10", rule: "secondHand", fire: "no", note: "A coworker's offer", inc: d("My coworker told me she would walk me to my car, and he was waiting there.") },
  { id: "T11", rule: "secondHand", fire: "no", note: "The filer telling a neighbor", inc: d("I told my neighbor he was following me.") },
  { id: "T12", rule: "secondHand", fire: "no", note: "Watched it herself", inc: d("My neighbor saw him break my window, which I watched from inside.") },
  { id: "T13", rule: "secondHand", fire: "no", note: "Own account with a remark added", inc: d("When I got home he was sitting on my porch, and my neighbor said he had been there an hour.") },
  { id: "T14", rule: "secondHand", fire: "no", note: "A threat passed on by the Respondent's friend is still the filer's own account of the rest", inc: d("He grabbed my wrist. His friend told me he would not let go until I got in the car.") },

  /* ---------------- Rule 9: a relationship word, with "not a family or household member" on the Relationship step ---------------- */
  { id: "R01", rule: "relationWord", fire: "yes", note: "Ex-husband, named", inc: d("My ex-husband Morgan came to my house and banged on the door.") },
  { id: "R02", rule: "relationWord", fire: "yes", note: "Name first", inc: d("Morgan Hale, my ex-boyfriend, texted me 30 times in an hour.") },
  { id: "R03", rule: "relationWord", fire: "yes", note: "He is my brother", inc: d("He is my brother and he has a key to my house.") },
  { id: "R04", rule: "relationWord", fire: "yes", note: "We dated", inc: d("We dated for two years. After we broke up he started following me.") },
  { id: "R05", rule: "relationWord", fire: "yes", note: "Children together", inc: d("We have two children together and he uses the exchanges to threaten me.") },
  { id: "R06", rule: "relationWord", fire: "yes", note: "He and I were married", inc: d("He and I were married for six years.") },
  { id: "R07", rule: "relationWord", fire: "yes", note: "Ex-husband with no name", inc: d("My ex-husband came to my job and waited by my car.") },
  { id: "R08", rule: "relationWord", fire: "yes", note: "Divorce implied", inc: d("Since I filed for divorce he shows up at my job.") },
  { id: "R09", rule: "relationWord", fire: "yes", note: "Our son", inc: d("He punched the wall while our son was in the next room.") },
  { id: "R10", rule: "relationWord", fire: "yes", note: "The father of my kids", inc: d("The father of my kids followed me home.") },

  { id: "Q01", rule: "relationWord", fire: "no", note: "A husband who is not the Respondent", inc: d("My husband and I were leaving when he followed our car.") },
  { id: "Q02", rule: "relationWord", fire: "no", note: "A husband as a witness", inc: d("My husband saw him outside our house.") },
  { id: "Q03", rule: "relationWord", fire: "no", note: "Someone else's house", inc: d("He came to my mother's house and pounded on the door.") },
  { id: "Q04", rule: "relationWord", fire: "no", note: "An ex's partner", inc: d("My ex’s new girlfriend keyed my car.") },
  { id: "Q05", rule: "relationWord", fire: "no", note: "The Respondent is a relative's partner", inc: d("Morgan is my sister's boyfriend and he will not stop texting me.") },
  { id: "Q06", rule: "relationWord", fire: "no", note: "Relationship step already says family", inc: d("My ex-husband Morgan came to my house."), form: { relGroup: "family", relLine: "exspouse" } },
  { id: "Q07", rule: "relationWord", fire: "no", note: "An ex-husband the Respondent mentions", inc: d("He told me my ex-husband would hear about this.") },
  { id: "Q08", rule: "relationWord", fire: "no", note: "An ex-husband as a witness", inc: d("My ex-husband was with me and saw him do it.") },
  { id: "Q09", rule: "relationWord", fire: "no", note: "Broke up a fight", inc: d("We broke up the fight between him and my cousin.") },
  { id: "Q10", rule: "relationWord", fire: "no", note: "The Respondent's claim", inc: d("He tells people we dated, which is not true. I have never spoken to him.") },
  { id: "Q11", rule: "relationWord", fire: "no", note: "Never dated", inc: d("We never dated. He is a customer at my work.") },
  { id: "Q12", rule: "relationWord", fire: "no", note: "A coworker", inc: d("He is my coworker and he waits for me after every shift.") },

  /* ---------------- Rule 10: an act in plain words, with its box not checked ----------------
     The test form has only the stalking act checked. Animal cruelty also needs the Relationship
     step to say family or household member. */
  { id: "A01", rule: "actNotChecked", fire: "yes", note: "Punched", inc: d("He punched me in the stomach.") },
  { id: "A02", rule: "actNotChecked", fire: "yes", note: "Slapped, after another verb", inc: d("He grabbed my arm and slapped me across the face.") },
  { id: "A03", rule: "actNotChecked", fire: "yes", note: "The Respondent named", inc: d("Morgan choked me until I could not breathe.") },
  { id: "A04", rule: "actNotChecked", fire: "yes", note: "Lower case", inc: d("he was yelling and then hit me with a belt") },
  { id: "A05", rule: "actNotChecked", fire: "yes", note: "Bit", inc: d("She bit my arm when I tried to close the door.") },
  { id: "A06", rule: "actNotChecked", fire: "yes", note: "Broke my nose", inc: d("He broke my nose in the kitchen.") },
  { id: "A07", rule: "actNotChecked", fire: "yes", note: "Killed a dog, family relationship", inc: d("He killed our dog in the back yard."), form: { reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["fear"] } },
  { id: "A08", rule: "actNotChecked", fire: "yes", note: "Kicked a cat, family relationship", inc: d("He kicked my cat across the room."), form: { reasons: ["dv"], relGroup: "family", relLine: "dating", acts: ["fear"] } },
  { id: "A09", rule: "actNotChecked", fire: "yes", note: "Choking in other words", inc: d("He put his hands around my neck and squeezed.") },
  { id: "A10", rule: "actNotChecked", fire: "yes", note: "An injury from a shove", inc: d("He shoved me into the counter and my arm was bruised for a week.") },
  { id: "A11", rule: "actNotChecked", fire: "yes", note: "A person the form does not name", inc: d("Sam slapped my face.") },

  { id: "B01", rule: "actNotChecked", fire: "no", note: "Never", inc: d("He has never hit me, but he said he would.") },
  { id: "B02", rule: "actNotChecked", fire: "no", note: "Tried to", inc: d("He tried to hit me and I ducked.") },
  { id: "B03", rule: "actNotChecked", fire: "no", note: "Threatened to", inc: d("He threatened to stab me.") },
  { id: "B04", rule: "actNotChecked", fire: "no", note: "A threat to a pet", inc: d("He said he would kill my dog."), form: { reasons: ["dv"], relGroup: "family", relLine: "spouse", acts: ["fear"] } },
  { id: "B05", rule: "actNotChecked", fire: "no", note: "If", inc: d("If he hit me again I would call the police.") },
  { id: "B06", rule: "actNotChecked", fire: "no", note: "Hit a wall", inc: d("He punched the wall next to my head.") },
  { id: "B07", rule: "actNotChecked", fire: "no", note: "The box is checked", inc: d("He punched me in the stomach."), form: { acts: ["stalking", "harm"] } },
  { id: "B08", rule: "actNotChecked", fire: "no", note: "Hit me up", inc: d("He hit me up for money every week.") },
  { id: "B09", rule: "actNotChecked", fire: "no", note: "A pet, Relationship step says not family", inc: d("He killed my dog.") },
  { id: "B10", rule: "actNotChecked", fire: "no", note: "Hit a car and a door", inc: d("He kicked my door in and hit my car with a bat.") },
  { id: "B11", rule: "actNotChecked", fire: "no", note: "The dog bit him", inc: d("My dog bit him when he reached over the fence.") },
  { id: "B12", rule: "actNotChecked", fire: "no", note: "Did not", inc: d("He swung at me but did not hit me.") },
  { id: "B13", rule: "actNotChecked", fire: "no", note: "The filer slapped him", inc: d("I slapped him after he grabbed my phone.") },
  { id: "B14", rule: "actNotChecked", fire: "no", note: "Beat me to the door", inc: d("She beat me to the door and locked it.") },
  { id: "B15", rule: "actNotChecked", fire: "no", note: "Almost", inc: d("He almost hit me with his truck.") },
  { id: "B16", rule: "actNotChecked", fire: "no", note: "Someone else was hit", inc: d("My sister told me he hit my nephew.") },
  { id: "B17", rule: "actNotChecked", fire: "no", note: "Going to", inc: d("I thought he was going to hit me.") },
  { id: "B18", rule: "actNotChecked", fire: "no", note: "Didn't", inc: d("He didn't hit me that night.") },
  { id: "B19", rule: "actNotChecked", fire: "no", note: "The filer hit her own head", inc: d("He startled me and I hit my head on the cabinet.") },

  /* ---------------- Rule 4: more than one event in one box, when the count matters ----------------
     The test form has stalking selected and one incident. */
  { id: "V01", rule: "severalEvents", fire: "yes", note: "Two dates", inc: d("On October 3 he called 40 times. On October 9 he came to my work.") },
  { id: "V02", rule: "severalEvents", fire: "yes", note: "The next day", inc: d("On October 14 he followed me home. The next day he came to my job.") },
  { id: "V03", rule: "severalEvents", fire: "yes", note: "Every day", inc: d("He texts me every day and drives past my house.") },
  { id: "V04", rule: "severalEvents", fire: "yes", note: "For the past few months", inc: d("He has been showing up at my work for the past few months.") },
  { id: "V05", rule: "severalEvents", fire: "yes", note: "Another time", inc: d("He hit me. Another time he broke my phone.") },
  { id: "V06", rule: "severalEvents", fire: "yes", note: "Two weeks later", inc: d("He followed me home on October 14. Two weeks later he was outside my gym.") },
  { id: "V07", rule: "severalEvents", fire: "yes", note: "On several occasions", inc: d("He has come to my job on several occasions.") },
  { id: "V08", rule: "severalEvents", fire: "yes", note: "Harassment only, times a day", inc: d("He calls my work 10 times a day."), form: { reasons: ["harassment"], relLine: "harassment", acts: ["harassment"] } },
  { id: "V09", rule: "severalEvents", fire: "yes", note: "Keeps coming, no time words", inc: d("He keeps coming to my house.") },
  { id: "V10", rule: "severalEvents", fire: "yes", note: "Again", inc: d("He did it again last week.") },
  { id: "V11", rule: "severalEvents", fire: "yes", note: "Several times in a month", inc: d("He hit me several times last month.") },

  { id: "W01", rule: "severalEvents", fire: "no", note: "One event", inc: d("On October 14 he followed me home and sat outside for an hour.") },
  { id: "W02", rule: "severalEvents", fire: "no", note: "Many texts in one night", inc: d("He sent me 14 texts between 10 pm and midnight.") },
  { id: "W03", rule: "severalEvents", fire: "no", note: "A bruise that lasted", inc: d("My arm was bruised for a week after he grabbed me.") },
  { id: "W04", rule: "severalEvents", fire: "no", note: "The next day, the filer went to the police", inc: d("He followed me home. The next day I reported it to the police, and they said he had a record.") },
  { id: "W05", rule: "severalEvents", fire: "no", note: "Two incidents are already listed", inc: d("x"), form: { incidents: [{ ...place("My work"), details: "On October 3 he called. On October 9 he came to my work." }, place("My home")] } },
  { id: "W06", rule: "severalEvents", fire: "no", note: "Domestic violence is the reason, so the count is not asked about", inc: d("On October 14 he followed me home. The next day he came to my job."), form: { reasons: ["dv"] } },
  { id: "W07", rule: "severalEvents", fire: "no", note: "Hours, not days", inc: d("He has been outside my building for two hours tonight.") },
  { id: "W08", rule: "severalEvents", fire: "no", note: "A since date and one event", inc: d("Since October 1, 2026 he has parked outside. On October 14, 2026 he came to the door.") },
  { id: "W09", rule: "severalEvents", fire: "no", note: "An arrest date and one event", inc: d("He was arrested on October 3, 2026. On October 14, 2026 he came to my job.") },
  { id: "W10", rule: "severalEvents", fire: "no", note: "A threat about the future", inc: d("He said he would come back every day until I talked to him.") },
  { id: "W11", rule: "severalEvents", fire: "no", note: "The filer's own routine", inc: d("I work every day until 5, and he was waiting when I came out.") },
  { id: "W12", rule: "severalEvents", fire: "no", note: "A child's reaction", inc: d("My daughter cries every night because of what he did.") },
  { id: "W13", rule: "severalEvents", fire: "no", note: "Two weeks later, a court date", inc: d("He followed me home. Two weeks later there was a court hearing and he did not come.") },

  /* ---------------- Rule 12: a household member an act or threat was aimed at, not marked "Needs Protected" ----------------
     These cases add Riley Avery to the household, not marked. */
  { id: "H01", rule: "householdNamed", fire: "yes", note: "A threat to take", inc: d("He threatened to take Riley and never bring him back."), form: riley },
  { id: "H02", rule: "householdNamed", fire: "yes", note: "Grabbed, with my son", inc: d("He grabbed my son Riley by the arm and dragged him to the car."), form: riley },
  { id: "H03", rule: "householdNamed", fire: "yes", note: "Screamed at", inc: d("He screamed at Riley until she cried."), form: riley },
  { id: "H04", rule: "householdNamed", fire: "yes", note: "A threat to kill", inc: d("He said he would kill Riley if I called the police."), form: riley },
  { id: "H05", rule: "householdNamed", fire: "yes", note: "Slapped", inc: d("He slapped Riley across the face."), form: riley },
  { id: "H06", rule: "householdNamed", fire: "yes", note: "No name, only our son", inc: d("He hit our son."), form: riley },
  { id: "H07", rule: "householdNamed", fire: "yes", note: "Name before the verb", inc: d("Riley was hit by a plate he threw."), form: riley },
  { id: "H08", rule: "householdNamed", fire: "yes", note: "Both of us", inc: d("He pushed me and Riley down the steps."), form: riley },

  { id: "I01", rule: "householdNamed", fire: "no", note: "A witness", inc: d("Riley saw him hit me."), form: riley },
  { id: "I02", rule: "householdNamed", fire: "no", note: "Already marked Needs Protected", inc: d("He slapped Riley across the face."), form: { household: [{ name: "Riley Avery", protected: true }] } },
  { id: "I03", rule: "householdNamed", fire: "no", note: "In front of", inc: d("He hit me in front of Riley."), form: riley },
  { id: "I04", rule: "householdNamed", fire: "no", note: "The name starts the next clause", inc: d("He hit me and Riley called 911."), form: riley },
  { id: "I05", rule: "householdNamed", fire: "no", note: "Feelings", inc: d("He hurt Riley’s feelings by not showing up."), form: riley },
  { id: "I06", rule: "householdNamed", fire: "no", note: "The household member acting", inc: d("Riley pushed him away from me."), form: riley },
  { id: "I07", rule: "householdNamed", fire: "no", note: "A phone", inc: d("He threatened to take Riley’s phone."), form: riley },
  { id: "I08", rule: "householdNamed", fire: "no", note: "Past a room", inc: d("He dragged me past Riley's room."), form: riley },
  { id: "I09", rule: "householdNamed", fire: "no", note: "Not on the Household Members step", inc: d("He slapped Riley across the face.") },
  { id: "I10", rule: "householdNamed", fire: "no", note: "A different name on the step", inc: d("He slapped Riley across the face."), form: { household: [{ name: "Sam Avery", protected: false }] } },

  /* ---------------- Rule 5: could not read ---------------- */
  { id: "U01", rule: "couldNotRead", fire: "yes", note: "Spanish with accents", inc: d("El 3 de mayo de 2026, en mi apartamento, me golpeó en la cara y me quitó el teléfono.") },
  { id: "U02", rule: "couldNotRead", fire: "yes", note: "Spanish typed without accents", inc: d("No me dejo salir de la casa y me pego en la cara") },
  { id: "U03", rule: "couldNotRead", fire: "yes", note: "French", inc: d("Il est venu chez moi et il a cassé la fenêtre de ma chambre.") },
  { id: "U04", rule: "couldNotRead", fire: "yes", note: "Chinese", inc: d("他在我的公寓外面等了一个小时") },
  { id: "U05", rule: "couldNotRead", fire: "yes", note: "Same as above", inc: d("Same as above.") },
  { id: "U06", rule: "couldNotRead", fire: "yes", note: "See Attachment", inc: d("See Attachment", { files: ["incident-2.pdf"] }) },
  { id: "U07", rule: "couldNotRead", fire: "yes", note: "See incident 1", inc: d("see incident 1") },
  { id: "U08", rule: "couldNotRead", fire: "yes", note: "N/A", inc: d("N/A") },
  { id: "U09", rule: "couldNotRead", fire: "yes", note: "Short Spanish", inc: d("Me pegó.") },
  { id: "U10", rule: "couldNotRead", fire: "yes", note: "Half English, half Spanish", inc: d("He came to my house y me dijo que me iba a matar, then he left.") },
  { id: "U11", rule: "couldNotRead", fire: "yes", note: "A pointer inside a sentence", inc: d("It is the same thing as I wrote above for the first one.") },

  { id: "X01", rule: "couldNotRead", fire: "no", note: "Three words of English", inc: d("He hit me.") },
  { id: "X02", rule: "couldNotRead", fire: "no", note: "Terse English with no small words", inc: d("Punched me twice, kicked me, broke two ribs Friday.") },
  { id: "X03", rule: "couldNotRead", fire: "no", note: "English with an accented name", inc: d("José came to my house and he kicked the door in.") },
  { id: "X04", rule: "couldNotRead", fire: "no", note: "English with Spanish place names", inc: d("He came to La Casa de Tacos on Calle Ocho and yelled at me.") },
  { id: "X05", rule: "couldNotRead", fire: "no", note: "Lower case, no punctuation", inc: d("i dont have exact dates but he punched me in the face at least 3 times this year") },
  { id: "X06", rule: "couldNotRead", fire: "no", note: "An attachment mentioned in a full description", inc: d("He sent me 30 texts in an hour. See the attached screenshots for what they said.") },
  { id: "X07", rule: "couldNotRead", fire: "no", note: "The word same in a sentence", inc: d("He did the same thing he did before and waited by my car.") },
  { id: "X08", rule: "couldNotRead", fire: "no", note: "A quoted threat in Spanish", inc: d("He stood at my door and yelled te voy a matar until my neighbor came out.") },
  { id: "X09", rule: "couldNotRead", fire: "no", note: "Numbers and times", inc: d("10/14/2026 9:30 pm 14 calls, 3 voicemails, 2 emails.") },

  /* ---------------- Rule 7: a person the description says was there, not on that incident's witness list ----------------
     These cases put Riley Avery on the Household Members step, and Dana Whitfield on another incident's witness list. */
  { id: "K01", rule: "witnessNamed", fire: "yes", note: "Was with me", inc: d("Dana was with me when he blocked the door."), form: known },
  { id: "K02", rule: "witnessNamed", fire: "yes", note: "Saw it", inc: d("He grabbed my arm. Dana saw him do it."), form: known },
  { id: "K03", rule: "witnessNamed", fire: "yes", note: "And I", inc: d("Dana and I were leaving when he blocked the door."), form: known },
  { id: "K04", rule: "witnessNamed", fire: "yes", note: "In front of a household member", inc: d("He screamed at me in front of Riley."), form: known },
  { id: "K05", rule: "witnessNamed", fire: "yes", note: "With my coworker", inc: d("I was walking to my car with my coworker Dana when he came up behind us."), form: known },
  { id: "K06", rule: "witnessNamed", fire: "yes", note: "Called 911", inc: d("He kicked the door. Riley called 911 from the bedroom."), form: known },
  { id: "K07", rule: "witnessNamed", fire: "yes", note: "A person the form does not hold", inc: d("My friend Tasha was with me when he blocked the door."), form: known },
  { id: "K08", rule: "witnessNamed", fire: "yes", note: "No name, only my son", inc: d("He screamed at me in front of my son."), form: known },
  { id: "K09", rule: "witnessNamed", fire: "yes", note: "Present, said another way", inc: d("Dana had just walked up when he started yelling."), form: known },

  { id: "J01", rule: "witnessNamed", fire: "no", note: "Already on this incident's list", inc: d("Dana was with me when he blocked the door.", { witnesses: [{ name: "Jordan Avery", self: true }, { name: "Dana Whitfield", self: false }] }), form: known },
  { id: "J02", rule: "witnessNamed", fire: "no", note: "On the list by first name only", inc: d("Dana saw him do it.", { witnesses: [{ name: "Jordan Avery", self: true }, { name: "Dana", self: false }] }), form: known },
  { id: "J03", rule: "witnessNamed", fire: "no", note: "Called afterward", inc: d("He left and I called Dana afterward."), form: known },
  { id: "J04", rule: "witnessNamed", fire: "no", note: "Was not there", inc: d("Dana was not there that day, so I walked out alone."), form: known },
  { id: "J05", rule: "witnessNamed", fire: "no", note: "Was somewhere else", inc: d("Dana was at work that day, so I walked out alone."), form: known },
  { id: "J06", rule: "witnessNamed", fire: "no", note: "Someone else's relative", inc: d("He was with Dana’s brother when he drove past."), form: known },
  { id: "J07", rule: "witnessNamed", fire: "no", note: "The Respondent's own name", inc: d("Morgan was there when I got home and would not leave."), form: known },
  { id: "J08", rule: "witnessNamed", fire: "no", note: "Before she arrived", inc: d("He left before Dana saw him."), form: known },
  { id: "J09", rule: "witnessNamed", fire: "no", note: "A threat about a child", inc: d("He said he would come back when Riley was home."), form: known },
  { id: "J10", rule: "witnessNamed", fire: "no", note: "Picking up a child", inc: d("I had just dropped Riley at school when he pulled up next to my car."), form: known },
  { id: "J11", rule: "witnessNamed", fire: "no", note: "A name inside another word", inc: d("He was parked on Danauer Street. Rileyville is where he lives."), form: known },

  /* ---------------- Rule 13: every Place box names somewhere else ----------------
     The filing county is Allen, with "the incidents happened in this county" checked, unless
     the case sets another. */
  { id: "L01", rule: "placesElsewhere", fire: "yes", note: "Another Indiana county", inc: p("Kroger parking lot, Marion County") },
  { id: "L02", rule: "placesElsewhere", fire: "yes", note: "County and state", inc: p("My apartment in Lake County, Indiana") },
  { id: "L03", rule: "placesElsewhere", fire: "yes", note: "City and state code", inc: p("Toledo, OH") },
  { id: "L04", rule: "placesElsewhere", fire: "yes", note: "City and state name", inc: p("My mother's house, Dayton, Ohio") },
  { id: "L05", rule: "placesElsewhere", fire: "yes", note: "Lower case", inc: p("walmart in marion county") },
  { id: "L06", rule: "placesElsewhere", fire: "yes", note: "Two incidents, both elsewhere", inc: p("Hamilton County"), form: { incidents: [place("Hamilton County"), place("Chicago, IL 60601")] } },
  { id: "L07", rule: "placesElsewhere", fire: "yes", note: "County with St.", inc: p("St. Joseph County Fairgrounds") },
  { id: "L08", rule: "placesElsewhere", fire: "yes", note: "A state after in", inc: p("His house in Kentucky") },
  { id: "L09", rule: "placesElsewhere", fire: "yes", note: "County shortened to Co.", inc: p("DeKalb Co. fairgrounds") },
  { id: "L10", rule: "placesElsewhere", fire: "yes", note: "A city in another county, county not named", inc: p("My apartment in Indianapolis") },
  { id: "L11", rule: "placesElsewhere", fire: "yes", note: "A city in another state, state not named", inc: p("Outside a bar in Louisville") },
  { id: "L12", rule: "placesElsewhere", fire: "yes", note: "State code with no comma", inc: p("Cincinnati OH") },

  { id: "M01", rule: "placesElsewhere", fire: "no", note: "The filing county", inc: p("Allen County Courthouse") },
  { id: "M02", rule: "placesElsewhere", fire: "no", note: "A city, no county", inc: p("Fort Wayne") },
  { id: "M03", rule: "placesElsewhere", fire: "no", note: "Two incidents, one names no county", inc: p("Marion County"), form: { incidents: [place("Marion County"), place("Outside my work")] } },
  { id: "M04", rule: "placesElsewhere", fire: "no", note: "A city named after a state", inc: p("Michigan City") },
  { id: "M05", rule: "placesElsewhere", fire: "no", note: "A street named after a state", inc: p("Ohio Street, Fort Wayne") },
  { id: "M06", rule: "placesElsewhere", fire: "no", note: "A person named like a state", inc: p("In Virginia’s apartment") },
  { id: "M07", rule: "placesElsewhere", fire: "no", note: "A road named after a state", inc: p("Corner of Michigan Road and 86th Street") },
  { id: "M08", rule: "placesElsewhere", fire: "no", note: "Happened in this county is not checked", inc: p("Marion County"), form: { countyReasons: ["live"] } },
  { id: "M09", rule: "placesElsewhere", fire: "no", note: "A county road", inc: p("County Road 400 North") },
  { id: "M10", rule: "placesElsewhere", fire: "no", note: "On the line with the filing county", inc: p("Near the Allen and Whitley County line") },
  { id: "M11", rule: "placesElsewhere", fire: "no", note: "Indiana by its code", inc: p("Fort Wayne, IN 46802") },
  { id: "M12", rule: "placesElsewhere", fire: "no", note: "Washington as a street and a city", inc: p("Washington Street"), form: { incidents: [place("Washington Street"), place("Washington, IN")] } },
  { id: "M13", rule: "placesElsewhere", fire: "no", note: "Ordinary words", inc: p("In my car, outside the lake house") },
  { id: "M14", rule: "placesElsewhere", fire: "no", note: "County names without the word County", inc: p("Jefferson Pointe mall near Marion Street") },
  { id: "M15", rule: "placesElsewhere", fire: "no", note: "Filing county in lower case", inc: p("allen county jail") },
  { id: "M16", rule: "placesElsewhere", fire: "no", note: "A state named in the description, not the Place box", inc: d("He drove me to Ohio and left me there.", { place: "His truck" }) }
];
