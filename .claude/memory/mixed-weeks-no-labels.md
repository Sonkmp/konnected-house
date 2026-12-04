---
name: mixed-weeks-no-labels
description: From 3 Dec 2026 each studio posts a mixed week (fun + serious, any format any day); pillars are internal only and never shown on slides (hideLabel on every slide); content heads plan and write it
metadata:
  type: project
---

Joseph, 2026-12-01: "forget about the content pillars" as a fixed day-by-day rule. Each week is planned day by day with a **mix** of serious posts (stories, playbooks, money truths, new-episode posts) and the new **fun, interactive** ones (Quiz game, True or false, Do & Don't, Paper note, Chat) to boost engagement, tease brains and still teach. Over the years the content was all serious; this is the change.

- **Pillars stay internal.** Each post still carries the theme it follows (`day` key + `label`) so the team knows, but the pillar never appears on the artwork: every slide gets `"hideLabel": true`. No pillar pill, no "Money Truths" / "Hard Truths" text on slides. The `day` key also sets the post's colours, so it follows the theme, not the posting weekday.
- **The chat layout is for any chat, not just couples** (Joseph, 2026-12-01, after liking the KMP "Detty December" couple chat): friends, a family WhatsApp group, a boss, a landlord, a customer, a mum's voice-note style message, a lock screen of notifications. Pick whoever makes the lesson land.
- **Text left by default** (Joseph, 2026-12-01): every slide gets `"align": "left"`. Done for all draft carousels in both studios that day (not ones under review, ready or posted; backup in `Archive/before-left-align-2026-12-01/`); new carousels and desk drafts start left (site commit a1653d0).
- **Top shade off by default** (Joseph, 2026-12-02): every slide gets `"topFade": 0`. Applied to all draft carousels that day (backup `Archive/before-top-shade-off-2026-12-02/`); new carousels and desk drafts start with it off (site commit 888504e).
- **Speaker's name on the cover only:** a post option (Post tab, "Show the speaker's name only on the cover", `post.nameCoverOnly`) hides the guest name chips on every slide except the cover.
- **CTA mock-ups** (site commit d1c15cb, 2026-12-02): a closing `cta` slide can be `design` "youtube" (video card; thumbnail = the slide's photo, `tag` exact title, `tag2` line under it, `num` length), "subscribe" (YouTube channel page), "follow" (Instagram profile) or "tiktok" (TikTok profile; `tag` name, `handle`, `tag2` stats, `text2` bio; the picture gets a plus button). Pick the one that matches what the post asks people to do. No verified ticks (we can't claim it).
- **Approval first (Joseph, 2026-12-03; live in site commit ad8cdc4):** new copy goes to the Content hub (/desk/, added with `kh-admin.mjs desk <studio> <file>`) for Joseph to read, copy and approve before it becomes a studio draft; the heads no longer push new posts straight into the studio. Style: [[carousel-copy-standard]].
- **Plain and short**: a Ghanaian 8 to 12-year-old (and a teen, and a busy adult) must get every slide on the first read; long slides get skipped; no vague lines.
- **Who writes it:** two head agents, `kmp-content-head` and `unbroken-content-head` (`.claude/agents/`), one per podcast so context never mixes, each run in its own Claude Code chat. They use the reader panel `reader-gh-kid` (8 to 12; never for sex/intimacy/cheating topics), `reader-gh-teen`, `reader-gh-adult`, plus `carousel-qa`. Sources: mostly the NotebookLM vaults, real web facts allowed (checked, linked), never invented numbers.
- **First run:** 3 to 13 Dec 2026, both studios, pushed as drafts (`<date>-<dow>`, status draft) with `kh-admin.mjs push` after checking the id is free; each head adds a "Mixed weeks (from 3 Dec 2026)" table to its Weekly Carousel Plan.
- Monday "NEW EPISODE" pill ([[monday-new-episode-pill]]): it is not a pillar label; heads may use it as the cover badge on posts about the new episode (my reading, not yet confirmed by Joseph).

**Why:** more engagement and fun without losing the teaching; the audience shouldn't see internal categories.

**How to apply:** never add a pillar label to a slide again; plan by the week, not by fixed pillar days. Related: [[writing-desk]], [[carousel-story-flow]], [[write-in-ghanaian-english]].
