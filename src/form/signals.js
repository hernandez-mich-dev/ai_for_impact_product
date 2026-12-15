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

/* ---------------------------------------------------------------
   Sentences, and phrase readers used by the two-signal rules.
   Each reader returns the words it matched, or null / [] when it found nothing. A rule shows a
   message only when a reader's match AND an answer on the form point the same way.
   --------------------------------------------------------------- */
export function sentences(text){
  const src = String(text || ""), out = [];
  let start = 0;
  for (const end of [...[...src.matchAll(SENTENCE_END)].map(m => m.index + 1), src.length]){
    if (src.slice(start, end).trim()) out.push({ text: src.slice(start, end).trim(), index: start });
    start = end;
  }
  return out;
}
const alt = (words) => words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");

/* Second-hand wording: someone else saw it or told the filer about it.
   reported(sentence, { respondentWords, skipTellers }) -> the phrase, or null.
   The teller is a noun ("my neighbor", "the security guard at my building") or a first name.
   Left out on purpose: "he told me ..." and the Respondent's own name as the teller (that is the
   Respondent speaking), a reported clause that is a threat ("told me he would ..."), and any
   sentence where the filer also says what they saw themselves. */
const FAMILY_TELLERS = ["mom", "mother", "dad", "father", "sister", "brother", "daughter", "son", "cousin", "aunt", "uncle", "grandmother", "grandma", "grandfather", "grandpa", "niece", "nephew", "kids", "kid", "children", "child"];
const OTHER_TELLERS = ["coworker", "co-worker", "neighbor", "neighbour", "friend", "boss", "manager", "supervisor", "landlord", "landlady", "roommate", "teacher", "nurse", "security guard", "guard", "babysitter", "receptionist", "bartender", "pastor", "principal", "counselor", "caseworker"];
const NOT_A_NAME = /^(?:He|She|They|It|I|We|You|On|In|At|Then|And|But|When|After|Before|Later|Someone|Somebody|People|Everyone|Nobody|No|One|The|A|An|My|His|Her|Their|Our|This|That|There|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/;
const THREAT_NEXT = /^\s*(?:would|will|was going to|is going to|was gonna|is gonna|wants?|wanted|could|can|should|might|may|is coming|was coming|loves?|hates?|needs?|knows?|knew|['’](?:d|ll))\b/i;
const SAW_MYSELF = /\bI\s+(?:also\s+|then\s+|personally\s+)?(?:saw|watched|heard\s+(?:him|her|them)|was\s+(?:there|home|inside|present)|looked|answered|opened)\b/i;
const HEARSAY = /\b(?:I was told|I(?:['’]ve| have)? heard (?:that|from)|I (?:later |only |just )?(?:found out|learned)(?: later)? (?:that|from|about|through)|according to (?:my|a|an|the|his|her|[A-Z][a-z]+))\b/i;
const ABSENT = /\bI (?:was not|wasn['’]?t) (?:there|home|present|around|in the house)\b|\bwhile I was (?:away|at work|out of town|out of state|gone|out)\b/i;
export function reported(sentence, { respondentWords = [], skipTellers = [] } = {}){
  const src = String(sentence || "");
  if (SAW_MYSELF.test(src)) return null;
  const who = `(?:he|she|they|${alt(["respondent", ...respondentWords])})`, whom = `(?:him|her|them|${alt(["respondent", ...respondentWords])})`;
  const nouns = [...OTHER_TELLERS, ...FAMILY_TELLERS].filter(n => !skipTellers.includes(n));
  const teller = `(?:(?:[Mm]y|[Aa]n?|[Tt]he|[Oo]ne of my|[Oo]ur|[Hh]is|[Hh]er)\\s+(?:[a-z’'-]+\\s+){0,2}?(?:${alt(nouns)})(?:,?\\s+[A-Z][a-z]+){0,2},?(?:\\s+(?:at|in|from|of|who|next|on|across)\\s+[^,.;]{1,40}?)?|[Ss]omeone|[Ss]omebody|[Pp]eople|([A-Z][a-z]+))`;
  const told = `(?:told me|tells me|said|says|called (?:me )?to (?:say|tell me)|texted (?:me )?(?:to say|that)|let me know|informed me|messaged me|warned me)`;
  const sawRe = new RegExp(`${teller}\\s+(?:also\\s+|later\\s+|then\\s+)?(?:saw|seen|noticed|spotted|watched|caught)\\s+${whom}\\b`);
  const toldRe = new RegExp(`(${teller}\\s+(?:also\\s+|later\\s+|then\\s+|just\\s+)?${told})(?:\\s+that)?\\s+${who}\\b`, "i".replace("i", ""));
  const notRespondent = (name) => !name || (!NOT_A_NAME.test(name) && !respondentWords.some(w => w.toLowerCase() === name.toLowerCase()));
  // The Respondent must not be mentioned before the teller: "When I got home he was on my porch,
  // and my neighbor said ..." is the filer's own account with a remark added.
  const first = (m) => !new RegExp(`\\b(?:${who.slice(3, -1)}|him|her|them)\\b`, "i").test(src.slice(0, m.index));
  let m = src.match(sawRe);
  if (m && notRespondent(m[1]) && first(m)) return m[0].trim();
  m = src.match(toldRe);
  if (m && notRespondent(m[2]) && first(m) && !THREAT_NEXT.test(src.slice(m.index + m[0].length))) return m[1].trim();
  m = src.match(HEARSAY) || src.match(ABSENT);
  return m ? m[0].trim() : null;
}
export const FAMILY_TELLER_WORDS = FAMILY_TELLERS;

/* A family or household relationship with the Respondent, said in the description.
   relation(text, respondentWords) -> { text, kind: "partner" | "kin" } or null.
   Counted only when the words are tied to the Respondent: next to the Respondent's name, in
   "he is my ...", "he and I were married", or a "we" phrase ("we dated", "we broke up").
   "my husband" or "my ex-husband" with no name is not counted: in a petition about someone else
   that is a third person. Neither is "he said we dated", which is the Respondent's claim. */
const PARTNER = "ex[- ]?husband|ex[- ]?wife|ex[- ]?boyfriend|ex[- ]?girlfriend|ex[- ]?spouse|ex[- ]?fianc[ée]e?|husband|wife|spouse|boyfriend|girlfriend|fianc[ée]e?|ex";
const KIN = "brother|sister|father|mother|dad|mom|son|daughter|uncle|aunt|cousin|grandfather|grandmother|grandson|granddaughter|nephew|niece";
const WE = /\b[Ww]e (?:dated|used to date|were dating|are dating|started dating|broke up|were married|are married|got married|have been married|got divorced|are divorced|divorced|have (?:a|one|two|three|four|\d+) (?:child|children|kids?|sons?|daughters?|bab(?:y|ies))(?: together| in common)|have (?:children|kids) together)\b/;
export function relation(text, respondentWords = []){
  const src = String(text || "");
  const name = respondentWords.length ? `(?:${alt(respondentWords)})` : null;
  const kind = (word) => (new RegExp(`^(?:${KIN})$`, "i").test(word) ? "kin" : "partner");
  const tries = [
    name && new RegExp(`\\b[Mm]y (${PARTNER}|${KIN}),? ${name}\\b`),
    name && new RegExp(`\\b${name}(?: ${name})?,? (?:(?:who )?(?:is|was) )?my (${PARTNER}|${KIN})\\b(?!['’]s)`),
    new RegExp(`\\b(?:[Hh]e|[Ss]he|[Tt]he [Rr]espondent)(?: is| was|['’]s) my (${PARTNER}|${KIN})\\b(?!['’]s)`),
    new RegExp(`\\b(?:[Hh]e|[Ss]he${name ? `|${name}(?: ${name})?` : ""}) and I (?:dated|used to date|were dating|are dating|were married|are married|have been married|got married|got divorced|are divorced|broke up|have (?:a|one|two|three|\\d+) (?:child|children|kids?|sons?|daughters?))\\b`)
  ].filter(Boolean);
  for (const re of tries){ const m = src.match(re); if (m) return { text: m[0].trim(), kind: kind(m[1] || "") }; }
  const we = src.match(WE);
  if (!we) return null;
  const claimed = /\b(?:said|says|claims?|claimed|thinks?|believes?|told \w+|tells \w+|telling \w+|pretends?|pretended|as if|like)\s+(?:that\s+)?$/i.test(src.slice(0, we.index));
  const brokeUpSomething = /^broke up$/i.test(we[0].slice(3)) && /^\s+(?:the|a|an|that|their|his|her)\b/i.test(src.slice(we.index + we[0].length));
  return claimed || brokeUpSomething ? null : { text: we[0], kind: "partner" };
}

/* An act said in plain words. act(sentence, respondentWords) -> { text, box } or null.
   box "harm": the Respondent struck, choked, bit or stabbed the filer. box "animal": the Respondent
   killed, beat or tortured a pet. Nothing is returned when the words between the Respondent and
   the verb say it did not happen or has not happened yet (never, tried to, would, if ...). */
const BODY = "face|head|eye|nose|mouth|lip|jaw|neck|throat|arm|wrist|hand|leg|stomach|chest|back|ribs?|shoulder|cheek|ear";
const HARM = new RegExp(`\\b(?:hit|punched|slapped|kicked|choked|strangled|stabbed|beat|bit|burned|head-?butted|elbowed|kneed|backhanded|smacked|struck)\\s+(?:me|my (?:left |right )?(?:${BODY}))\\b(?! up\\b| to\\b)|\\bbroke my (?:nose|arm|wrist|ribs?|jaw|finger|tooth|hand|leg|collarbone)\\b`, "i");
const ANIMAL = /\b(?:killed|beat|tortured|mutilated|shot|strangled|choked|poisoned|drowned|stabbed|kicked|stomped on|hung|hanged)\s+(?:my|our|the|his|her)\s+(?:[a-z]+\s+)?(?:dog|cat|puppy|kitten|pet|horse|bird|rabbit)\b/i;
const NOT_DONE = /\b(?:never|not|tried|trying|attempted|threatened|threatens|would|will|gonna|going to|almost|nearly|wanted|wants|about to|if|unless|might|could|can|should)\b|n['’]t\b|['’](?:d|ll)\b/i;
export function act(sentence, respondentWords = []){
  const src = String(sentence || "");
  const subject = new RegExp(`\\b(?:he|she|they|${alt(["respondent", ...respondentWords])})\\b`, "gi");
  for (const [re, box] of [[ANIMAL, "animal"], [HARM, "harm"]]){
    const m = src.match(re);
    if (!m) continue;
    const before = src.slice(0, m.index), last = [...before.matchAll(subject)].pop();
    const between = last ? before.slice(last.index) : "";
    if (!last || NOT_DONE.test(between) || /\bI\b/.test(between) || /\b(?:never|if|unless)\b/i.test(before)) continue;   // "he startled me and I hit my head"
    return { text: m[0].trim(), box };
  }
  return null;
}

/* Words that say more than one event is in the description. repeats(sentence) -> phrase or null.
   A count on its own ("14 texts", "hit me several times") is not one: that can be one event. */
const LATER = /\bthe (?:next|following) (?:day|morning|night|evening|week|weekend|month)\b|\b(?:a|one|two|three|four|five|six|a few|several|a couple of|couple) (?:days?|weeks?|months?|nights?) later\b|\banother time\b|\bthe (?:day|night|week|month) before(?: that)?\b/i;
const OFTEN = /\bon (?:several|many|multiple|numerous|other|two|three|four|different|separate) (?:other |different |separate )?occasions\b|\bevery (?:single )?(?:day|night|morning|evening|week|weekend)\b|\bdaily\b|\b(?:\d+|several|many|multiple|a few|at least \d+)(?:-\d+)? times (?:a|per|each|every|this|last|in the (?:past|last)|over the (?:past|last)) (?:day|week|month|year)\b|\bagain and again\b|\bover and over\b/i;
const ONGOING = /\bfor (?:(?:the|about|over|almost|more than) )?(?:(?:past|last) )?(?:(?:a )?few |several |many |\d+ |two |three |four |five |six )?(?:days|weeks|months|years)\b/i;
const KEEPS = /\b(?:has|have|had) been\b|\bkeeps?\b|\bkept\b/i;
const NOT_YET = /\b(?:would|will|gonna|going to|if|unless|threatened|until)\b|['’]ll\b/i;
export function repeats(sentence, respondentWords = []){
  const src = String(sentence || "");
  const anyone = new RegExp(`\\b(?:I|we|We|he|He|she|She|they|They|${alt(["Respondent", "respondent", ...respondentWords])})\\b`, "g");
  const isRespondent = (word) => !/^(?:I|we)$/i.test(word);
  const subjectBefore = (i) => [...src.slice(0, i).matchAll(anyone)].pop()?.[0];
  const subjectAfter = (i) => src.slice(i).match(anyone)?.[0];
  // "the next day", "two weeks later", "another time": the Respondent must be the one the clause is about
  let m = src.match(LATER);
  if (m){
    const who = subjectAfter(m.index + m[0].length) || subjectBefore(m.index);
    const after = src.slice(m.index);
    if (who && isRespondent(who) && !BACKGROUND.test(after) && !NOT_YET.test(src.slice(0, m.index))) return m[0].trim();
  }
  // "every day", "over and over", "for months": said of something the Respondent does
  m = src.match(OFTEN) || (KEEPS.test(src) ? src.match(ONGOING) : null);
  if (m){
    // The one doing it comes before the phrase ("he texts me every day"), or right after it when
    // the phrase opens the sentence ("Every day he ..."). "My daughter cries every night" has neither.
    const who = subjectBefore(m.index) || (m.index <= 3 ? subjectAfter(m.index + m[0].length) : null);
    if (who && isRespondent(who) && !NOT_YET.test(src.slice(0, m.index))) return m[0].trim();
  }
  return null;
}

/* A household member named as the one an act or threat was aimed at.
   aimedAt(sentence, firstName) -> the phrase ("threatened to take Riley") or null.
   The name must come right after the verb, so "Riley saw him hit me" and "he hit me and Riley
   called 911" are not counted. */
export function aimedAt(sentence, firstName){
  const re = new RegExp(`\\b(?:hit|punched|slapped|kicked|choked|grabbed|pushed|shoved|hurt|threatened|shook|dragged|spanked|whipped|burned|beat|screamed at|yelled at|swung at|kill|harm)\\s+(?:(?:to|my|our|son|daughter|baby|little|hurt|kill|take|hit|harm)\\s+){0,3}${alt([firstName])}\\b(?!['’]s)`);
  const m = String(sentence || "").match(re);
  return m ? m[0].trim() : null;
}

/* ---------------------------------------------------------------
   Text these readers cannot read. unreadable(text) -> { why, text } or null.
     "attachment"  the box only points to an uploaded file ("See Attachment")
     "pointer"     the box only points to another box ("same as above", "see incident 1")
     "language"    it does not look like English
   "Not English" needs evidence of another language, not just few common English words: a
   terse English note ("Punched me twice, broke two ribs Friday") is still English.
   --------------------------------------------------------------- */
const ENGLISH = new Set("the an and or but she they him her them his their i my we our you it is was were are be been have had to of in on at for with from by that this when then not so if as out up into would will said told came went got did do after before while because about again who what where there here all over down off back until could can just also than very".split(" "));
const SPANISH = new Set("el la los las de del que y en un una mi mis su sus por con para se lo le es está estaba fue era pero como cuando porque muy más yo él ella nos al ya".split(" "));
const ATTACHMENT_ONLY = /^(?:please )?see (?:the )?attach(?:ment|ments|ed)(?: [a-z0-9]+){0,3}$/;
const POINTER_ONLY = /^(?:same|ditto|n ?a|see above|same as (?:above|before|incident \d+|the (?:first|last|previous|other) (?:one|incident))|as (?:stated|described|written) above|see incident \d+|see (?:the )?(?:first|previous|other) incident)$/;
export function unreadable(text){
  const src = String(text || "").trim();
  if (!src) return null;
  const plain = src.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (ATTACHMENT_ONLY.test(plain)) return { why: "attachment", text: src.replace(/[.\s]+$/, "") };
  if (POINTER_ONLY.test(plain)) return { why: "pointer", text: src.replace(/[.\s]+$/, "") };
  const letters = [...src].filter(c => /\p{L}/u.test(c));
  const opening = src.split(/\s+/).slice(0, 5).join(" ") + (src.split(/\s+/).length > 5 ? " …" : "");
  if (letters.length >= 4 && letters.filter(c => !/\p{Script=Latin}/u.test(c)).length / letters.length > 0.3) return { why: "language", text: opening };
  const words = src.toLowerCase().match(/\p{L}+/gu) || [];
  if (words.length < 6) return null;
  const english = words.filter(w => ENGLISH.has(w)).length / words.length;
  const foreign = /[áéíóúñüàèìòùâêîôûçãõäöß¿¡]/i.test(src) || words.filter(w => SPANISH.has(w)).length >= 2;
  return english < 0.25 && foreign ? { why: "language", text: opening } : null;
}

/* A person the description says was there. present(sentence, firstName) -> the phrase or null.
   Only for names the form already holds. The name must be the one who was there or saw it
   ("Dana was with me", "Dana saw him"), or be joined to the filer ("Dana and I", "with Dana"). */
export function present(sentence, firstName){
  const src = String(sentence || ""), n = alt([firstName]);
  const tries = [
    new RegExp(`\\b${n}(?: [A-Z][a-z]+)? (?:was|were) (?:also )?(?:there|present|with me|home|inside|outside|next to me|beside me|in the (?:room|car|house|kitchen|yard|back ?seat|front seat)|standing|sitting|holding|watching|asleep|sleeping)\\b`),
    new RegExp(`\\b${n}(?: [A-Z][a-z]+)? (?:also )?(?:saw|heard|watched|witnessed|called 911|called the police|ran|came out|opened the door|answered the door|stood|screamed|cried|pulled (?:him|her|them)|yelled at (?:him|her|them)|told (?:him|her|them))\\b`),
    new RegExp(`\\b${n} and I\\b|\\b[Mm]e and ${n}\\b(?!['’]s)`),
    new RegExp(`\\b(?:with|in front of|next to|beside)\\s+(?:my\\s+(?:[a-z]+\\s+){1,2})?${n}\\b(?!['’]s)`)
  ];
  const notYet = /\b(?:would|will|if|unless|going to|gonna)\b|['’]ll\b/i;   // "he would come back when Riley was home"
  for (const re of tries){ const m = src.match(re); if (m && !notYet.test(src.slice(0, m.index)) && !/\b(?:not|never|wasn['’]?t|weren['’]?t|without|before|after|until)\s+$/i.test(src.slice(0, m.index)) && !/^\s+(?:was not|wasn['’]?t|were not)/.test(src.slice(m.index + firstName.length))) return m[0].trim(); }
  return null;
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
