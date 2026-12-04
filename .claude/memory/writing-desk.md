---
name: writing-desk
description: Harrison writes carousel/quote copy with Claude on his PC and saves it to the Writing desk (/desk/); approving it creates the draft post in the studio
metadata:
  node_type: memory
  type: project
  originSessionId: 8c227424-4a63-42c5-a9ff-7df657fde1c7
  modified: 2026-12-01T14:36:19.872Z
---

Decided with Joseph on 2026-12-01: Harrison (content lead, newton@konnectedhouse.com, Windows PC) takes over writing copy so Joseph can design. Live since 2026-12-01 (site pushed; rules deployed by Joseph, ruleset e7464e32). Check the live rules with firebase-admin `securityRules().getFirestoreRuleset()` (the service account can read them).

Flow: Harrison asks his Claude for copy → Claude saves it with `uv run tools/desk.py push <kmp|unbroken> <file.json>` (konnected-house repo) → it shows on the Writing desk (`/desk/`, "Write" next to "Review" in his feed), each version drawn as real slides → Harrison picks one and approves → the site creates the draft post (`status: draft`, `fromDesk`, `copyBy`) with the studio's start template + Joseph's saved look → Joseph designs, sets For review → Harrison approves (Ready) → Nate posts.

- **How many versions is Harrison's call.** Never assume 3; write what he asks for.
- **Words only.** Slide keys allowed: layout, isCover, tag, headline, sub, chip, chip1, tag2, text2, num, badge. The tool rejects style fields. Quote card = exactly one slide per version (KMP: headline + chip; Unbroken: headline + sub "- Name, title").
- **Pillar = `day` and it stays with the content** (Joseph: a Monday Hard Truths piece moved to Tuesday keeps Hard Truths). Changing the date never changes the pillar.
- **Small fixes by hand:** Harrison can press Edit on a version and change the words himself; only rewrites come back to Claude (Joseph, 2026-12-01). The editor is one slide at a time (Joseph: no long scrolls): swipeable live preview + numbered buttons 1..n and Caption; the pane shows only the current slide's fields and follows the swipe.
- **Revising:** always `desk.py get <studio> <id> --out f.json` first (his hand edits may be newer), edit that file, `push` it. Push is refused if the desk changed since the `get` (`updatedAt` check). Approved items can't be changed from the desk; changes go through comments on the design.
- **Login:** Harrison runs `uv run tools/desk.py login` himself once (password typed in his terminal, never to Claude); only a refresh token is kept in `.secrets/desk-login.json`. No Firebase admin key on his PC.
- **Copy text** (Joseph, 2026-12-01, for designing in Canva): a "Copy text" button in both studios' toolbar and a Copy button on every desk version open js/copytext.js: the words by slide (each slide has its own Copy; highlight words listed as "Colour: …") or as paragraphs, plus Copy caption / Copy all. Markup stars are stripped. Home's sidebar has a Writing desk link for admins.
- One carousel and one quote card a day: approving onto a taken date asks Pick another date / Keep both.
- Copy rules still apply: [[write-in-ghanaian-english]], [[carousel-story-flow]] (writer → QA loop for each version), [[kmp-guest-index]], [[exact-youtube-titles]], [[paraphrase-quotes-ok]], [[guest-credibility-line]].
- Design + plan: konnected-house-studio `docs/superpowers/specs/2026-12-01-writing-desk-design.md`, `docs/superpowers/plans/2026-12-01-writing-desk.md`. Local test: scratchpad `build-dktest.sh` + `dkmock/` (mock keeps writes in localStorage `mock.store`), "dktest" in launch.json, `?as=harrison@test`.

**Content hub (2026-12-03, built locally, not yet deployed):** Joseph asked for "a content hub in the studio where all new contents can be read, copied, approved, before I give the go ahead to use them in design". The Writing desk was renamed **Content hub** (URL stays `/desk/`; "Content hub" next to "Review"; sidebar link for admins). Every new carousel and quote card goes there first; nothing becomes a studio draft until approved on the hub (Joseph as admin or Harrison as lead).
- Layout (Joseph's feedback on the old desk: "the full text copy should be on the right… so much empty space"): list = grid of cover previews grouped by post date (filters: KMP / Unbroken / Both, Waiting / Approved / Dropped, Written by, order). Item = big slide preview left, every slide's words right (click a slide's words to jump; swiping highlights them), Copy per slide / Copy caption / Copy all, Approve bar always visible; stacks on a phone.
- The hub carries every studio layout: quiz (quiz, optA, optB), trivia (mc, opts, ans, badge, design panel|speech|tilt), dodont, paper (design scallop), chat (design lock), cta mock-ups (design youtube|subscribe|follow|tiktok, handle). `design` is the only look a copy file may set. Rules live in `tools/desk.py` (WORDS / check_slide) and `KH_WORDS` in konnected-house-studio/tools/port.py; keep them in step.
- Content heads on Joseph's Mac: `node konnected-house-studio/tools/kh-admin.mjs desk <kmp|unbroken> <copy.json>` (same copy-file format and checks as desk.py, writes by = "<studio>-content-head"); revise with `desk-get <studio> <id> <file>` then `desk` again; `desk-list`. **Without the admin key** (Joseph's Windows PC, 2026-12-04): the heads fall back to `uv run tools/desk.py push <studio> <file> --by <studio>-content-head` / `get --out` / `list`, signed in as Joseph (`desk.py login`, which he runs himself).

Related: [[konnected-house-studio-site]], [[carousel-archive-and-fresh-start]]
