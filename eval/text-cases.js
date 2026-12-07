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
  { rule: "placesElsewhere", name: "paragraph typed into the Place box", setup: (c) => ({ inc: { place: c.text, details: "He was there." }, form: { county: "Allen", countyReasons: ["happened"] } }),
    expected: [] }
];

const d = (details, extra = {}) => ({ details, ...extra });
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
