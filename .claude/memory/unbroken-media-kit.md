---
name: unbroken-media-kit
description: "Unbroken Podcast Media Kit 2026 deck redesign (pptx) — generator in Unbroken Pod/Media Kit/build.js, text must stay word-for-word"
metadata:
  node_type: memory
  type: project
  originSessionId: bcbf5f12-1230-4494-a0c2-158788facd45
  modified: 2026-11-23T19:55:07.753Z
---

Redesigned 2026-11-23 from Joseph's "Unbroken Podcast Media Kit 2026 — Konnected House.pptx" (20 slides, rate card by Derrick, contact Bentuma Arthur). Joseph's rule: redesign only, never change a single word.

- Source: `KONNECTED HOUSE/Unbroken Pod/Media Kit/`. `build.js` (pptxgenjs, run `node build.js`) holds one layout spec that writes both `Unbroken Podcast Media Kit 2026.pptx` and `preview/deck.html`; `render.sh` prints the HTML to PDF/PNGs with headless Chrome for visual QA. `src/original.pptx` + `src/notes.json` are the untouched original and its speaker notes.
- Design: Unbroken red C9060D / black 0D0D0D / white; Poppins + Georgia italic accents; the red speech-bubble mark (`assets/mark.png`) is the motif (hero frames, page numbers). Dark slides alternate with light table/data slides.
- QA: compare every paragraph and note with the original via python-pptx before shipping; validate with the pptx skill's validate.py under `~/.local/bin/uv run --python 3.12` (system python3 is 3.9).
- PowerPoint can't be scripted to export PDFs from here (AppleScript save errors -9074), and no LibreOffice is installed, so previews come from Chrome. Poppins is installed on Joseph's Mac; other machines need it or a PDF export.

Related: [[unbroken-studio]], [[unbroken-content-sources]]
