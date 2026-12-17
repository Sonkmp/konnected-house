---
name: affinity-designs-workflow
description: Claude designs carousels in Affinity — 1080x1440, Joseph's safe-area guide, simple DOAC-modelled templates (charcoal fade, white, light blue, Montserrat + serif), kmp-lib.js, Desktop-only file access
metadata:
  type: project
---

Set up with Joseph on 2026-12-16, after Affinity was linked to Claude. Started 2026-12-17: Joseph added the KMP samples, logos, colours and BigGodwin photos (`Images/biGodwin/`), and the first carousel was built (BigGodwin, "I was imprisoned because of 38 Ghana cedis"). Joseph approved the 9-slide v2 on 17 Dec ("this is good"): `Designs/KMP/Affinity Carousels/2026-12-17 BigGodwin - I was imprisoned because of 38 Ghana cedis/v2 (1080x1440, full story)/`. Use it as the reference for the look. v3 (17 Dec, split screen and Joseph's copy notes) is in `…/v3 (1080x1440, split screen)/`, built from `~/Desktop/KMP-Affinity/out/godwin-02/`.

Folders (in the repo root, `Designs/`):
- `Designs/KMP/` (Konnected Minds Podcast) and `Designs/Unbroken Podcast/`, each with:
  - `Sample Carousel Designs/`: Joseph drops sample carousels here.
  - `Affinity Carousels/`: the carousels Claude designs in Affinity.
  - `Images/`: guest photos. Joseph adds some, and Claude adds screenshots too.

The workflow, once it starts:
1. Study the samples in `Sample Carousel Designs/` and build matching Affinity templates.
2. After the copy is written (see [[writing-desk]], [[carousel-copy-standard]]), go to the right podcast folder and design each carousel in Affinity from those templates.
3. For each episode, find it on YouTube (exact title: [[exact-youtube-titles]]), take a high-quality screenshot of the guest and save it to `Images/`. Name the file after the guest, spelled as in [[kmp-guest-index]]. Use these images on the carousel slides.

**Why:** Joseph wants Claude to take carousels from copy all the way to finished design, so he doesn't have to design each one by hand.

**How to apply:** Keep KMP and Unbroken work in their own folders. Unbroken has brand assets but no samples yet.

KMP design direction (Joseph, 17 Dec; this replaces the v1 navy/Avenir system):
- **1080x1440** (3:4).
- **Safe area** from Joseph's red guide: about 100px in from the left and right, from about y 70 to about y 1280 (the guide sits at 9.2% in from each side, 4.8% from the top and 11% from the bottom). Text, faces and cards stay inside it. Only the swipe arrow sits below. Check every slide against it.
- **Simplicity over prettiness.** Plug-and-play templates, one universal colour set and one font set. No tweaking each post.
- **Modelled on Diary of a CEO, not copied.** The full study is in `Designs/KMP/DOAC Style Study.md`; read it before designing or titling.
- **Colours:**
  - charcoal **#181818** (chosen by Joseph, 17 Dec; near black, never pure black), as a small soft fade over only the bottom 35–45% of the photo
  - white text
  - accent: KMP light blue #4ca4c6
  - highlight box: **white text on a light-blue #4ca4c6 box** (Joseph, 17 Dec). Use it only for big, bold title words, since white on this blue is too faint for small text.
- **Fonts:** Montserrat (brand) for everything, plus **Playfair Display Italic** for one big emotional word (Joseph chose it on 17 Dec). Both were installed on Joseph's Mac on 17 Dec (copies with licences in `Designs/Fonts/`). Use the fixed-weight files there: Affinity draws the Google variable fonts ([wght]) in the thinnest weight whatever weight you ask for. On a new Mac, install all the .ttf files from `Designs/Fonts/`.
- v1 (the first BigGodwin build: navy, Avenir, counter, progress bar, speech bubble) is out of date. Joseph said not to rebuild it until the new templates are settled.
- **Design the whole approved carousel** (Joseph, 17 Dec): every slide of the copy he approved (in `KMP/Approved Carousels/`) goes into the design, so the full story is told. Trim the words DOAC-style (shorter lines, drop filler) but never drop a story beat or slide. The template demo is only a sample of layouts, not the carousel.
- **Logo:** a small white KMP logo on the **first (cover) and last slide only** (Joseph changed this on 17 Dec), at the top inside the safe area. Middle slides carry no logo.
- **Fade:** keep it light and see-through (Joseph, 17 Dec: "increase the transparency"). The photo must still show through; the fade only needs to be dark enough for the words to read.
- **Edit every photo** (Joseph, 17 Dec: this is why he uses Affinity, not Figma). Never place a raw, soft-looking screenshot. Every photo gets the house edit as live layers inside the image: shadows/highlights, contrast, vibrance, clarity and unsharp-mask sharpening (`enhance()` / `ENHANCE_DEFAULT` in kmp-lib.js). Check lighting, contrast, sharpness, detail and texture; push further on soft or dark frames.
- **Cover titles:** big enough to read from across the room (Montserrat ExtraBold ~112px), centred, one line per idea. The emotional word goes in **Playfair Display Bold Italic**, larger than the rest (e.g. "I was / _imprisoned_ / because of / *38 Ghana cedis*"); the rest is Montserrat; the payoff words are light blue (or boxed).
- Use only the guest's own photos, cropped onto the face.
- **Split screen for every two-line slide** (Joseph, 17 Dec, v3): never a big headline plus a small line. Each line gets its own half (`conversation` layout, two photos, same text size). A slide with one line stays a single full photo (`story` with no `sub`). Blue words must sit on a dark area (table, curtain, shadow), never on white clothes: in the bottom half the line lands at about 50–70% of the frame (usually the shirt), in the top half at about 80–93% (usually the table), so put the blue line in the top half if needed. Use `fade: 'strong'` on a frame where the line sits on white clothes or a bright wall.
- **Name the company only if people know it** (17 Dec notes): "my company", not "Websoft". Joseph's word fixes on v3: "Later, UT Bank…" (not "Then"), "work for free" (not "work free"); cut details that don't move the story (e.g. "My laptop was still inside").
- **The lesson is the last line** (Joseph, 17 Dec): on the closing story slide, the proof comes first ("My company is still running today.") and the takeaway line comes last. Don't tack on tags like "just like I did" when the slide already shows it; think about how the lines follow each other before placing them. `fade: 'heavy'` keeps blue words readable when the bottom line sits on light clothes.

Templates: `Designs/KMP/Affinity Carousels/_templates/` (KMP Templates.afdesign, png/, overview.jpg). That file is a v1 layout sample from before the 17 Dec changes; the code in `kmp-templates.js` is current, so rebuild it with `templates-demo.js` if a fresh sample is needed. Script: `kmp-templates.js` (in `~/Desktop/KMP-Affinity/` and `_scripts/`).
- `cover(i, {photo, focusX, focusY, title, box, sub})`: full photo, charcoal fade, title markup: one line per `\n`, `_word_` = Playfair Display Bold Italic, `*words*` = light blue (`box: true` puts them in a light-blue box with white text), the rest Montserrat ExtraBold. Logo on.
- `conversation` and `story` take `logo: true` only if ever needed; by default they have none. `last` always has the logo. Swipe arrow below the safe area.
- `conversation(i, {top: {photo, line, fade}, bottom: {...}})`: split screen, two stacked photos, one line each (`*words*` = light blue; `fade: 'strong'` for a darker fade on that frame). Used for every two-line slide.
- `story(i, {photo, head, sub, bw})`: one photo, one beat (headline plus a small line).
- `last(i, {photo, episodeTitle, question, prompt})`: episode card with play button, "FULL EPISODE ON YOUTUBE", exact title, question CTA, "Tell me in the comments".
- `checkSafe(i)` and `K.checkOverflow()` must both return [] before export. `templates-demo.js` rebuilds the template file.

How it's built:
- Affinity can only read and write under ~/Desktop, so the work folder is `~/Desktop/KMP-Affinity/` (images in `img/`).
- Helpers: `kmp-lib.js` (newCarousel, placeImage, text with coloured runs, gradientRect, checkOverflow, exportArtboards…). One builder script per carousel: a list of slides (template + photo + words), e.g. `godwin-carousel.js` (copy it for the next carousel). `godwin-a.js` is the old v1 build, out of date.
- Copies of both are in `Designs/KMP/Affinity Carousels/_scripts/`.
- Finished carousels go in `Designs/KMP/Affinity Carousels/<date> <Guest> - <Title>/`: 1x PNGs, an `@2x/` folder, the .afdesign file and `overview.jpg`.

## The process (agreed with Joseph, 17 Dec; follow it for every carousel)
1. **Copy:** open the approved copy in `KMP/Approved Carousels/`. Use every slide. Trim words DOAC-style (shorter lines, drop filler), keep every story beat, first person. Cover title: the one Joseph gives, or the approved cover line.
2. **Photos:** put the guest's photos and YouTube screenshots in `~/Desktop/KMP-Affinity/img/` (and the repo `Images/`). Make a contact sheet and look at it. Pick one photo per beat that matches the moment (e.g. outdoors for travel, serious face for the hard part, smiling for the win). Check it's the guest, not the host.
3. **Builder script:** copy `godwin-carousel.js` to `<guest>-carousel.js`. Fill the SLIDES list: cover → split-screen `conversation` slides for every two-line beat (one line per half, `*words*` for the light-blue payoff) → a single-photo `story` slide only for a one-line beat → last (episode card + question). Set focusX/focusY per photo so the face sits in the safe area.
4. **Build in Affinity** in two runs (slides 0–4, then 5–8, export and save), so a rejected run costs little. `checkSafe` and `checkOverflow` must return [] for every slide.
5. **Look at it:** export 1x and 2x PNGs, make the overview sheet, and view the cover at full size. Check title spacing (the Playfair word must not touch the lines around it), the fade, sharpness, faces in the safe area, and the logo only on the first and last slide.
6. **Save** the .afdesign, and copy the PNGs, @2x, .afdesign, overview.jpg and the scripts into `Designs/KMP/Affinity Carousels/<date> <Guest> - <Title>/` (and `_scripts/`). Show Joseph the overview.
7. **Push only a new template style** (Joseph, 17 Dec). GitHub holds one finished carousel per template style, as its reference. BigGodwin v3 (split screen) is the reference for the current style. A carousel made with a style that is already pushed stays local (Desktop and the repo folder) and is **not** committed or pushed. When a new template style is created and Joseph approves it, ask, then commit and push that carousel and its scripts. Script, template and memory changes can still be pushed as normal.

## When Affinity misbehaves
- **"Preamble has not been read" on every run:** read the preamble alone, then run the script alone, with no other tools in between. If it keeps failing, ask Joseph to restart Affinity; it works straight away after a restart. Open documents are closed by a restart, so builder scripts make a new document (`build(null, …)`) instead of reopening the saved one.
- **Titles come out in a plain fallback font, or `findFont` says "font family not installed":** macOS has lost the fonts even though the files are in `~/Library/Fonts`. Re-register them with CoreText (CTFontManagerRegisterFontsForURL on each .ttf, e.g. via `osascript -l JavaScript`), check with NSFontManager that Montserrat and Playfair Display are listed, then rebuild. Always check `K.findFont` for both fonts at the start of a build.
- **COMMAND_FAILED on delete:** Affinity's state is stuck; restart it and build into a fresh document.
