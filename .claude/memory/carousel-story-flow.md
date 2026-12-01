---
name: carousel-story-flow
description: "Every KMP/Unbroken carousel tells ONE story that flows slide to slide; written by a writer agent, then checked by a separate QA agent and revised until it passes"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 15b4fbb6-890c-4021-8b0f-74f0f2215c1e
  modified: 2026-11-20T17:56:12.367Z
---

A carousel is one story, not a collage of quotes. Pick one thread from the episode (e.g. "starting from ground zero") and every slide, cover to CTA, serves that thread. Each slide must follow logically from the one before; the last slide pays off what the cover promised. Never stitch together lines from different parts of the conversation that don't connect.

**Why:** On 2026-11-20 Joseph said my carousels felt scattered: "slide one and slide two... no logical transition... you take one theme and put another theme somewhere." If it doesn't flow, nobody swipes to the end. Harrison flagged the same thing on the Unbroken 19 Nov post ("trying to juggle so many ideas into one").

**How to apply:** Always run two agents: `carousel-writer` drafts (outline the arc first, then slides), and `carousel-qa` (a separate agent, fresh context, never the writer) reads it cold and returns PASS or REVISE with slide-by-slide fixes. Loop writer → QA until PASS (stop after 3 rounds and show Joseph what's still failing). Only then write to Firestore. Agent definitions live in `KONNECTED HOUSE/.claude/agents/`. Also follow [[write-in-ghanaian-english]], quotes true to the guest's meaning (paraphrase for clarity is fine, see [[paraphrase-quotes-ok]]) ([[konnected-minds-content-sources]], [[unbroken-content-sources]]), names from [[kmp-guest-index]].
