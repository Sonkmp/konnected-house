---
name: exact-youtube-titles
description: "Watchlist carousels (and any slide pointing people to an episode) must use the episode's exact YouTube title so people can search it"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 15b4fbb6-890c-4021-8b0f-74f0f2215c1e
  modified: 2026-11-21T00:36:39.865Z
---

On Weekend Watchlist carousels, each step slide names its episode with the exact YouTube title, character for character (punctuation, capitals, "|", brackets), plain, with no highlight or quote marks. The caption lists the same titles, and the CTA says to search them on the Konnected Minds YouTube. Get titles from YouTube itself (`https://www.youtube.com/oembed?url=<link>&format=json`); `KMP/Guest Index.md` has the links, but its titles can differ slightly (e.g. "/" for "|").

**Why:** Joseph, 2026-11-21, on the 21 Nov "Fix your money" watchlist: "use the exact titles of the YouTube video, so that the people can go and search and find it." The designer's version had guest quotes under "Watch this" instead of titles.

**How to apply:** Every watchlist from now on, through the writer → QA loop ([[carousel-story-flow]]). The rule is also written into `KMP/Weekly Carousel Plan.md` (Sat section) and both agent definitions in `.claude/agents/`.
