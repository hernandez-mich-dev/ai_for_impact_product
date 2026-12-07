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

/* ---------------------------------------------------------------
   Dates written inside a description.

   dates(text) -> [{ text, index, month (0-11), day, year or null, context, sentence }]
   Only dates with a day are read: "October 4", "Oct. 4, 2026", "the 4th of October",
   "4 October 2026", "10/4/2026", "10-4-26", "2026-10-04". A numeric date needs its year, so
   "24/7", "50/50" and "5-6 times" are not dates. A month and year alone ("in October 2026")
   is not read either.

   context says how the sentence uses the date, when the words before it show that:
     "range"       since / before / after / until / from ... to / between ... and
     "background"  an earlier word in the same sentence is about something other than what the
                   Respondent did that day: served, arrested, police, court, broke up, moved...
     null          neither. Most often this is the date the description gives for the incident.
   --------------------------------------------------------------- */
const MONTH_NAMES = "january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec";
const monthOf = (word) => ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(word.toLowerCase().slice(0, 3));
const D_MONTH_FIRST = new RegExp(`\\b(${MONTH_NAMES})\\b\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?![\\d:/-])(?:,?\\s+(\\d{4})(?!\\d))?`, "gi");
const D_DAY_FIRST = new RegExp(`(?<![\\d/:.-])\\b(\\d{1,2})(st|nd|rd|th)?\\s+(of\\s+)?(${MONTH_NAMES})\\b\\.?(?:,?\\s+(\\d{4})(?!\\d))?`, "gi");
const D_NUMERIC = /(?<![\d/.-])(\d{1,2})([/.-])(\d{1,2})\2(\d{4}|\d{2})(?![\d/-])/g;
const D_ISO = /(?<![\d/.-])(\d{4})-(\d{2})-(\d{2})(?![\d/-])/g;
/* "may" and "march" are also ordinary words. In lower case they count as months only after a
   word that introduces a date ("on may 3"), or with "of" or an ordinal ("3rd of may"). */
const PLAIN_WORD = /^(?:may|march|mar)$/;
const SHORT_MONTH = /^(?:jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)$/i;
const DATE_LEAD = /\b(?:on|of|around|about|since|until|till|before|after|from|by|between|and|to|through)\s+$/i;
const RANGE_BEFORE = /\b(?:since|until|till|before|after|from|by|between|starting|as of|through|thru)\s+(?:(?:on|about|around|the|early|late|mid)\s+){0,2}$/i;
const RANGE_JOIN = /^\s*(?:to|and|through|thru|until|till|-|–|—)\s*(?:the\s+)?$/i;
const BACKGROUND = /\b(?:served|arrest(?:ed)?|jail|prison|released|charged|sentenced|convicted|probation|parole|police|sheriff|officer|court|judge|hearing|filed|report(?:ed)?|protective order|restraining order|no[- ]contact order|divorced?|married|wedding|anniversary|broke up|broken up|split up|separated|moved (?:in|out|away)|born|birthday|started dating|began dating|first met|met (?:him|her|them)|hospital|doctor|appointment)\b/i;
const SENTENCE_END = /(?<!\b(?:jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec|mr|mrs|ms|dr|st|ave|apt))[.!?](?=\s)|\n/gi;
const validDay = (year, month, day) => { const d = new Date(year ?? 2024, month, day); return month >= 0 && d.getMonth() === month && d.getDate() === day; };
const year4 = (y) => (y == null ? null : y.length === 2 ? 2000 + +y : +y);

export function dates(text){
  const src = String(text || "");
  const found = [];
  const push = (m, month, day, year) => { if (validDay(year, month, day)) found.push({ text: m[0].trim().replace(/[.,]$/, ""), index: m.index, end: m.index + m[0].length, month, day, year }); };
  for (const m of src.matchAll(D_MONTH_FIRST)){
    if (PLAIN_WORD.test(m[1]) && !DATE_LEAD.test(src.slice(0, m.index))) continue;
    push(m, monthOf(m[1]), +m[2], year4(m[3]));
  }
  for (const m of src.matchAll(D_DAY_FIRST)){
    if (PLAIN_WORD.test(m[4]) && !m[2] && !m[3]) continue;
    if (SHORT_MONTH.test(m[4]) && !m[2] && !m[3] && !m[5]) continue;   // "2 jan shifts": a short form needs an ordinal, "of" or a year
    push(m, monthOf(m[4]), +m[1], year4(m[5]));
  }
  for (const m of src.matchAll(D_NUMERIC)){
    const a = +m[1], b = +m[3];
    if (a > 12 && b <= 12) push(m, b - 1, a, year4(m[4]));   // 14/10/2026: day first
    else push(m, a - 1, b, year4(m[4]));
  }
  for (const m of src.matchAll(D_ISO)) push(m, +m[2] - 1, +m[3], +m[1]);
  found.sort((x, y) => x.index - y.index);
  const kept = found.filter((f, i) => !found.some((g, k) => k !== i && g.index <= f.index && f.end <= g.end && (g.end - g.index > f.end - f.index || k < i)));
  const ends = [...src.matchAll(SENTENCE_END)].map(m => m.index + 1);
  kept.forEach((f, i) => {
    const start = ends.filter(e => e <= f.index).pop() || 0;
    const before = src.slice(start, f.index), prev = kept[i - 1];
    f.sentence = src.slice(start, ends.find(e => e > f.index) ?? src.length).trim();
    f.context = RANGE_BEFORE.test(before) ? "range"
      : prev && prev.context === "range" && RANGE_JOIN.test(src.slice(prev.end, f.index)) ? "range"
      : BACKGROUND.test(before) ? "background" : null;
  });
  return kept.map(({ text, index, month, day, year, context, sentence }) => ({ text, index, month, day, year, context, sentence }));
}

/* ---------------------------------------------------------------
   A place that names somewhere other than the filing county.

   elsewhere(placeText, county, lists) -> the words that name another Indiana county or another
   state, or null. Null also when the text names the filing county, or names no county or state
   at all: a street, a shop or a city says nothing here, because this reader has no table of
   which city is in which county.
   --------------------------------------------------------------- */
const STREETISH = "Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Pike|Court|Ct|Place|Pl|Parkway|Pkwy|Highway|Hwy|City|County|Township|Twp|Park|Apartments|Mall";
const countyPattern = (name) => name.replace(/\./g, "\\.?").replace(/^St\\\.\? /, "(?:St\\.?|Saint) ").replace(/^(La|De)(?=[A-Z])/, "$1 ?");
export function elsewhere(placeText, county, { counties, stateNames, stateCodes }){
  const src = String(placeText || "");
  if (!src.trim() || !county) return null;
  const named = [...src.matchAll(new RegExp(`\\b(${counties.map(countyPattern).join("|")})\\s+(?:County|Co\\.)(?![A-Za-z])`, "gi"))];
  const same = (m) => flat(m[1]).replace(/\s/g, "").replace(/^saint/, "st") === flat(county).replace(/\s/g, "");
  if (named.some(same)) return null;
  if (new RegExp(`\\b${countyPattern(county)}\\b`, "i").test(src)) return null;      // the filing county's name on its own
  if (named.length) return named[0][0].trim();
  if (/\bIndiana\b|,\s*IN\b|\bInd\./.test(src)) return null;
  const state = src.match(new RegExp(`(?:((?:[A-Z][A-Za-z.]*\\s?){1,2}),\\s*|\\b[Ii]n\\s+)((?:${stateNames.join("|")}))\\b(?!['’]s|\\s+(?:${STREETISH})\\b)`));
  if (state) return state[1] ? `${state[1].trim()}, ${state[2]}` : state[2];
  const code = src.match(new RegExp(`[A-Za-z.]+,\\s*(?:${stateCodes.join("|")})\\b(?=\\s*(?:\\d{5}|$|[.,;)]))`));
  return code ? code[0] : null;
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
