---
name: guest-credibility-line
description: "Lesser-known guests get a credibility title on quote cards and carousels (real facts only, never invented figures)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e8f80d1b-c7e0-448a-821e-77a980e748b3
  modified: 2026-11-23T13:45:17.300Z
---

When a guest isn't widely known, the title under their name (chip title on cards and slides, and the name line in the caption) carries a credibility marker that tells a stranger why to listen: what they built or achieved, taken from the episode transcript or its YouTube description (`KMP/YouTube/episodes.json`). Example: Stephanie Adu → "Founder of Colourbox, a Ghanaian makeup brand". Only facts the episode supports; no invented figures like "multimillion". Quote-card titles are one unwrapped line: keep them under ~45 characters (the line fits about 830px at 28px italic Montserrat).

**Why:** Harrison's comment on the 1 Dec quote card ("If the people are not popular, put a credibility around their design, maybe the name 'multimillion hair CEO' or something"), and Joseph on 2026-11-23: "he's right. so if there's any credibility available use it."

**How to apply:** Check the Guest Index chip title first ([[kmp-guest-index]]); if it's only a job label for a lesser-known guest, add the credibility from the episode. Written into `.claude/agents/carousel-writer.md`. Related: [[paraphrase-quotes-ok]].
