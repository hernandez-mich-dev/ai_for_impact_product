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
export const CORPUS_EXPECTED = {
  // paragraph ids are "<petition id>.<index of the paragraph>"
  privateDetails: ["C01.0", "C02.2"]   // "22 Oak Street"; "410 Mill Street"
};

const d = (details, extra = {}) => ({ details, ...extra });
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
  { id: "N15", rule: "privateDetails", fire: "no", note: "Ages and weeks", inc: d("I am 5-6 weeks pregnant and he is 34. Our son is 9.") }
];
