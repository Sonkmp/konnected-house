---
name: kh-report-builder
description: "Konnected House Reports artifact: staff weekly/monthly reports as a one-question-at-a-time form that compiles to a KH letterhead doc (edit, PDF, Word)"
metadata:
  node_type: memory
  type: reference
  originSessionId: bcbf5f12-1230-4494-a0c2-158788facd45
  modified: 2026-11-16T09:42:44.999Z
---

Konnected House Reports: https://claude.ai/artifact/9n2cWJFd3GRy5dSzS33u5f (published 2026-11-16, requested by Joseph for the General Manager). Capabilities: sample (the "Polish with AI" button, which runs on the viewer's own Claude account) and downloads (PDF through html2canvas + jsPDF, .docx hand-built with JSZip). No db, so reports are not collected centrally. Drafts are kept per viewer in localStorage (`khr.weekly`, `khr.monthly`, `khr.me`).

Source: `KONNECTED HOUSE/Report Builder/reports.src.html`. Run `build.sh` to embed `kh-logo.png` and `kh-logo-white.png` and write `reports.html`, which is the file that gets published. The questions live in the `T` object (weekly has 11, monthly has 12). The document is drawn by `paperHTML` and the Word file by `makeDocx`. The reference format is `KH-WR-<ISO year>-W<week>-<initials>` or `KH-MR-<yyyy>-<mm>-<initials>`.

GM inbox (added 2026-11-16, version 3): the page also declares user + db. The rules are `reports` read/write admin and `reports/{self}` read/write interact.
- Staff (Contributors) press Send to GM. That writes `reports/<uid>/items/<rid>` (the full answers, plus sends, reviewedAt and feedback) and merges a summary into the `index` map of `reports/<uid>`.
- The GM must be an Editor, because the admin level is what sees the GM inbox. In the inbox they mark reports reviewed and leave feedback, and staff see both under "Reports you've sent".
- Drafts carry `__rid`, `__sent` and `__built`. These are stripped before anything is stored.

If it moves to the [[konnected-house-studio-site]] website, the AI polish needs a server-side Claude API key.

Rebuilt on 2026-11-17 to follow the GM's "Weekly Team Report Template.docx" (version 4 of the artifact). Reports go to the team lead and are copied to Bentuma. Team leads: Content → Harrison, Growth → Asiamah, Outreach & Research → Hayford. Other departments type their own lead. These are LEADS / CC in the source.
- Weekly v2 sections: summary (optional, unnumbered) → 1 Work completed (table: task / what was completed / outcome or link) → 2 Work in progress (table: task / status / expected completion) → 3 Results or updates → 4 Challenges and support needed (table: challenge / support or decision needed / from whom, with a None tick) → 5 Priorities for next week (numbered) → Other notes.
- Monthly v2 uses the same style and adds goals with a status, lessons and ideas.
- The rating was dropped.
- Items now carry `v:2`, `lead` and `cc`, and index entries carry `dept` and `lead`. Reports sent with the first template (no `v`) open with the hidden `weekly1` template; Joseph sent one on 2026-11-16.
- Drafts are stored under `khr2.<tpl>`.
- The inbox is now called "Team inbox" and has a department filter. Team leads need Editor access to see it.
