# Testing plan: Check my draft

Team 10, AI for Impact, Fall 2026. First version by Michael Hernandez; revised November 13, 2026 to match the current prototype.

Live prototype: https://petition-checker.vercel.app

## 1. Target user group

People in Indiana preparing a protection order petition on their own, without a lawyer, under domestic or family violence, stalking, harassment or a sex offense. Many write the petition late at night, on a phone, under stress, and don't know which facts a judge needs before granting an emergency (ex parte) order.

**Who tests in this round.** Stand-ins, not survivors: classmates, friends, and if possible court self-help staff or a victim advocate reviewing as an expert. Every tester works from the fictional scenario sheet below. Nobody types anything about their own life. Testing with people who have filed a petition would need an advocate organization's involvement and is out of scope for this round.

## 2. The one feature: Check my draft

The tester pastes or writes the "what happened" part of a petition and chooses **Check my draft**. The checker flags facts the court looks for that may be missing, incident by incident, using the reasons Indiana courts publish for denying emergency orders: no date, no place, no description of what was done, someone else's account, one incident where stalking needs two.

What we want to learn: can a tester understand each flag and fix the draft in their own words, without the tool telling them what to say?

The parts of the site that support this loop are in scope: the landing page's "What you'll need", steps 1 to 4, "Show in my draft", and "Since your last check". Step 5 (photos), saving, and the court triage page are out of scope for this test.

## 3. What to have before testing

**For a test session**
- A phone or computer with a web browser. Nothing to install, no account.
- The scenario sheet (section 6), printed or open on a second screen.
- About 15 minutes.

**For real use** (what the landing page's "What you'll need" section lists)
- The date of each incident, as exact as possible
- Where each one happened, or how: in person, by text, by phone, or online
- What the person said or did
- Who else saw or heard it. For anything the petitioner didn't see, the court needs a sworn statement from the person who did.
- The respondent's date of birth or Social Security number, if known
- The draft or notes to paste in

The petition itself also asks for the respondent's name and address. The checker doesn't need them and never asks.

## 4. Step-by-step guide

### Facilitator, before the session
1. Open the live link on the device the tester will use, in a private or incognito window.
2. Have the scenario sheet and a recording sheet (section 7) ready, plus a timer.
3. Read this to the tester: "We're testing the tool, not you. Please think out loud as you go. I can't answer questions during the task, but you can stop at any time. Use only the facts on the sheet; don't type anything about your own life."

### Tester steps
1. Open https://petition-checker.vercel.app. If you ever need to leave quickly, choose the red **Exit** button at the top right or press Esc twice. Pressing Back afterwards brings you to an empty copy of the page.
2. Read the landing page, including **What you’ll need**, then choose **Start checking my draft**.
3. **Step 1, "What are you filing under?"** Choose the basis given on the scenario sheet. For Dana: Domestic or family violence, and Stalking.
4. Domestic violence opens **"How do you know the respondent?"** Choose the relationship from the sheet. For Dana: Dating now, or dated in the past. Then choose **Next**.
5. **Step 2.** Answer the date of birth and Social Security number questions from the sheet. For Dana: No and No. Then choose **Next**.
6. **Step 3.** Choose **Vague draft** above the text box. It puts Dana's first draft into the box and changes nothing else.
7. Choose **Check my draft**. The results open in step 4.
8. For one incident with a flag, choose **Show in my draft**. It takes you back to step 3 with that incident selected. Rewrite it in your own words, using only facts from the scenario sheet.
9. Choose **Check my draft** again. Read **Since your last check** at the top of the results.
10. Keep fixing and checking until you're satisfied or 10 minutes have passed. The step tabs at the top let you jump between steps.
11. Answer the debrief questions.

If there's time, a second task: clear the box and write Dana's petition from scratch using the facts, then check it.

### Debrief questions
Ask these in order, without hinting at an answer.
1. In your own words, what did the first flag mean?
2. What did you change after the first check, and why?
3. Was there a flag you thought was wrong? Which one?
4. Did any message tell you what to write? Which one?
5. What did "Since your last check" tell you?
6. What would you change about the page first?

## 5. What we measure

These come from the success measures in our proposal.

| Measure | How we record it | Target |
| ------- | ---------------- | ------ |
| Understanding | Tester explains each flag they saw in their own words, without help | Every flag explained |
| Fixing | Flags no longer flagged by the end, read from "Since your last check" | Recorded per tester |
| Speed | Minutes from first check to second check | Recorded per tester |
| Advice boundary | Answer to debrief question 4 | No message felt like being told what to write |
| Disputed flags | Answer to debrief question 3, with the exact flag text | Each one goes on the false-flag list |
| Stuck points | Facilitator notes where the tester paused, scrolled back and forth, or asked a question | Recorded per tester |

**What we already know before testing.** The "How the checker works" pop-up and `npm run eval` score the checker on 30 fictional petitions with 38 planted problems, plus 8 complete petitions. It catches 36 of 38 (95%); 7 of its 43 flags are not real problems (16%); 5 of 8 complete petitions come back with no flags. The same set was used to fix two pattern gaps, so a fresh set written by a teammate who hasn't seen the rules would give a fairer number.

## 6. Scenario sheet (fictional)

You are Dana Morales, 31, a nursing assistant in Kokomo, Indiana. Everything below is invented.

- You dated Jordan Pike for two years. You broke up on July 20, 2026.
- On October 3, 2026, between 10 pm and midnight, Jordan sent you 14 text messages. One said he would make you pay for leaving him. You have screenshots.
- On October 9, 2026, at about 2 pm, he came to your work, Riverside Care Center at 410 Mill Street in Kokomo. You saw him in the front lobby. He refused to leave until security walked him out.
- On October 16, 2026, at about 6 am, he was waiting in his truck in the parking lot at your work when you arrived. He followed you to the door.
- On October 18, 2026, your coworker Maria told you Jordan had asked her for your new address. You didn't see this yourself.
- On October 20, 2026, at about 7 am, in the same parking lot, he grabbed your left arm and shoved you against your car. Your arm was bruised for a week. He said he would be back.
- You don't know his date of birth or Social Security number.
- You are filing under domestic or family violence and stalking. You and Jordan dated.

## 7. Recording sheet (one per tester)

| Field | Notes |
| ----- | ----- |
| Tester (first name or code) | |
| Device and browser | |
| Flags at first check (gaps / questions) | |
| Flags at last check | |
| Minutes from first to second check | |
| Flags explained correctly / flags seen | |
| Used "Show in my draft"? | |
| Read "Since your last check"? What did they say it meant? | |
| Disputed flags (exact text) | |
| Any message that felt like advice (exact text) | |
| Where they got stuck | |
| First thing they'd change | |

## Safety note for facilitators

If a tester starts describing something real that happened to them, stop the task, thank them, and don't write it down. Share the National Domestic Violence Hotline: 1-800-799-7233, or text START to 88788. In an emergency, call 911.
