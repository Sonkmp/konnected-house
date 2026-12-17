// KMP plug-and-play carousel templates (1080x1440), modelled on Diary of a CEO, our own way.
// Settled with Joseph on 17 Dec 2026:
//   charcoal #181818 fades (bottom 35-45% only), white text, light blue #4ca4c6 as the only accent,
//   highlight box = white text on light blue (big title words only), Montserrat + Playfair Display Italic,
//   small white KMP logo on every slide, everything inside the safe area (only the swipe arrow sits below).
// Use:  const T = require('/Users/Apple/Desktop/KMP-Affinity/kmp-templates.js');
//       T.cover(i, {...}); T.conversation(i, {...}); T.story(i, {...}); T.last(i, {...});
// Text: wrap the accent phrase in *stars*: 'I was imprisoned because of *38 Ghana cedis*'.
const K = require('/Users/Apple/Desktop/KMP-Affinity/kmp-lib.js');
const { ShapeNodeDefinition } = require('/nodes.js');
const { ShapeArrow, ShapeArrowEndStyle } = require('/shapes.js');
const { Rectangle } = require('/geometry.js');

const IMG = '/Users/Apple/Desktop/KMP-Affinity/img/';
const W = 1080, H = 1440;
const SAFE = { l: 100, t: 70, r: 980, b: 1280 };
const TEXT_BOTTOM = 1215;                 // where bottom-anchored copy ends on photo slides
const C = { charcoal: '#181818', white: '#ffffff', blue: '#4ca4c6' };
const TYPE = {
    title:    { font: 'Montserrat', weight: 'ExtraBold', size: 112, leading: 1.0, tracking: -25, align: 'center' },
    head:     { font: 'Montserrat', weight: 'Bold', size: 54, leading: 1.16, tracking: -12, align: 'center' },
    sub:      { font: 'Montserrat', weight: 'Medium', size: 33, leading: 1.36, tracking: 0, align: 'center' },
    subtitle: { font: 'Montserrat', weight: 'Bold', size: 42, leading: 1.22, tracking: -8, align: 'center' },
    label:    { font: 'Montserrat', weight: 'Bold', size: 22, leading: 1.2, tracking: 200, align: 'center' },
    serif:    { font: 'Playfair Display', weight: 'Bold', italic: true },
};
const TEXT_SHADOW = { opacity: 0.35, radius: 18, offset: 2 };

// '*x*' -> light-blue run
function runs(str, base, alpha) {
    const out = [];
    String(str).split('*').forEach((t, i) => { if (t) out.push({ t, colour: i % 2 ? C.blue : (base || C.white), alpha: i % 2 ? 1 : alpha }); });
    return out;
}
const plain = s => String(s).replace(/\*/g, '');

function background(ai, colour) { return K.rect(ai, 0, 0, W, H, colour || C.charcoal, { name: 'Background' }); }
function photo(ai, p, x, y, w, h, name) {
    if (!p || !p.photo) return null;
    return K.placeImage(ai, IMG + p.photo, x, y, w, h, { focusX: p.focusX, focusY: p.focusY, scale: p.scale, grayscale: p.bw, name: name || 'Photo', enhance: p.enhance === false ? null : (p.enhance || true) });
}
// Soft charcoal fade, transparent at y to solid at y+h.
function fade(ai, y, h, name, strength) {
    const s = strength == null ? 1 : strength;
    return K.gradientRect(ai, 0, y, W, h, [
        { pos: 0, colour: C.charcoal, alpha: 0 },
        { pos: 0.45, colour: C.charcoal, alpha: 0.42 * s },
        { pos: 0.78, colour: C.charcoal, alpha: Math.min(1, 0.74 * s) },
        { pos: 1, colour: C.charcoal, alpha: Math.min(1, 0.9 * s) }], 'down', { name: name || 'Bottom fade' });
}
function logo(ai) { return K.placeLogo(ai, IMG + 'Group 59.png', SAFE.l, SAFE.t + 8, 180, { name: 'Logo' }); }
function swipeArrow(ai) {
    const ab = K.artboard(ai);
    const a = ShapeArrow.create();
    const e = a.leftEnd; e.style = ShapeArrowEndStyle.None; a.leftEnd = e;
    a.thickness = 0.13;
    const w = 84, h = 34;
    const n = K.addInside(ab.node, ShapeNodeDefinition.create(a, new Rectangle(ab.x + (W - w) / 2, ab.y + 1312, w, h), K.solid(C.white), null, null, null), 'shape');
    K.setName(n, 'Swipe arrow');
    return n;
}
// Smallest width that keeps the runs on one line.
function textWidth(ai, r, opts) {
    const one = K.measureText(ai, 4000, r, opts);
    let lo = 10, hi = 2000;
    while (hi - lo > 2) { const mid = (lo + hi) / 2; if (K.measureText(ai, mid, r, opts) <= one + 1) hi = mid; else lo = mid; }
    return hi;
}
// Text block anchored so its last line ends at `bottom`. Returns {top, node}.
function bottomText(ai, bottom, r, opts, name, x, w) {
    x = x == null ? SAFE.l : x; w = w || (SAFE.r - SAFE.l);
    const h = K.measureText(ai, w, r, opts);
    const node = K.text(ai, x, bottom - h, w, h + 4, r, Object.assign({ name }, opts));
    return { top: bottom - h, node, h };
}

// ---------- cover title ----------
// title: one line per '\n'. '_word_' = Playfair Display Bold Italic (bigger, for emphasis), '*words*' = light blue
// (or, with box: true, white words on a light-blue box). Lines are centred and stacked up from `bottom`.
// Each line shrinks on its own if it would run past the safe area.
const SERIF_SCALE = 1.42;
function titleRuns(line, size, box) {
    const out = [];
    for (const tok of String(line).split(/(\*[^*]+\*|_[^_]+_)/)) {
        if (!tok) continue;
        if (tok[0] === '_') out.push({ t: tok.slice(1, -1), colour: C.white, family: 'Playfair Display', weight: 'Bold', italic: true, size: Math.round(size * SERIF_SCALE), tracking: -10 });
        else if (tok[0] === '*') out.push({ t: tok.slice(1, -1), colour: box ? C.white : C.blue, size, boxed: !!box });
        else out.push({ t: tok, colour: C.white, size });
    }
    return out;
}
function titleBlock(ai, bottom, title, o) {
    o = o || {};
    const size = o.size || TYPE.title.size;
    const maxW = SAFE.r - SAFE.l;
    const lines = String(title).split('\n').map(l => l.trim()).filter(Boolean).reverse();   // bottom line first
    let y = bottom;
    lines.forEach((line, idx) => {
        let r = titleRuns(line, size, o.box);
        const boxed = r.length === 1 && r[0].boxed;
        const big = Math.max(...r.map(x => x.size));
        let opts = Object.assign({}, TYPE.title, { size: big, leading: 0.98 });
        let w = textWidth(ai, r, opts);
        const limit = boxed ? maxW - 2 * Math.round(size * 0.26) : maxW;
        if (w > limit) { const k = limit / w; r = r.map(x => Object.assign({}, x, { size: Math.floor(x.size * k) })); opts = Object.assign({}, opts, { size: Math.floor(big * k) }); w = textWidth(ai, r, opts); }
        const lineSize = opts.size;
        if (boxed) {
            const padX = Math.round(lineSize * 0.26), boxH = Math.round(lineSize * 1.12);
            const bw = w + 2 * padX, bx = (W - bw) / 2, by = y - boxH;
            K.rect(ai, bx, by, bw, boxH, C.blue, { radius: 6, name: 'Highlight box' });
            K.text(ai, bx, by + Math.round(lineSize * 0.125), bw, boxH, r, Object.assign({ name: 'Title (boxed)' }, opts, { leading: 1.0 }));
            y = by - Math.round(lineSize * 0.16);
        } else {
            const serif = r.some(x => x.family === 'Playfair Display');
            if (serif) y -= Math.round(size * 0.16);                  // room for the serif descenders (p, g, y)
            const h = K.measureText(ai, maxW, r, opts);
            const node = K.text(ai, SAFE.l, y - h, maxW, h + 4, r, Object.assign({ name: 'Title line ' + (lines.length - idx) }, opts));
            K.shadow(node, TEXT_SHADOW);
            y = y - h - Math.round(lineSize * (serif ? 0.02 : 0.06));
        }
    });
    return y;
}

// ---------- Template 1: Cover (bold title, accent in light blue, or a light-blue highlight box) ----------
// o: {photo, focusX, focusY, scale, bw, title, sub, box, fadeFrom}
function cover(ai, o) {
    K.clear(ai);
    background(ai);
    photo(ai, o, 0, 0, W, H);
    fade(ai, o.fadeFrom || Math.round(H * 0.55), H - (o.fadeFrom || Math.round(H * 0.55)));
    let bottom = TEXT_BOTTOM;
    if (o.sub) {
        const s = bottomText(ai, bottom, runs(o.sub, C.white, 0.85), TYPE.sub, 'Sub');
        K.shadow(s.node, TEXT_SHADOW);
        bottom = s.top - 26;
    }
    titleBlock(ai, bottom, o.title, { size: o.size, box: o.box });
    swipeArrow(ai);
    logo(ai);
}

// ---------- Template 2: Conversation (two stacked video stills with subtitles) ----------
// o: {top: {photo, focusX, focusY, scale, line, fade: 'strong'|'heavy'?}, bottom: {...}}
function conversation(ai, o) {
    K.clear(ai);
    background(ai);
    const gap = 6, fh = (H - gap) / 2;
    const frames = [{ p: o.top, y: 0, textBottom: fh - 44, name: 'top' }, { p: o.bottom, y: fh + gap, textBottom: TEXT_BOTTOM + 10, name: 'bottom' }];
    for (const f of frames) {
        photo(ai, f.p, 0, f.y, W, fh, 'Photo ' + f.name);
        const heavy = f.p && f.p.fade === 'heavy';      // for blue words over light clothes
        const strong = heavy || (f.p && f.p.fade === 'strong');   // darker fade where the line sits on white clothes or a bright wall
        const fadeTop = f.y + fh * (f.name === 'top' ? (strong ? 0.4 : 0.5) : (strong ? 0.3 : 0.38));
        K.gradientRect(ai, 0, fadeTop, W, f.y + fh - fadeTop, [
            { pos: 0, colour: C.charcoal, alpha: 0 }, { pos: 0.55, colour: C.charcoal, alpha: heavy ? 0.72 : strong ? 0.55 : 0.38 }, { pos: 1, colour: C.charcoal, alpha: heavy ? 0.92 : strong ? 0.88 : 0.68 }], 'down', { name: 'Frame fade ' + f.name });
        if (f.p && f.p.line) {
            const t = bottomText(ai, f.textBottom, runs(f.p.line), TYPE.subtitle, 'Subtitle ' + f.name, 120, 840);
            K.shadow(t.node, TEXT_SHADOW);
        }
    }
    if (o.logo) logo(ai);   // logo only on the first and last slide (Joseph, 17 Dec)
}

// ---------- Template 3: Story (one photo, one beat: headline + optional small line) ----------
// o: {photo, focusX, focusY, scale, bw, head, sub, fadeFrom}
function story(ai, o) {
    K.clear(ai);
    background(ai);
    photo(ai, o, 0, 0, W, H);
    const ff = o.fadeFrom || Math.round(H * 0.56);
    fade(ai, ff, H - ff);
    let bottom = TEXT_BOTTOM;
    if (o.sub) {
        const s = bottomText(ai, bottom, runs(o.sub, C.white, 0.85), TYPE.sub, 'Sub');
        K.shadow(s.node, TEXT_SHADOW);
        bottom = s.top - 26;
    }
    const t = bottomText(ai, bottom, runs(o.head), TYPE.head, 'Headline');
    K.shadow(t.node, TEXT_SHADOW);
    if (o.logo) logo(ai);   // logo only on the first and last slide (Joseph, 17 Dec)
}

// ---------- Template 4: Last slide (episode card + question CTA) ----------
// o: {photo, focusX, focusY, scale, episodeTitle, question, prompt}
function last(ai, o) {
    K.clear(ai);
    background(ai);
    const cx = SAFE.l, cy = 170, cw = SAFE.r - SAFE.l, ch = Math.round(cw * 9 / 16);
    K.placeImage(ai, IMG + o.photo, cx, cy, cw, ch, { focusX: o.focusX, focusY: o.focusY, scale: o.scale, cornerRadius: 28, name: 'Episode still', enhance: o.enhance === false ? null : (o.enhance || true) });
    K.rect(ai, cx, cy, cw, ch, C.charcoal, { radius: 28, fillAlpha: 0.18, name: 'Card shade' });
    const pr = 124, px = (W - pr) / 2, py = cy + (ch - pr) / 2;
    K.ellipse(ai, px, py, pr, pr, C.white, { name: 'Play button', shadow: { opacity: 0.35, radius: 24, offset: 6 } });
    K.text(ai, px + 8, py + 22, pr, pr, [{ t: '▶', colour: C.charcoal }], { font: 'Playfair Display', weight: 'Bold', size: 62, align: 'center', name: 'Play icon' });
    let y = cy + ch + 52;
    K.text(ai, SAFE.l, y, cw, 30, [{ t: 'FULL EPISODE ON YOUTUBE', colour: C.blue }], Object.assign({ name: 'Label' }, TYPE.label));
    y += 46;
    const et = [{ t: o.episodeTitle, colour: C.white, alpha: 0.85 }];
    const eOpts = Object.assign({}, TYPE.sub, { weight: 'SemiBold', size: 34 });
    const eh = K.measureText(ai, cw, et, eOpts);
    K.text(ai, SAFE.l, y, cw, eh + 4, et, Object.assign({ name: 'Episode title' }, eOpts));
    let bottom = TEXT_BOTTOM;
    if (o.prompt !== false) {
        const p = bottomText(ai, bottom, [{ t: o.prompt || 'Tell me in the comments', colour: C.white, alpha: 0.7 }], Object.assign({}, TYPE.sub, { weight: 'SemiBold', size: 30 }), 'Prompt');
        bottom = p.top - 28;
    }
    const qOpts = Object.assign({}, TYPE.title, { size: o.size || 68, leading: 1.08, tracking: -20 });
    bottomText(ai, bottom, runs(o.question), qOpts, 'Question');
    logo(ai);
}

// ---------- checks ----------
function safeGuide(ai) {
    const g = K.rect(ai, SAFE.l, SAFE.t, SAFE.r - SAFE.l, SAFE.b - SAFE.t, null, { stroke: { colour: '#ff3b3b', width: 2, alpha: 0.9, align: 'center' }, name: 'Safe area (guide, hidden)' });
    const d = K.doc();
    try { d.setDashPattern([8, 6], K.sel(g)); } catch (e) { }
    d.setVisible(false, K.sel(g));
    return g;
}
const SAFE_EXEMPT = /^(Background|Photo.*|Bottom fade|Frame fade.*|Swipe arrow|Safe area.*)$/;
function checkSafe(ai) {
    return K.layers(ai).filter(l => !SAFE_EXEMPT.test(l.name || '') && (l.x < SAFE.l - 1 || l.y < SAFE.t - 1 || l.x + l.w > SAFE.r + 1 || l.y + l.h > SAFE.b + 1))
        .map(l => ({ slide: ai + 1, name: l.name, x: Math.round(l.x), y: Math.round(l.y), r: Math.round(l.x + l.w), b: Math.round(l.y + l.h) }));
}

module.exports = { K, W, H, SAFE, C, TYPE, cover, conversation, story, last, safeGuide, checkSafe, runs, plain };
