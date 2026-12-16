---
name: carousel-sop
description: Standard procedure for writing and checking carousels (Haiku 5.5 writes, all checks run together, plain-content output, simple copy, question CTAs)
metadata:
  type: feedback
---

# Carousel SOP (set by Joseph, 16 Dec 2026)

**Model:** Haiku 5.5 writes the copy, not Opus. Every agent spawned for carousel writing, QA, readers or fact-check gets `model: "haiku"` set explicitly.

**Workflow (one pass, no check-ins):**
1. Write both carousels from the transcript.
2. Run together: carousel-qa on each, the kid, teen and adult readers on each, and a fact-check against the transcript.
3. Write one readable review (plain English, not raw markdown) and show it in the side panel.
4. Wait for Joseph's corrections, then apply them without asking again.
5. When Joseph asks for the content, give only the carousel content: Carousel A, then Carousel B. No review or check summaries unless he asks.

**Copy rules:**
- Attention and cognitive load: if a slide makes the reader guess, they leave. Break complex lines into simple ones. Keep sentences short.
- Cover: 3 to 7 words, pain-point hook. Slide 2 pays off the cover at once, with no rewind.
- Plain words. Avoid: scale (except the approved title), irregularly, outweighs, bears fruit, trunk, stem, revenue, held no cash, in the deal (use "in on it"), padlocked (use "locked"), client, owe, setback, repay. Use the exact wording Joseph gives (e.g. slide 4 of B).
- Repeat a line when the guest repeats it on the episode: "You will go crazy." is a deliberate repeat.
- CTA: not always "send this to a friend." Ask a question that makes people stop and comment.
- Facts: every number, place, event and cause checked against the transcript. Never say more than Godwin said.
- First person. One highlight per slide, at the end of the sentence.
- Word limit: 16 words per line, one idea per line.

**Why:** Joseph was repeating the same instructions across sessions, and the checks were being reported in too much detail for him to act on.

**Approved vault:** approved final carousels live in `KMP/Approved Carousels/`. When Joseph approves a carousel as final, save it there (format in its README) and read the latest few files there before writing new copy.
