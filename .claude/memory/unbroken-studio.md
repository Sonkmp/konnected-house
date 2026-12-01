---
name: unbroken-studio
description: "Unbroken Studio artifact (claude.ai) for Unbroken Podcast carousels and reel covers; forked from KM Carousel Studio, source in Unbroken Pod/Studio Source"
metadata:
  node_type: memory
  type: reference
  originSessionId: a23620ec-649d-4fd3-b72c-c1a6a8e8821e
  modified: 2026-11-30T11:57:37.094Z
---

Unbroken Studio: https://claude.ai/artifact/SxnqEJjJQ9AYRzg4gh3DUP (published 2026-11-10, capabilities db, assets, downloads, user). Same data model as [[km-carousel-studio]] (posts / presets collections), plus slide fields `frame` (red border + speech-bubble tail) and `frameColor`, and two Unbroken reel templates `tpl: "pill"` and `tpl: "bar"` (italic Averia Serif Libre headline fitted to width, Poppins subline, `==word==` on the red pill). Carousel slides can switch to those styles via Slide → Style.

Headline font (2026-11-30, Joseph dislikes Averia): slide.headFont (any FAMS key, null = "serif" = Averia) sets the headline font on pill/bar slides; "Headline font" picker above "Subline font" in the Text section, part of LOOK_KEYS. Edited in patch_from_km.py + both studio.src.html copies; not deployed until Joseph says so. The pill/bar headline is fitted onto ONE line (no wrapping), so long hooks overflow in any font: put long covers on the Standard style.

Source: `KONNECTED HOUSE/Unbroken Pod/Studio Source/`. `patch_from_km.py` regenerates `studio.src.html` from the KM source (so KM fixes can be carried over), `build.sh` embeds `ub-logo-full.png` / `ub-mark.png` and writes `unbroken-studio.html` + local `index.html`. Seeded posts: 2026-11-12-thu, 2026-11-13-fri (sample reel), 2026-11-14-sat.

Brand (from Joseph's earlier Unbroken reel-cover kit, ~/Downloads/unbroken-reel-cover.zip): Red #C9060D, White #FCFCFC, Black #0D0D0D; Averia Serif Libre (emphasis) + Poppins. Pillars (confirmed 2026-11-13, in DAYS since then): Mon Hard Truths, Tue Before You Say I Do, Wed Out Today, Thu Unbroken Stories (B&W), Fri Money & Marriage, Sat Married X Years, Sun The Big Question; see [[unbroken-content-sources]]. The claude.ai artifact itself was not republished. Instagram handle (confirmed 2026-11-10): @the.unbroken_podcast; the studio swaps the old placeholder @unbrokenpodcast on load.
