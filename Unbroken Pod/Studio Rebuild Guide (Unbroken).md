# Studio Rebuild Guide: Carousels + Reel Covers for Unbroken Podcast

This guide is for the Claude chat that is building the Unbroken Podcast studio. It describes the **KM Carousel Studio** built for Konnected Minds, so you can rebuild it for Unbroken. You already have Unbroken's reel cover artifact, brand assets and foundation. Use this guide to:

1. Bring your reel cover artifact up to the current reel cover spec (section 7).
2. Add the full carousel system (sections 4 to 6), so one studio does both.

Konnected House runs three brands: Konnected Minds Podcast, Unbroken Podcast and the Rikabaite brand. Keep the system identical across them and swap only the brand layer (section 9).

---

## 1. The fastest path: fork, then re-brand

Don't rebuild from scratch. Copy the working studio and change the brand layer.

| What | Where |
| --- | --- |
| Live studio (owned by Joseph) | https://claude.ai/artifact/ULkEJetN6ukqGBGTx1SaeV. Read it with the Artifact tool, `action: "read"`, to get the full HTML. |
| Editable source (logos as placeholders) | `KONNECTED HOUSE/KM Studio Source/studio.src.html` |
| Build script (embeds logos as data URIs) | `KONNECTED HOUSE/KM Studio Source/build.sh` |
| Built single file | `KONNECTED HOUSE/KM Studio Source/km-carousel-studio.html` |
| Logos used | `km-logo-full.png` (white wordmark, transparent, cropped), `km-mark.png` (white symbol only) |
| Example data (5 posts) | `seed-week1.json` |
| Local test helpers | `testkit.js` (fake photos + contact sheet renderer) |

**Steps**
1. Copy `studio.src.html` and change the brand layer (section 9).
2. Replace the two logo PNGs with Unbroken's white logo files, keeping the same file names, or edit `build.sh`.
3. Run `build.sh`. It writes `km-carousel-studio.html`, plus `index.html`, a local test page with seed data.
4. Test locally (section 11), then publish as a **new** artifact with capabilities `{"db": {}, "assets": {}, "downloads": true, "user": {}}`.
5. Seed Unbroken's first posts with `ArtifactData` batch writes into the `posts` collection (section 3).
6. If you'd rather keep your existing Unbroken reel cover artifact, port the reel mode into it (section 7) and add the carousel parts.

---

## 2. Architecture (and why)

- **One self-contained HTML artifact**: vanilla JS, no framework. Only one external script: JSZip 3.10.1 from cdnjs (`https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js`).
- **All slides are drawn on a `<canvas>` at true size**: 1080 × 1350 for carousels, 1080 × 1440 for reel covers. The preview, thumbnails and export all use the same `drawSlide()` function, so what you see is what you export.
  - *Why not HTML to image:* the artifact sandbox blocks fetches to other hosts, so DOM-to-image libraries can't embed Google Fonts and exports fall back to system fonts. Canvas text uses the fonts the page already loaded, so the export is crisp and on-brand.
- **Fonts** come from one Google Fonts `<link>`: Montserrat 400–900, Anton, Archivo Black, Bebas Neue, League Gothic, Oswald 500–700, Poppins 600–900, DM Serif Display (italic), Fraunces italic 800, Instrument Serif. Before drawing, `await document.fonts.load(...)` for each, or the canvas draws in a fallback font.
- **Runtime capabilities** (claude.ai artifact runtime, via `await window.claude.use(name)`):
  - `db`: posts and saved looks. Collections: `posts`, `presets`.
  - `assets`: photo uploads. Store the returned `id`; display with `"/_blob/" + id`.
  - `downloads`: `downloads.save({filename, data: blob})` for ZIPs and PNGs. Plain `<a download>` links are blocked in artifacts.
  - `user`: declared alongside `db`.
- **Local mode**: if `claude.use` returns null, the studio still works but shows a "not saved" banner.
- **Exports**: PNG per slide via `canvas.toBlob`, zipped with `caption.txt`. File names look like `2026-11-10_tue_money-truths_01_cover.png`.

---

## 3. Data model

### Post (`posts/<id>`, id like `2026-11-10-tue` or `2026-11-16-mon-x7k2`)

| Field | Type | Meaning |
| --- | --- | --- |
| `title` | string | Shown in the post list |
| `format` | `"carousel"` or `"reel"` | Carousel = 1080 × 1350, many slides. Reel = 1080 × 1440, one cover |
| `date` | `YYYY-MM-DD` | Groups the list by week |
| `day` | `mon`…`sun` | Picks the pillar theme (section 5) |
| `status` | `draft`, `ready`, `posted` | |
| `label` | string | Overrides the pillar label text |
| `theme` | `{accent?, base?}` | Per-post colour override |
| `showCounter` | bool | "01 / 08" top right (carousels only) |
| `margin` | number | Side margin in px (default 100, range 60–170) |
| `bgImg`, `bgDim` | `{id}`, 0–1 | Post-wide background image behind photo-less areas, tinted by the background colour |
| `caption` | string | Exported as `caption.txt` |
| `photos` | `[{id}]` | The post's photo library (asset ids) |
| `slides` | array | Section 3, slide fields |

### Slide fields (defaults in brackets)

- **Structure:** `id`, `layout` (`photo` | `split` | `step` | `cta`) [photo], `isCover` [false], `hideLabel` [false], `tpl` (reel template key) [null].
- **Text:**
  - `tag` = small caps line above the text; `headline`; `sub` = small line under it.
  - `tag2` / `text2` for the bottom half of split slides.
  - `num` = the step number; `handle` [@konnectedminds].
- **Photo:** `img` {id}, `fx`, `fy` [.5, .3], `zoom` [1]. The second still uses `img2`, `fx2`, `fy2`, `zoom2`. `bw`: null = day default, true or false.
- **Type:**
  - `font` [sans]; `weight` ["" = layout default, or 700/800/900]; `caps` [false]; `textColor` [null = white].
  - `scale` [1]; `lh` [1, line-spacing multiplier]; `track` [0, letter spacing in px]; `align` [center | left]; `textPos` [null = bottom with a photo, middle without, or top | middle | bottom].
- **Highlights:**
  - `boxColor` [null = day accent]. This is the **highlight colour** for every highlight style.
  - `hlStyle` ["same" = same font, colour only]. Can also be any headline font key or an italic key.
  - `hlLast` remembers the last "different font" pick. `hiScale` [1, highlight size up to 2.6].
- **Photo treatment:** `fade` [1, 0–2; 2 = solid block], `fadeH` [.64], `fadeColor` [null = base], `topFade` [.55, 0 = off], `shadow` [.45, 0–1], `shadowColor` [null = black].
- **Extras:**
  - Badge: `badge` text, `badgeColor`, `badgePos` (above | top-left).
  - Guest chip: `chip` {name, title}, `chipPos` (above | top-left | top-right).
  - `showLogo` [null = auto]; `arrow` [null = auto]; `arrowColor` [null = white]; `coverArrow` [true].
  - `numAlpha` [.22]; `numScale` [1]; `bgImg`; `bgDim`.

### Saved looks (`presets/<key>`)

`key` is `"reel"` or a day key (`"tue"`). Shape: `{look: {…LOOK_KEYS}, updatedAt}`. New posts of that kind start with this look.

`LOOK_KEYS`: tpl, hiScale, font, hlStyle, hlLast, weight, caps, textColor, scale, lh, track, boxColor, fade, fadeH, topFade, shadow, shadowColor, fadeColor, arrowColor, bw, align, textPos, numAlpha, numScale, badgeColor, badgePos.

**Saving rules**
- Strip `blob:` srcs before saving. Store images as `{id}` only.
- Write one post doc at a time, debounced about 800 ms after an edit.
- Ignore incoming snapshots for a post that has unsaved edits.
- Compare JSON before re-rendering, so your own save echoing back doesn't reset the inspector while you type.

---

## 4. Rendering engine (`drawSlide(ctx, post, slide, index, count)`)

### Order of drawing
1. Set `H` from the format. Reel covers force `layout: photo`, `isCover`, no arrow, no label, `i = 0`, `n = 1`.
2. Resolve the theme: `accent`, `base`, `hi` from the day; post `theme` overrides. Then `t.fade`, `t.box`, background image, `SHADOW`, highlight font, `HISCALE`, margin `M` and bottom safe zone `SAFE_B = max(160, M + 60)`.
3. Draw the layout (below).
4. Draw the overlays:
   - the badge top-left **or** the pillar label pill (never both);
   - the swipe arrow;
   - the logo, top right;
   - the counter, below the logo when the logo is on.
   - Split slides with no logo and no counter get the small symbol mark instead.

### Layouts
- **photo:** photo cover-fit at `fx`, `fy`, `zoom` (optional B&W). A bottom gradient in the fade colour starts at `H*(1-fadeH)`.
  - Stops: 0 → `alpha(f-1)` (so above 1 it fills in), .42 → `.62f`, 1 → `.95f`.
  - Optional top shade: height `200 + 160a`, alpha `a`.
  - Text stack (badge, chip, tag, headline, sub, hand-drawn arrow on covers) anchored by `textPos`.
  - `textPos: top` flips the fade to come from the top.
- **split** (two stills): each half has its own photo, its own fade and a centred stack: chip on the bottom half, pill label (e.g. "DERRICK"), text. A half with no photo becomes a tinted background with the text centred.
- **step** (big number): faded photo at 42% plus an overlay. Left-aligned stack: tag "STEP", the number (Montserrat 900, 400 px, opacity `numAlpha`), headline, sub.
- **cta:** background (photo darkened by `.84*fade`, or a plain background), big logo, headline, sub, handle near the bottom.
- **Plain background** (`drawBase`): the background colour, a soft accent glow top right and a lighter glow bottom left. If `bgImg` is set, it's cover-fit and tinted with the background colour at `bgDim`.

### Rich text
- **Markup:** `*word*` = highlight (colour only by default), `**word**` = bold colour, `==word==` = colour box, `\n` = line break.
- **Tokens** carry `sp` (whether a space came before). Tokens that touch, like `*payday*.`, are grouped so they wrap together.
- **Box runs:** one rounded rectangle per highlighted run on each line, with text in `inkFor(boxColor)`, the dark or light ink depending on the box's brightness. Padding (.2 em) only at the run's two ends.
- **Per-line height:** lines holding an enlarged highlight (`hiScale > 1`) get taller, so big words never collide with the line above.
- **All caps:** uppercase applies to normal tokens, and to highlights when they use the same or an upright font. Italic highlights keep their case.
- **Letter spacing:** drawn character by character when `track ≠ 0`.
- **Text shadow:** `hexA(shadowColor, min(1, 1.15*shadow))` with blur `14 + 30*shadow`. Above .5 the text is drawn twice, above .85 three times, so the slider really reaches a solid halo.

### Font table (`FAMS`)
`scale` is applied to the base size; `lh`, `base` and `last` are line metrics.

| Key | Name | Font | scale | lh | base | last |
| --- | --- | --- | --- | --- | --- | --- |
| sans | Classic | Montserrat | 1 | 1.12 | .80 | .98 |
| tall | Tall | Anton | 1.22 | 1.02 | .86 | 1.0 |
| caps | Tall caps | Bebas Neue (always caps) | 1.42 | .92 | .74 | .76 |
| xtall | Extra tall | League Gothic | 1.55 | .90 | .78 | .80 |
| cond | Condensed | Oswald ≤700 | 1.14 | 1.04 | .86 | 1.0 |
| heavy | Heavy | Archivo Black | .92 | 1.08 | .82 | 1.0 |
| round | Rounded bold | Poppins ≥600 | .98 | 1.08 | .84 | 1.0 |

The optional italic highlight fonts are DM Serif Display ("Bold serif"), Fraunces 800 ("Chunky") and Instrument Serif ("Elegant"). **The default is the same font with a colour change only.**

### Base sizes (before `scale`)
- Carousel cover headline: 86. Reel cover headline: 108. Other headlines: 64.
- Sub: 30.
- Split text: 48 with a photo, 58 without. CTA: 70.
- Badge: 30 px caps pill, 66 tall. Pillar label: 22 px, 52 tall. Chip: 25 px, 58 tall.

### Other details
- **Logo:** 58 px tall, top right, `y = max(53, M − 33)`.
- **Swipe arrow:** a plain line arrow (no circle), 54 px long, bottom right at `H − 92`, white by default, colour adjustable.
- **B&W:** `ctx.filter = "grayscale(1)"`. Safari doesn't support canvas filters, so fall back to a pixel loop.
- **Guides** (editor only, never exported):
  - a red dashed safe-area box: margin sides, top at `M − 30`, bottom at `H − SAFE_B`;
  - for carousels, a yellow 3:4 profile-grid crop.

---

## 5. Carousel system (content layer)

Seven pillars, one a day. Each has its own accent, background and closing CTA. **For Unbroken, replace these with Unbroken's pillars and colours** (section 9).

| Day | KM pillar | Accent | Background | Notes |
| --- | --- | --- | --- | --- |
| Mon | The Hot Reel | Sky #A5E6FE | Midnight #0A0D24 | Reel day; uses the reel cover format |
| Tue | Money Truths | Green #46C001 | Midnight | Multi-guest quotes |
| Wed | The Playbook | Teal #2385A8 (highlight #4CA4C6) | Navy #002B5B | Big-number steps |
| Thu | From Nothing | White, B&W photos | Indigo #27274D | Life-story beats |
| Fri | Love, Life & Money | Blue #4CA4C6 | Indigo | Q&A as two stills |
| Sat | Weekend Watchlist | Dark green #3BA101 | Navy | "Want to…? Watch this" as two stills |
| Sun | The Episode in Slides | Blue #4CA4C6 | Midnight | Counter on; teaser per topic |

**Day templates** (`templateFor(day, format)`):
- Tue: cover + 6 quote slides + CTA.
- Wed: cover + 5 steps + CTA.
- Thu: cover + 5 beats + lesson + CTA.
- Fri: cover + 6 Q&A splits + CTA.
- Sat: cover + 5 watchlist splits + CTA.
- Sun: cover + 6 teasers + "Watch on YouTube" CTA.
- Mon carousel: cover + CTA.

**Copy rules carried over from the plan:**
- One idea per slide, at most 15 words. The editor shows a live word count that turns amber over 15.
- Use the guest's words, cut for length only, and highlight one word per slide.
- No em dashes.

---

## 6. Editor UI

- **Layout:** three columns: posts list, slide stage, inspector. On screens wider than 820 px the page never scrolls; each column scrolls on its own, so the slide stays visible while you edit. Phones stack into one column.
- **Posts list:** grouped by week, with a day-colour dot, a Reel tag and a status chip. **+ New post** asks for pillar, date and format, then builds from the template and applies the saved look if there is one.
- **Stage:**
  - title, pillar, date and status;
  - the preview canvas: drag a photo to reposition it; on split slides each half drags separately;
  - a photo bar with Change / Remove / + Add photo for each slot;
  - the thumbnail strip with Add slide by layout;
  - Undo / Redo (also Ctrl/⌘ Z and Shift Ctrl/⌘ Z, 80 steps per post) and Show guides;
  - Download this slide and Download ZIP.
- **Slide tab:**
  - **Layout:** plus "Use this slide's look on every slide" and "Save this look for new …".
  - **Photo:** picker with drop zone, the post's library, left–right / up–down / zoom sliders, B&W, Fade, Fade height, Fade colour, Top shade (toggle + slider), Text shadow and Shadow colour.
  - **Background:** a per-slide background image and Darken.
  - **Badge:** presets Exclusive, Hard truth, New episode, Must watch, Story time, Unfiltered, Part 1, or custom text; position; colour; remove.
  - **Text:**
    - fields with a toolbar (Colour / **Bold colour** / Box / Clear) that wraps the selected words, or the word under the cursor;
    - Highlight colour;
    - Font (7), Weight, ALL CAPS, Text colour;
    - Highlighted words: Same font as headline or Different font (grid of all 10 fonts);
    - Highlight size, Text size, Line spacing, Letter spacing, Reset;
    - Align; Text position.
  - **Guest chip:** name, title, position.
  - **Slide:** Cover toggle, hand-drawn arrow, swipe arrow plus colour ("Use on every slide"), hide pillar label, show logo, Duplicate / Move / Delete. Delete asks for a second click; the artifact blocks `confirm()`.
- **Post tab:** Format, pillar label and counter, Margins, Colours (highlight and background swatches), Background image, Photos in this post, Caption (Copy), Duplicate this post, Delete.

---

## 7. Reel cover spec (bring your Unbroken reel artifact up to this)

Joseph corrected an earlier version, so these rules are firm:

1. **A reel cover is one static image, 1080 × 1440** (3:4, the profile grid size). The reel video itself is 9:16. The cover is not.
2. **Normal margins** (100 px sides). Don't squeeze text into a 9:16 strip.
3. **No carousel features:**
   - no slides strip, add-slide, split, step or CTA layouts;
   - no swipe arrow, no counter, no pillar label;
   - no slide prev/next buttons.
   The only download is **Download cover (PNG)**.
4. **Only one pill: the badge**, and it's optional. Never show the pillar label as well; an earlier build showed two pills, and Joseph flagged it.
5. **Bottom fade**, so the photo shows through at the top and text sits on the darkened bottom, like the carousels. Fully adjustable.
6. **Bold headlines.** Reel cover base size is 108 (versus 86 on carousels).
7. **Template gallery instead of layouts.** Six tiles, each previewing the user's own photo and words. Clicking one only restyles; photo and words stay.

All templates share this base: `REEL_BASE = {weight:"", caps:false, hlStyle:"same", hiScale:1, lh:1, track:0, align:"center", textPos:"bottom", fade:1.25, fadeH:.6, topFade:.35, shadow:.6, badgePos:"above"}`.

| Key | Name | Look on top of REEL_BASE |
| --- | --- | --- |
| bold | Bold bottom | font tall, scale 1.05 |
| boxed | Boxed word | font heavy, scale 1.1, badge top-left, fade 1.35 |
| statement | Statement | font round, weight 900, hiScale 1.8, fade 1.45, fadeH .7, topFade 0. A huge same-font word over smaller text, like "Love / is ==not== enough" |
| topline | Top headline | font cond, weight 700, caps, textPos top, topFade 0, fade 1.2, fadeH .55 |
| minimal | Minimal left | font xtall, caps, scale 1.15, align left, fade 1.1, fadeH .55, topFade .3 |
| quote | Quote | font sans, weight 800, scale .92, fade 1.4, fadeH .68 |

A new reel post starts with one cover on **bold**, the headline "The guest's boldest line, *8 words* max" and the badge "Hard truth". After that it uses the saved reel look if one exists. Everything in the Photo, Badge, Text and Guest chip sections still works for reels. The only cover-level setting is the logo toggle.

---

## 8. Joseph's design preferences (follow these)

- **Generous margins:** 100 px default. Nothing should feel close to the edge.
- **Quiet supporting elements:**
  - step numbers faded (22%) so they don't steal attention;
  - a plain arrow with no circle;
  - the top shade optional.
- **No italic emphasis by default.** Highlighted words keep the headline font and change colour only. Italic and other fonts are opt-in under "Different font".
- **Everything adjustable per slide**, plus "apply to all" and "save as starting look" shortcuts for speed.
- **Fades and shadows must reach 100%** at the end of their sliders.
- **Custom background images**, not only flat colours.
- **Photo controls on every slide:** add, change and remove, right where you are.

---

## 9. Re-branding for Unbroken (the only parts to change)

| Constant / asset | What to set |
| --- | --- |
| `<title>` and header | "Unbroken Studio" or similar; header wordmark image |
| `LOGO_FULL_SRC` / `LOGO_MARK_SRC` | Unbroken white logo (transparent PNG, cropped tight) and the symbol mark. `build.sh` swaps in `__LOGO_FULL__` / `__LOGO_MARK__` |
| `BRAND` | Unbroken colours plus the shared Konnected House colours (Sky #A5E6FE, Green #46C001, Dark green #3BA101, Navy #002B5B, White) |
| `DAYS` | Unbroken's pillar names, accent, highlight and background per day, and CTA lines |
| `templateFor` | Day templates that match Unbroken's pillars (keep the structure, change the placeholder copy) |
| `S()` default `handle` | Unbroken's Instagram handle |
| Theme tokens in `:root` | Optional: studio chrome colours |
| Fonts | Keep the shared set. If Unbroken has brand fonts, add them to the Google Fonts link, `FONT_SPECS` and `FAMS` (measure scale and lh by eye) |

Get Unbroken's pillars, palette and handle from your existing reel cover foundation or ask Joseph. Don't guess.

---

## 10. Weekly workflow with Joseph

1. Content comes from the plan files and the brand's NotebookLM vault, with guest quotes word for word. Write the posts into the `posts` collection with `ArtifactData` (batch, one doc per post).
2. **Joseph sends only photos.** Never identify people from their faces. Ask him to label each photo, e.g. "1 Paul, 2 Ken", and match by those labels or by the order he sends them.
3. Upload photos with the Artifact tool: `action: "publish", url, asset: true, file_paths: [...]`. Then write `{id}` into the slides and `photos` with `ArtifactData update`, pinned to `if_version`.
4. **Don't write to a post while Joseph is editing it.** If the version keeps moving, change code defaults instead. For example, renaming `hiFont` to `hlStyle` switched every post to the new default without touching data.
5. Joseph tweaks in the studio and downloads the ZIP or PNG.

---

## 11. Testing and gotchas

- **Local test:** run `python3 -m http.server` in your scratchpad folder and open `index.html`, which `build.sh` makes with seed data. `preview_start` may fail here because macOS blocks python in Documents, so serve from scratchpad and navigate the browser pane to `http://127.0.0.1:<port>`.
- **Test hooks:** `window.__studio` exposes `state`, `normPost`, `openPost`, `templateFor` and `drawSlide`. `testkit.js` adds `testkit()` for fake photos and `sheet(postId)` for a contact sheet of every slide.
- **Edits reset the pane:** editing files with the Edit tool can switch the browser pane to the source file. Re-select your tab or open a new one.
- **Hidden elements:** add `[hidden]{display:none!important}` yourself, or elements styled `display:grid` ignore `hidden` in local tests.
- **CSS order:** put the fixed-height media block at the **end** of the stylesheet, or later rules (e.g. `.canvas-wrap{max-width}`) override it.
- **Scrolling columns:** inside the scrolling flex columns, set `flex-shrink:0` on children, or the thumbnail strip gets squashed to zero height.
- **Drag behaviour:** dragging the preview changes `fx`/`fy` with factor `1.6 / zoom` (doubled vertically on split halves).
- **Fonts on first paint:** await the fonts before the first export, or text renders in a fallback font.
- **Uploads:** only Editors and Owners get `assets`. Others see a "this tab only" notice.
- **No dialogs:** `alert`, `confirm` and `prompt` do nothing in artifacts. Use in-page confirmations.
- **Visual check:** check every layout with a contact sheet before publishing. That's how the wrap bug (a lone full stop on its own line) and the squashed strip were caught.

---

## 12. Rebuild checklist

- [ ] Fork the source, swap logos and brand constants (section 9).
- [ ] Unbroken pillars, CTAs and day templates written.
- [ ] Reel mode matches section 7: one image, one pill, normal margins, template gallery, PNG download.
- [ ] Carousel layouts render: photo, split, step, cta. Check them on a contact sheet.
- [ ] Highlights: same-font colour by default; Box and Bold colour work; Different font picker works.
- [ ] Fade reaches solid at 2; shadow reaches full; top shade toggles.
- [ ] Background images (post and slide) work and Darken tints them.
- [ ] Undo/redo, look-to-all, saved looks and duplicate post work.
- [ ] Published with capabilities db, assets, downloads, user. Seed posts written and read back once.
- [ ] Download ZIP tested on claude.ai, and the save prompt accepted.
