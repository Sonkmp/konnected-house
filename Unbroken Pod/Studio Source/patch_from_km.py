#!/usr/bin/env python3
"""Turn the KM Carousel Studio source into the Unbroken Studio source.

  python3 patch_from_km.py ../../KM\ Studio\ Source/studio.src.html studio.src.html

Every replacement must match exactly once, so a change in the KM source fails loudly
instead of producing a half-branded studio.
"""
import re, sys

src = open(sys.argv[1], encoding="utf8").read()

def rep(old, new, count=1):
    global src
    n = src.count(old)
    if n != count:
        sys.exit(f"expected {count} match(es), found {n}:\n{old[:160]}")
    src = src.replace(old, new)

# ---------- page chrome ----------
rep("<title>KM Carousel Studio</title>", "<title>Unbroken Studio</title>")
rep("family=Poppins:wght@600;700;800;900", "family=Poppins:wght@400;500;600;700;800;900&family=Averia+Serif+Libre:ital,wght@0,400;0,700;1,400;1,700")
rep("""  --bg:#080A1A;
  --panel:#0F1229;
  --panel-2:#161A3A;
  --field:#0B0E22;
  --line:rgba(196,208,255,.10);
  --line-2:rgba(196,208,255,.20);
  --fg:#ECEEF8;
  --muted:#9097B8;
  --dim:#8189AF;
  --brand:#4CA4C6;
  --brand-ink:#05131B;""", """  --bg:#0C0A0A;
  --panel:#151212;
  --panel-2:#1F1A1A;
  --field:#100D0D;
  --line:rgba(255,224,220,.09);
  --line-2:rgba(255,224,220,.18);
  --fg:#F5F0EF;
  --muted:#AB9F9D;
  --dim:#8C8381;
  --brand:#E3252B;
  --brand-ink:#FFFFFF;""")
rep('--ui:"Montserrat", system-ui', '--ui:"Poppins", system-ui')
rep('--serif:"Instrument Serif", Georgia', '--serif:"Averia Serif Libre", Georgia')
rep(".brand img{height:26px;", ".brand img{height:34px;")
rep(".tpl-grid{display:grid;grid-template-columns:repeat(3, minmax(0,1fr));gap:8px}",
    ".tpl-grid{display:grid;grid-template-columns:repeat(3, minmax(0,1fr));gap:8px}\n.tpl-grid.two{grid-template-columns:repeat(2, minmax(0,1fr))}")
rep('<img src="__LOGO_FULL__" alt="Konnected Minds">', '<img src="__LOGO_FULL__" alt="Unbroken Podcast">')
rep("<b>Carousel Studio</b>", "<b>Unbroken Studio</b>")

# ---------- brand layer ----------
rep("""const BRAND = [
  {n:"White", c:"#FFFFFF"}, {n:"KMP Blue", c:"#4CA4C6"}, {n:"KMP Teal", c:"#2385A8"},
  {n:"KMP Indigo", c:"#27274D"}, {n:"KMP Midnight", c:"#0A0D24"},
  {n:"KH Sky", c:"#A5E6FE"}, {n:"KH Green", c:"#46C001"}, {n:"KH Dark Green", c:"#3BA101"}, {n:"KH Navy", c:"#002B5B"}
];""", """const UB_RED = "#C9060D";
const BRAND = [
  {n:"White", c:"#FFFFFF"}, {n:"Unbroken Red", c:"#C9060D"}, {n:"Deep Red", c:"#8E0409"},
  {n:"Unbroken Black", c:"#0D0D0D"}, {n:"Charcoal", c:"#1C1919"},
  {n:"KH Sky", c:"#A5E6FE"}, {n:"KH Green", c:"#46C001"}, {n:"KH Dark Green", c:"#3BA101"}, {n:"KH Navy", c:"#002B5B"}
];""")
# Pillars from Unbroken Pod/Weekly Carousel Plan (Unbroken).md, confirmed 13 Nov 2026: one carousel a day.
# Wed (Out Today) teases the new episode before its 10 AM release; Thu stays black and white.
days_start = src.index("const DAYS = {")
days_end = src.index("const DAY_ORDER")
src = src[:days_start] + """const WATCH = "Watch the full conversation on ==Unbroken Podcast==";
const DAYS = {
  mon:{short:"Mon", name:"Monday",    pillar:"Hard Truths",         accent:"#C9060D", hi:"#C9060D", base:"#0D0D0D", cta:WATCH},
  tue:{short:"Tue", name:"Tuesday",   pillar:"Before You Say I Do", accent:"#C9060D", hi:"#C9060D", base:"#0D0D0D",
       cta:"Send this to a friend in the ==talking stage=="},
  wed:{short:"Wed", name:"Wednesday", pillar:"Out Today",           accent:"#FFFFFF", hi:"#FFFFFF", base:"#8E0409",
       cta:"New episode at ==10 AM== on YouTube"},
  thu:{short:"Thu", name:"Thursday",  pillar:"Unbroken Stories",    accent:"#C9060D", hi:"#C9060D", base:"#0D0D0D", bw:true,
       cta:"Send this to someone who needs to ==hear it== today"},
  fri:{short:"Fri", name:"Friday",    pillar:"Money & Marriage",    accent:"#C9060D", hi:"#C9060D", base:"#0D0D0D",
       cta:"Send this to the one you're ==building with=="},
  sat:{short:"Sat", name:"Saturday",  pillar:"Married X Years",     accent:"#C9060D", hi:"#C9060D", base:"#1C1919",
       cta:"Save this for your ==anniversary=="},
  sun:{short:"Sun", name:"Sunday",    pillar:"The Big Question",    accent:"#C9060D", hi:"#C9060D", base:"#0D0D0D", cta:WATCH}
};
""" + src[days_end:]
rep('const inkFor = h => lum(h) > 0.4 ? "#0A0D24" : "#FFFFFF";', 'const inkFor = h => lum(h) > 0.4 ? "#0D0D0D" : "#FFFFFF";')

# ---------- slide model ----------
rep('tag2: "", text2: "", num: "", handle: "@konnectedminds",', 'tag2: "", text2: "", num: "", handle: "@the.unbroken_podcast",')
# posts saved before the real handle was known carry a placeholder; swap it on load instead of rewriting live posts
rep('function normSlide(s){ const n = S(s); n.textOnly = false;',
    'function normSlide(s){ const n = S(s); n.textOnly = false; if (n.handle === "@unbrokenpodcast") n.handle = "@the.unbroken_podcast";')
rep('font: "sans", lh: 1, track: 0,', 'font: "round", lh: 1, track: 0,')
rep('bgImg: null, bgDim: null, weight: "", caps: false, textColor: null, hiScale: 1, tpl: null',
    'bgImg: null, bgDim: null, weight: "", caps: false, textColor: null, hiScale: 1, tpl: null, headFont: null,\n    frame: false, frameColor: null')
rep('"numAlpha","numScale","badgeColor","badgePos","dim","fade2","fadeH2","dim2"];', '"numAlpha","numScale","badgeColor","badgePos","dim","fade2","fadeH2","dim2","frame","frameColor","headFont"];')

# ---------- templates ----------
rep('const REEL_BASE = {weight:"", caps:false,', 'const REEL_BASE = {frame:false, weight:"", caps:false,')
rep("const REEL_TPLS = {\n", """/* Unbroken's own covers, measured from the Figma frame: red frame with a speech-bubble tail,
   a big italic serif headline and a Poppins subline whose ==boxed== word sits on a red pill */
const UB_BASE = {...REEL_BASE, frame:true, font:"round", weight:"700", fade:1.2, fadeH:.72, topFade:0, shadow:.3};
const REEL_TPLS = {
  pill:      {name:"Unbroken pill", ub:true, look:{...UB_BASE}},
  bar:       {name:"Unbroken bar",  ub:true, look:{...UB_BASE}},
""")
rep('const BADGES = ["Exclusive", "Hard truth", "New episode", "Must watch", "Story time", "Unfiltered", "Part 1"];',
    'const BADGES = ["Exclusive", "Hard truth", "New episode", "Must watch", "Story time", "Unfiltered", "Part 1"];\nconst isUb = s => !!s && (s.tpl === "pill" || s.tpl === "bar");')
tf_start = src.index("function templateFor(day, format){")
tf_end = src.index("/* ---------- theme ---------- */")
src = src[:tf_start] + """function templateFor(day, format){
  if (format === "quote") return [S(clone(QUOTE_START))];
  const ubCover = (headline, sub) => S({...clone(UB_BASE), tpl:"pill", isCover:true, hideLabel:true, coverArrow:false, headline, sub});
  if (format === "reel") return [ubCover("Love", "Is ==not== enough")];
  const d = DAYS[day], Q = "Their words go here, ==15 words== or fewer.";
  const hook = () => ubCover("One word", "The hook in ==six words== or fewer");
  const ask = (q) => S({tag:"Your turn", headline:q || "Ask the audience one ==question==?", sub:"Tell us in the comments."});
  const guest = (o) => S({headline:Q, chip:{name:"Guest name", title:"Who they are"}, ...o});
  const cta = S({layout:"cta", headline:d.cta, sub:""});
  switch(day){
    case "mon": return [ubCover("Hard truths", "About ==marriage== nobody tells you"), ...[1,2,3,4,5,6].map(()=>guest()), ask("Which one hit ==hardest==?"), cta];
    case "tue": return [ubCover("Before you", "Say ==yes== to his proposal"), ...[1,2,3,4,5,6,7].map(()=>guest()), cta];
    case "wed": return [ubCover("Out today", "The full episode with ==guest name=="), ...[1,2,3,4,5,6].map(()=>S({headline:"What the guest covers here, as a ==teaser==."})), S({layout:"cta", headline:d.cta, sub:"New episodes every Wednesday"})];
    case "thu": return [hook(), ...["Where it started","What happened","The lowest point","The turning point","Today"].map(t=>guest({tag:t})), guest({tag:"The lesson"}), cta];
    case "fri": return [hook(), ...[1,2,3,4,5,6].map(()=>guest()), ask(), cta];
    case "sat": return [ubCover("30 years", "What marriage ==taught them=="), ...[1,2,3,4,5,6,7].map(i=>guest({layout:"step", num:String(i), sub:"The lesson in plain words."})), cta];
    case "sun": return [ubCover("The question", "Is love ==enough==?"), ...[1,2,3,4,5].map(()=>guest()), ask("What's ==your== answer?"), cta];
  }
  return [hook(), cta];
}

""" + src[tf_end:]
rep('showCounter: format === "carousel" && day === "sun"', 'showCounter: format === "carousel" && day === "wed"')

# ---------- fonts ----------
rep('const FONT_SPECS = ["500 40px Montserrat",',
    'const FONT_SPECS = ["italic 700 40px \\"Averia Serif Libre\\"","500 40px Poppins","600 40px Poppins","700 40px Poppins","500 40px Montserrat",')
rep("""  round:{name:"Rounded bold", scale:.98, lh:1.08, base:.84, last:1.0, hi:1.1, css:(w, px) => `${Math.max(w, 600)} ${px}px Poppins, system-ui, sans-serif`}
};""", """  round:{name:"Poppins", scale:.98, lh:1.08, base:.84, last:1.0, hi:1.1, css:(w, px) => `${Math.max(w, 600)} ${px}px Poppins, system-ui, sans-serif`},
  serif:{name:"Unbroken serif", scale:1.06, lh:1.0, base:.8, last:1.0, hi:1.0, css:(w, px) => `italic 700 ${px}px "Averia Serif Libre", Georgia, serif`}
};""")
rep('round:"font-family:Poppins;font-weight:800",', 'round:"font-family:Poppins;font-weight:800", serif:"font-family:\'Averia Serif Libre\';font-style:italic;font-weight:700",')
# supporting canvas text (pills, tags, chip, numbers, handle, counter) moves to the brand's Poppins
src = src.replace("px Montserrat, system-ui, sans-serif", "px Poppins, system-ui, sans-serif")
rep("css:(w, px) => `${w} ${px}px Poppins, system-ui, sans-serif`}", "css:(w, px) => `${w} ${px}px Montserrat, system-ui, sans-serif`}")
rep('const F = "Montserrat", maxW = x1 - x0 - 64', 'const F = "Poppins", maxW = x1 - x0 - 64')
rep('const CHANNEL = {name: "Konnected Minds Podcast", yt: "@KonnectedMinds", ig: "@konnectedminds"};', 'const CHANNEL = {name: "Unbroken Podcast", yt: "@theunbrokenpodcast", ig: "@the.unbroken_podcast"};')   # CTA mock-ups   # the quote card's name chip

# ---------- drawing ----------
rep("function drawPhotoLayout(ctx, p, s, t){", """/* Unbroken frame: red border on the left, top and a footer, with the speech-bubble tail under the photo */
const FRAME_L = 29, FRAME_T = 25, FOOT = 148;
function drawFrame(ctx, s, t){
  ctx.save(); shadowOn(ctx, false);
  ctx.fillStyle = s.frameColor || UB_RED;
  ctx.fillRect(0, 0, FRAME_L, H); ctx.fillRect(0, 0, W, FRAME_T); ctx.fillRect(0, H - FOOT, W, FOOT);
  ctx.fillStyle = t.fade; ctx.beginPath();
  ctx.moveTo(162, H - FOOT - 1); ctx.lineTo(228, H - FOOT - 1); ctx.lineTo(228, H - FOOT + 66); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/* largest size (binary search) at which the text fits the width and line limit */
function fitRich(ctx, text, fam, weight, spec, s){
  const F = FAMS[fam] || FAMS.sans, sc = s.scale || 1;
  const lay = px => layoutRich(ctx, text, px / F.scale, weight, spec.lines ? spec.maxW : 1e5, spec.lh / F.lh * (s.lh || 1), fam, s.track, !!s.caps);
  const ok = L => Math.max(0, ...L.lines.map(l => l.w)) <= spec.maxW && (!spec.lines || L.lines.length <= spec.lines);
  let lo = Math.round(spec.min * sc), hi = Math.round(spec.max * sc);
  while (lo < hi){ const mid = Math.ceil((lo + hi) / 2); if (ok(lay(mid))) lo = mid; else hi = mid - 1; }
  return lo / F.scale;
}
function drawUbText(ctx, p, s, t, img){
  const bar = s.tpl === "bar", fam = s.font || "round";
  // the headline font: the Unbroken serif unless the slide picks another (Joseph, 2026-11-30)
  const hf = FAMS[s.headFont] ? s.headFont : "serif";
  const align = s.align === "left" ? "left" : "center";
  const left = s.frame ? FRAME_L + M : M;
  const x0 = align === "left" ? left : s.frame ? (FRAME_L + W) / 2 : W / 2;
  const hSpec = bar ? {max:230, min:90, maxW:922, lh:1.12} : {max:520, min:120, maxW:840, lh:.86};
  const sSpec = bar ? {max:120, min:60, maxW:820, lh:.93, lines:2} : {max:121, min:56, maxW:900, lh:1.1, lines:2};
  const color = s.textColor || "#FFFFFF", items = [];
  if (s.badge && (s.badgePos || "above") === "above") items.push({k:"badge", text:s.badge, fill:s.badgeColor || t.accent, gap:0});
  if (hasChip(s) && s.chipPos === "above") items.push({k:"chip", chip:s.chip, gap:22});
  if (s.headline) items.push({k:"rich", text:s.headline, size:fitRich(ctx, s.headline, hf, 700, hSpec, s), weight:700, maxW:1e5,
    lh:hSpec.lh / FAMS[hf].lh * (s.lh || 1), fam:hf, track:s.track, upper:!!s.caps, color, bar:bar ? (s.boxColor || t.box) : null, gap:28});
  if (s.sub) items.push({k:"rich", text:s.sub, size:fitRich(ctx, s.sub, fam, +s.weight || 700, sSpec, s), weight:+s.weight || 700, maxW:sSpec.maxW,
    lh:sSpec.lh / (FAMS[fam] || FAMS.sans).lh * (s.lh || 1), fam, track:s.track, upper:!!s.caps, color, gap: bar ? 30 : s.headline ? -6 : 0});
  if (!items.length) return;
  items[0].gap = 0;
  const total = stackHeight(ctx, items);
  const bottom = s.frame ? H - FOOT - (bar ? 50 : 88) : H - SAFE_B;
  const pos = s.textPos || (img ? "bottom" : "middle");
  const top = pos === "top" ? Math.max(M + 90, 170) + (s.frame ? 150 : 0) : pos === "middle" ? Math.max(170, (bottom + FRAME_T - total) / 2) : bottom - total;
  drawStack(ctx, items, top, align, x0, t, !!img);
}
/* a thick rounded bar under each headline line (Unbroken "bar" cover) */
function drawBars(ctx, L, y, align, x0, fill){
  ctx.save(); shadowOn(ctx, false); ctx.fillStyle = fill;
  L.lines.forEach(line => {
    const sx = align === "center" ? x0 - line.w/2 : x0, base = y + line.b;
    rr(ctx, sx - 14, base - L.size*.06, line.w + 28, L.size*.34, 10); ctx.fill();
  });
  ctx.restore();
}
function drawPhotoLayout(ctx, p, s, t){""")
rep("""    if (!fromTop) drawTopShade(ctx, s, t);
  }
  const items = textItems(s, t, s.isCover);""", """    if (!fromTop) drawTopShade(ctx, s, t);
  }
  if (isUb(s)) drawUbText(ctx, p, s, t, img);
  else {
  const items = textItems(s, t, s.isCover);""")
rep("""  drawStack(ctx, items, top, align, x0, t, !!img);
  if (hasChip(s) && s.chipPos !== "above"){""", """  drawStack(ctx, items, top, align, x0, t, !!img);
  }
  if (hasChip(s) && s.chipPos !== "above"){""")
rep("""        const passes = shadow ? (SHADOW > .85 ? 3 : SHADOW > .5 ? 2 : 1) : 1;""", """        if (it.bar) drawBars(ctx, it.L, y, align, x0, it.bar);
        const passes = shadow ? (SHADOW > .85 ? 3 : SHADOW > .5 ? 2 : 1) : 1;""")
rep("const sc = s.scale || 1, items = [{k:\"logo\", h:118, gap:0}];", "const sc = s.scale || 1, items = [{k:\"logo\", h:150, gap:0}];")
rep("""  SAFE_B = Math.max(160, M + 60);""", """  SAFE_B = Math.max(160, M + 60, s.frame ? FOOT + 60 : 0);""")
rep("""  ({split:drawSplitLayout, step:drawStepLayout, cta:drawCtaLayout, quiz:drawQuizLayout, trivia:drawTriviaLayout, dodont:drawDoDontLayout, paper:drawPaperLayout, chat:drawChatLayout}[s.layout] || drawPhotoLayout)(ctx, p, s, t);
  shadowOn(ctx, false);""", """  ({split:drawSplitLayout, step:drawStepLayout, cta:drawCtaLayout, quiz:drawQuizLayout, trivia:drawTriviaLayout, dodont:drawDoDontLayout, paper:drawPaperLayout, chat:drawChatLayout}[s.layout] || drawPhotoLayout)(ctx, p, s, t);
  shadowOn(ctx, false);
  if (s.frame) drawFrame(ctx, s, t);""")
rep("""  if (logoOn && LOGO.complete && LOGO.naturalWidth){ const lh = 58, lw = lh * LOGO.naturalWidth / LOGO.naturalHeight; ctx.drawImage(LIGHT.top ? inked(LOGO, LIGHT.top) : LOGO, W - M - lw, Math.max(53, M - 33) + TOP_NUDGE, lw, lh); }
  if (p.showCounter && !IS_REEL){ ctx.font = "700 24px Poppins, system-ui, sans-serif"; ctx.fillStyle = LIGHT.top ? hexA(LIGHT.top, .8) : "rgba(255,255,255,.88)"; spaced(ctx, `${pad2(i+1)} / ${pad2(n)}`, W - M, (logoOn ? 166 : 97) + TOP_NUDGE, 2, "right"); }""",
"""  const ubLogo = isUb(s) && s.layout === "photo";
  if (logoOn && LOGO.complete && LOGO.naturalWidth){
    // Unbroken covers keep the Figma spot (top left, 295 px wide); everything else gets the small top-right logo
    if (ubLogo){ const lw = 295, lh = lw * LOGO.naturalHeight / LOGO.naturalWidth; ctx.drawImage(LOGO, 141, s.hideLabel ? 130 : 172, lw, lh); } // drops below the pillar label when it shows
    else { const lh = 72, lw = lh * LOGO.naturalWidth / LOGO.naturalHeight; ctx.drawImage(LIGHT.top ? inked(LOGO, LIGHT.top) : LOGO, W - M - lw, Math.max(48, M - 40) + TOP_NUDGE, lw, lh); }
  }
  if (p.showCounter && !IS_REEL){ ctx.font = "700 24px Poppins, system-ui, sans-serif"; ctx.fillStyle = LIGHT.top ? hexA(LIGHT.top, .8) : "rgba(255,255,255,.88)"; spaced(ctx, `${pad2(i+1)} / ${pad2(n)}`, W - M, (logoOn && !ubLogo ? 172 : 97) + TOP_NUDGE, 2, "right"); }""")
rep("""  const lh = 58, lw = LOGO.naturalWidth ? lh * LOGO.naturalWidth / LOGO.naturalHeight : 0;
  return lw ? {x: W - M - lw, y: Math.max(53, M - 33) + TOP_NUDGE, w: lw, h: lh} : null;""",
"""  if (!LOGO.naturalWidth) return null;
  if (isUb(s) && s.layout === "photo"){ const lw = 295; return {x: 141, y: s.hideLabel ? 130 : 172, w: lw, h: lw * LOGO.naturalHeight / LOGO.naturalWidth}; }
  const lh = 72, lw = lh * LOGO.naturalWidth / LOGO.naturalHeight;
  return {x: W - M - lw, y: Math.max(48, M - 40) + TOP_NUDGE, w: lw, h: lh};""")
rep("drawSlide(ctx, p, Object.assign({}, s0, clone(T.look)), 0, 1); ctx.restore();",
    "drawSlide(ctx, p, Object.assign({}, s0, clone(T.look), {tpl: c.dataset.tpl}), 0, 1); ctx.restore();")

# ---------- inspector ----------
rep("""      <div class="tpl-grid">${Object.entries(REEL_TPLS).map(([k, T]) => `<button type="button" class="tpl${s.tpl === k ? " on" : ""}" data-act="tpl" data-v="${k}"><canvas width="216" height="288" data-tpl="${k}"></canvas><span>${T.name}</span></button>`).join("")}</div>""",
"""      ${[["Unbroken originals", true], ["More looks", false]].map(([h, ub]) => `<span class="help">${h}</span>
      <div class="tpl-grid${ub ? " two" : ""}">${Object.entries(REEL_TPLS).filter(([, T]) => !!T.ub === ub).map(([k, T]) => `<button type="button" class="tpl${s.tpl === k ? " on" : ""}" data-act="tpl" data-v="${k}"><canvas width="216" height="288" data-tpl="${k}"></canvas><span>${T.name}</span></button>`).join("")}</div>`).join("")}""")
rep("""    txt.push(field("Tag above the text", "tag", s.tag, {ph:"e.g. The turning point"}));
    txt.push(field(reel || s.isCover ? "Cover hook" : "Main text", "headline", s.headline, {area:true, count:true, fmt:true}));
    txt.push(field("Small line under it", "sub", s.sub, {area:true, rows:2, fmt:true}));""",
"""  } else if (isUb(s)){
    txt.push(field("Headline (serif, 1 or 2 words)", "headline", s.headline, {area:true, rows:2, fmt:true}));
    txt.push(field("Subline (Box puts a word on the red pill)", "sub", s.sub, {area:true, rows:2, count:true, fmt:true}));
  } else {
    txt.push(field("Tag above the text", "tag", s.tag, {ph:"e.g. The turning point"}));
    txt.push(field(reel || s.isCover ? "Cover hook" : "Main text", "headline", s.headline, {area:true, count:true, fmt:true}));
    txt.push(field("Small line under it", "sub", s.sub, {area:true, rows:2, fmt:true}));""")
# the "} else {" that opened the generic branch is now the isUb branch's predecessor; drop the duplicate opener
rep("""    if (!mock) txt.push(field("Handle", "handle", s.handle, {ph:"@konnectedminds"}));
  } else {
  } else if (isUb(s)){""", """    if (!mock) txt.push(field("Handle", "handle", s.handle, {ph:"@the.unbroken_podcast"}));
  } else if (isUb(s)){""")
rep('txt.push(field("Top label", "tag", s.tag, {ph:"e.g. Derrick"}));', 'txt.push(field("Top label", "tag", s.tag, {ph:"e.g. Host"}));')
rep("""    <div><span class="help">Font</span> ${seg("font", """, """    ${isUb(s) ? `<div><span class="help">Headline font</span> ${seg("headFont", Object.entries(FAMS).map(([k, F]) => [k, F.name]), FAMS[s.headFont] ? s.headFont : "serif")}</div>` : ""}
    <div><span class="help">${isUb(s) ? "Subline font" : "Font"}</span> ${seg("font", """)
frame_ui = """<label class="toggle"><input type="checkbox" data-k="frame" ${s.frame ? "checked" : ""}> Unbroken frame (red border and speech-bubble tail)</label>
      ${s.frame ? `<div class="swatches"><span class="help">Frame colour</span>
        ${BRAND.map(b => `<button type="button" class="sw${(s.frameColor || UB_RED).toUpperCase() === b.c ? " on" : ""}" style="--c:${b.c}" data-act="set-color" data-key="frameColor" data-c="${b.c === UB_RED ? "" : b.c}" aria-label="${b.n}" title="${b.n}"></button>`).join("")}
        <input type="color" data-k="frameColor" value="${esc(s.frameColor || UB_RED)}" aria-label="Custom frame colour"></div>` : ""}"""
rep("""      <label class="toggle"><input type="checkbox" data-k="showLogo" ${s.showLogo !== false ? "checked" : ""}> Show the logo (top right)</label>
    </section>`);""", """      <label class="toggle"><input type="checkbox" data-k="showLogo" ${s.showLogo !== false ? "checked" : ""}> Show the logo</label>
      """ + frame_ui + """
    </section>`);""")
rep("""  parts.push(`<section class="grp"><h3>Slide</h3>
    ${L === "photo" ? `<label class="toggle"><input type="checkbox" data-k="isCover" ${s.isCover ? "checked" : ""}> Cover slide (bigger hook)</label>` : ""}""",
"""  parts.push(`<section class="grp"><h3>Slide</h3>
    ${L === "photo" ? `<div><span class="help">Style</span> ${seg("tpl", [["", "Standard"], ["pill", "Unbroken pill"], ["bar", "Unbroken bar"]], isUb(s) ? s.tpl : "")}</div>` : ""}
    """ + frame_ui + """
    ${L === "photo" && !isUb(s) ? `<label class="toggle"><input type="checkbox" data-k="isCover" ${s.isCover ? "checked" : ""}> Cover slide (bigger hook)</label>` : ""}""")
rep("""${L === "photo" && s.isCover ? `<label class="toggle"><input type="checkbox" data-k="coverArrow\"""", """${L === "photo" && s.isCover && !isUb(s) ? `<label class="toggle"><input type="checkbox" data-k="coverArrow\"""")
rep("""> Show the logo (top right)</label>` : ""}""", """> Show the logo</label>` : ""}""")
# switching a carousel slide to an Unbroken style brings the frame along and hides the pillar pill (the logo sits top left)
rep("""      else s[key] = v;
      if (key === "layout" && v === "step\"""", """      else if (key === "tpl"){ s.tpl = v || null; if (v){ s.frame = true; s.hideLabel = true; s.isCover = true; } else { s.frame = false; s.hideLabel = false; } }
      else s[key] = v;
      if (key === "layout" && v === "step\"""")

# quote cards: Unbroken's chat-bubble design (photo frame with episode pill, words on white, red footer with a tail)
rep('const QUOTE_STYLE = "kmp", QUOTE_H = 1440;', 'const QUOTE_STYLE = "bubble", QUOTE_H = 1440;')
rep('<option value="reel">Reel cover · 1080 × 1440</option></select>', '<option value="reel">Reel cover · 1080 × 1440</option><option value="quote">Quote card · 1080 × 1440</option></select>')

open(sys.argv[2], "w", encoding="utf8").write(src)
print("patched", len(src))
