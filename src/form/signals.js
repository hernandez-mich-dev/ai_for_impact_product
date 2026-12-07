/* ================================================================
   Signals: small, pure readers of free text for the form demo.

   A signal finds one kind of thing in a description and returns the
   exact words it matched. It does not decide whether to show a
   message: a rule in text-checks.js does that, by combining signals
   with answers the form already has.

   Written fresh for the form demo. Nothing here comes from the old
   draft checker (src/extract.js).

   Every finder is tuned to be rarely wrong when it matches, at the
   cost of missing things. A miss leaves the filer where the court's
   form leaves them today; a wrong match tells them something false.
   ================================================================ */
const MONTH_BEFORE = /(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s*$/i;
const COURT_WORD = /\b(?:County|Superior|Circuit|Family|Juvenile|Supreme|District|Municipal|City|Traffic|Small Claims|Appeals|Federal|The|In|To|At|Of)\s+Court$/;

/* Phone numbers. Ten digits need a separator or brackets somewhere, or to stand alone as ten
   digits; seven digits need the dash. Dates (10-14-2026) and ZIP+4 (46802-1234) do not fit. */
const PHONE = /(?<![\d-])(?:\+?1[\s.-]?)?(?:\(\d{3}\)\s?|\d{3}[\s.-])\d{3}[\s.-]\d{4}(?![\d-])|(?<![\d-])\d{3}-\d{4}(?![\d-])|(?<![\d.$-])\d{10}(?![\d.-])/g;

const TOLL_FREE = /^1?8(?:00|33|44|55|66|77|88)\d{7}$/;

/* Social Security numbers: the dashed shape, or nine digits right after the words. */
const SSN_DASHED = /(?<![\d-])\d{3}-\d{2}-\d{4}(?![\d-])/g;
const SSN_WORDED = /\b(?:ssn|social security(?: number| no\.?)?|social)\b\D{0,15}(\d{9})(?!\d)/gi;

/* Street addresses: a number, one to three capitalised words (or 5th, 22nd), and a street word,
   itself capitalised. "1420 oak street" in lower case is missed on purpose: without capitals,
   "3 days in court" and "5 minutes this way" look the same. */
const STREET_WORDS = "St|Street|Ave|Avenue|Rd|Road|Dr|Drive|Blvd|Boulevard|Ln|Lane|Way|Ct|Court|Pl|Place|Pkwy|Parkway|Hwy|Highway|Cir|Circle|Ter|Terrace|Trl|Trail";
const ADDRESS = new RegExp(`(?<![\\d/:.$-])\\b\\d{1,6}\\s+(?:(?:[NSEW]|North|South|East|West)\\.?\\s+)?(?:(?:[A-Z][A-Za-z’'-]*|\\d+(?:st|nd|rd|th))\\s+){1,3}(?:${STREET_WORDS})\\b\\.?(?:,?\\s+(?:Apt|Apartment|Unit|Lot|#)\\.?\\s*[A-Za-z0-9-]+)?`, "g");

const PO_BOX = /\bP\.?\s?O\.?\s*Box\s+\d+\b/gi;

const all = (text, re) => [...String(text || "").matchAll(re)].map(m => ({ text: m[0].trim(), index: m.index, groups: m }));

/* formats(text) -> { phones, ssns, addresses }, each a list of { text, index }.
   An SSN is reported masked, so a message never repeats the number in full. */
export function formats(text){
  const src = String(text || "");
  const ssns = [
    ...all(src, SSN_DASHED).map(m => ({ text: `***-**-${m.text.slice(-4)}`, index: m.index, raw: m.text })),
    ...all(src, SSN_WORDED).map(m => ({ text: `*****${m.groups[1].slice(-4)}`, index: m.index + m.groups[0].indexOf(m.groups[1]), raw: m.groups[1] }))
  ];
  const taken = (i, len) => ssns.some(s => i < s.index + s.raw.length && s.index < i + len);
  const phones = all(src, PHONE).filter(m => !taken(m.index, m.text.length))
    .filter(m => !TOLL_FREE.test(m.text.replace(/\D/g, "")))   // a hotline or business line is not the filer's own number
    .map(({ text, index }) => ({ text, index }));
  const addresses = [...all(src, ADDRESS), ...all(src, PO_BOX)]
    .map(({ text, index }) => ({ text: text.replace(/[.,]$/, ""), index }))
    .filter(m => !MONTH_BEFORE.test(src.slice(0, m.index)))   // "May 3 Family Court": the number is a day
    .filter(m => !COURT_WORD.test(m.text));                    // "3 Allen Superior Court" is a court, not a street
  return { phones, ssns: ssns.map(({ text, index }) => ({ text, index })), addresses };
}

/* known(text, values) -> the values that appear in the text as whole words, ignoring case and
   punctuation. For looking up what the form already holds: a name, a place, an address. */
const flat = (s) => ` ${String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
export function known(text, values){
  const hay = flat(text);
  return (values || []).filter(v => flat(v).trim().length >= 3 && hay.includes(flat(v)));
}
/* The reverse: is this found text part of a field's value? ("1420 Oak Street" inside the
   Respondent's address field.) */
export const within = (found, fieldValue) => flat(found).trim().length >= 3 && flat(fieldValue).includes(flat(found));
