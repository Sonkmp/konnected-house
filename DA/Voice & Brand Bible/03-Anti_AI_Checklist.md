# Anti-AI Checklist (version 2: no exceptions)

Rule zero: if a line sounds AI, it comes out. It does not matter if the same line appears in one of Derrick's older posts. A line being in the archive is not a reason to keep it. It is the reason the habit keeps coming back.

This file has three jobs:
1. Tell the writer and Claude what to cut.
2. Tell them what to write instead.
3. Give the exact test (file 07, the lint script) that decides pass or fail.

A post passes only when the lint script exits clean AND the read-aloud test in Section F passes AND the Approver agrees. There is no waiver.

---

## A. Sentence shapes

| # | Pattern | Looks like | Fix |
| --- | --- | --- | --- |
| A1 | The flip: "isn't X, it's Y", "not because X, but because Y", "It's not X. It's Y." | "This isn't a business, it's a lifestyle." | Say Y. Delete X. |
| A2 | "No X. No Y. Just Z." and "Not this. Not that. This." | "No excuses. No shortcuts. Just work." | Replace with one concrete sentence. |
| A3 | "That's the ..." wrap-up | "That's the trap." "That's what unlocked everything." "That's when you know." | Delete. If the point matters, add the fact instead. |
| A4 | Three lines that start with the same word | "Start acting. Start learning. Start creating." | Keep the one action that matters. Give it a number or a place. |
| A5 | A fragment that starts with "Because" | "Because it doesn't." | Join it to the sentence before, or cut. |
| A6 | Two questions in a row | "Why is it so? Who benefits?" | Keep one. Or none, if the post ends on a question. |
| A7 | A question the writer answers at once | "The first one?" "The real ones?" | State the point. |
| A8 | Lists of three that have a pattern for rhythm | "time, money, and energy" | Use the number the facts give you. Two items or four are fine. |

## B. Setup and pivot lines (fake suspense)

Cut every line that announces a point instead of making it.

- "Here's the truth:" "Here's the thing" "Here's the shift" "Let me tell you the truth"
- "The truth is," "The real issue," "The hard truth," "Final truth"
- "Let's get this straight" "Let me teach" "Let's walk through" "Let's break this down"
- "Read on" "(read that again)" "So ask yourself" "Let me ask you"

Fix: delete the line and start with the point. If the point is not worth starting with, the paragraph goes.

## C. Words

| # | Pattern | Cut or replace |
| --- | --- | --- |
| C1 | Hype words: relentless, game-changer, unlock, transform, journey, leverage, empower, powerful, ultimate, inevitable, compound, breakthrough, wake-up call, level up, secret formula, proven | Say what happened in plain words with a number. |
| C2 | Filler words: just, really, truly, genuinely, actually, simply, quietly, literally, very | Cut the word. |
| C3 | Absolutes: always, never, everyone, nobody, forever, every single, impossible, guaranteed, 100% | Give the real number or the real case. |
| C4 | Telling the reader how to feel: "That question hit me." "It clicked." "I was humbled." "Surreal." | Show what happened. What did you do or say next? |
| C5 | AI vocabulary and connectors: moreover, furthermore, additionally, ultimately, essentially, plays a key role, whether you're..., not only ... but also | Delete or use a plain connector ("and", "so"). |
| C6 | Poster lines: "Your future begins with your mind." "Growth has a price." "Age is just a number." | Delete. Say something only Derrick could say, with a fact. |

## D. Format

| # | Pattern | Rule |
| --- | --- | --- |
| D1 | Em dash or en dash in the body | Replace with a full stop or a comma. The sign-off line is the only exception. |
| D2 | ALL-CAPS words | Not allowed, except names and acronyms (MVCO, GHS, KML, LIVE, VIP, PS). |
| D3 | Emojis | Three at most, each doing a job (a pointer, a bullet). No 👇 after a hook. |
| D4 | Unicode bold or italic letters | Never. |
| D5 | Hook lines | Two lines, each 62 characters or fewer. |
| D6 | Broken characters from a bad copy | Fix at the source. |

## E. Content

| # | Pattern | Fix |
| --- | --- | --- |
| E1 | A number, name, date or story that is not in the Story Bible or the input | Remove it or list it under "Verify". |
| E2 | A generic lesson that fits any founder on LinkedIn | Add a place, a cedi amount, a name, a date, or delete it. |
| E3 | A closing line that restates the post | Delete. End on the question or the call to action. |
| E4 | Praise for the reader or for Derrick ("Brave", "Legendary") | Delete. |
| E5 | A claim with a big round statistic and no source ("90% of people quit by March") | Delete, or cite a real source in the Story Bible. |

---

## F. The human test (after the lint passes)

1. Read the post aloud. If you would not say a line to one person across a table, change it.
2. For every paragraph ask: what is the fact here? If there is none, delete the paragraph.
3. Cover the name at the bottom. Could any LinkedIn coach have posted this? If yes, rewrite it with Derrick's own specifics.
4. Count the lines that make you feel something. Then count the lines that tell you something. The second number must be bigger.

---

## G. Lines removed from Derrick's own archive (on purpose)

These appear in his older posts. They stay out of new posts anyway.

- "Here's the truth:" and "The truth is," pivots
- "(read that again)" and "Read on 👇"
- "Let me teach" and "Final truth"
- "WILL NOT", "NEVER", "BROKE", "STUPID" in capitals
- "Because ..." sentence fragments used as drumbeats
- "relentless", "inevitable", "breakthrough", "secret formula"
- "Start ... Start ... Start ..." and "Stop ... Stop ..." runs
- "That's what unlocked everything for me"
- "Age is just a number" and other poster closers

A run of the lint script on the 11 oldest posts found 11 posts failing, with 18% to 58% of the words flagged. That is the baseline. New posts have to do better.

---

## H. How to run the check

Step 1. Save the draft as a text file. Run: `python3 07-ai-lint.py draft.txt --min 150 --max 250 --signoff`
Step 2. Every line it prints must be deleted or rewritten. Run it again. Repeat until it exits clean.
Step 3. Do the human test in Section F.
Step 4. Paste the draft into the Claude Project and send the check prompt below.
Step 5. Log any new habit in Section I.

No Python? Paste the draft and the check prompt into the Claude Project. It must list each match by rule number (A1, B2 and so on) before it fixes anything.

### Check prompt

```
Check this draft against the Anti-AI checklist (file 03), sections A to E.

1. List every match with the rule number and the exact line.
2. Rewrite or delete each one. Do not keep a line because it sounds like Derrick's old posts.
3. Return the cleaned post only after the list.
4. Count: hook line lengths in characters, total words, em dashes, all-caps words, emojis.
5. If any count breaks the rules, fix it and count again.
```

---

## I. New habits log

When the Approver or the writer spots a pattern that sounds AI and is not on this list, add a row. Then add a rule to the lint script so the pattern is caught next time.

| Date | Pattern | Example | Added to the lint? (yes/no) | Added by |
| --- | --- | --- | --- | --- |
| | | | | |
