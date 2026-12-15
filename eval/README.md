# Evaluation set

Fictional petitions with known gaps, used to measure how often the petitioner checker flags what it
should and how often it flags something that is not missing.

```bash
node eval/run.mjs            # print the results
node eval/run.mjs --write    # also write eval/results.md
```

No install is needed beyond Node. The runner calls the same `evaluate()` the page calls and reads the
messages a user would see. It does not change the product.

## What is in it

`petitions.js` holds 53 petitions and 61 incidents:

| Group | Count | Purpose |
| --- | --- | --- |
| control | 14 | Complete accounts. No gap should be raised. |
| seeded | 34 | One or more known gaps: when, where, what was done, someone else's account, repeated events. |
| form | 5 | Rules from steps 1 and 2: filing basis, relationship, stalking count, respondent details. |

Each paragraph is labelled by what the text says (a date or not, a place or not, specific acts or
only general words, firsthand or not). The labels do not mention the checker. `run.mjs` turns them
into the message the checker should show, using the checker's own policy: a missing or vague time,
a missing place, general words only, and a secondhand account are gaps; an approximate time, general
words next to a specific act, and "twice" are questions.

## How it is scored

- **Seeded gaps flagged.** Of the gaps the labels say are there, how many the checker shows as a
  "Possible gap". The team's target is 90%.
- **False gaps.** Gaps shown where the label says nothing is missing, counted per check and per
  control petition.
- **Incident count.** Whether the checker finds the number of incidents the draft holds. This feeds
  the two-incident stalking rule.
- **Incidents not read.** Real incidents the checker treats as background. When that leaves nothing
  flagged, the summary reads "Nothing from the court's published denial reasons stood out", which
  is the result a filer is most likely to misread as approval.

## Two sets, and why

| File | Use | Result file |
| --- | --- | --- |
| `petitions.js` | Development set. Fix the checker against these. | `results.md` |
| `holdout.js` | Held-out set. Written after the fixes and scored once. Never fix against these. | `results-holdout.md` |

```bash
node eval/run.mjs --set holdout --write
```

The pattern fixes on the `checker-fixes` branch were written against `petitions.js`, so its score
after the fixes (38 of 38 gaps) only shows the fixes do what they were written to do. The held-out
score is the honest estimate for wordings nobody has listed: 13 of 21 gaps flagged, and 8 of 27
incidents not read as incidents. Report the held-out number, not the development one.

One thing did hold on both sets: when an incident goes unread, the summary now says so. It no longer
says "nothing stood out" about a draft, or a part of a draft, the checker could not read.

## Limits

- **Written by one author who had read the code.** The petitions and labels were drafted with Claude
  after reading `src/extract.js`, so some cases target known weak spots and the set is not a blind
  sample. A teammate who has not read the extractor should add cases and check the labels. Two people
  labelling independently would be better.
- **Fictional, not real petitions.** Real drafts are longer and messier. Results here say whether
  the rules work on plain cases, not how the tool performs on real filings.
- **The labels follow the checker's reading of the court instructions** (OJA-PO-0102), as listed in
  the main README. They have not been reviewed by court staff or a lawyer.
- **It measures detection only.** It does not show whether a filer understands a flag, or whether a
  more complete petition is granted more often.
