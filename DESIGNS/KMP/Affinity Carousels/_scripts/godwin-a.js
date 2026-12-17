// BigGodwin Martey — "I was imprisoned because of 38 Ghana cedis" (KMP carousel, 9 slides, 1080x1350)
const K = require('/Users/Apple/Desktop/KMP-Affinity/kmp-lib.js');

const IMG = '/Users/Apple/Desktop/KMP-Affinity/img/';
const W = 1080, H = 1350, M = 84, N = 9;
const C = { navy: '#0a0d24', indigo: '#27274d', blue: '#2385a8', sky: '#4ca4c6', white: '#ffffff', paper: '#f3efe7' };

const HEAD = { font: 'Avenir Next', weight: 'Heavy', size: 62, leading: 1.1, tracking: -12 };
const SUB = { font: 'Avenir Next', weight: 'Medium', size: 33, leading: 1.36, tracking: 0 };

// "*word*" -> highlighted run
function runs(str, base, hi, hiWeight) {
    const out = [];
    str.split('*').forEach((t, i) => {
        if (!t) return;
        out.push(i % 2 ? { t, colour: hi, weight: hiWeight } : { t, colour: base.colour, alpha: base.alpha });
    });
    return out;
}

// Headline + sub stacked, bottom-anchored at `bottom`. Returns top y.
function block(ai, bottom, head, sub, o) {
    o = o || {};
    const x = o.x || M, w = o.w || W - 2 * M;
    const base = o.light ? { colour: C.navy } : { colour: C.white };
    const hi = o.hi || (o.light ? C.blue : C.sky);
    const hOpts = Object.assign({}, HEAD, o.head || {});
    const sOpts = Object.assign({}, SUB, o.sub || {});
    const hr = runs(head, base, hi);
    const sr = sub ? runs(sub, { colour: base.colour, alpha: o.light ? 0.72 : 0.82 }, hi, 'Demi Bold') : null;
    const sh = sr ? K.measureText(ai, w, sr, sOpts) : 0;
    const hh = K.measureText(ai, w, hr, hOpts);
    const gap = sr ? (o.gap || 26) : 0;
    const subTop = bottom - sh;
    const headTop = subTop - gap - hh;
    K.text(ai, x, headTop, w, hh + 4, hr, Object.assign({ name: 'Headline' }, hOpts));
    if (sr) K.text(ai, x, subTop, w, sh + 4, sr, Object.assign({ name: 'Sub' }, sOpts));
    if (o.bar !== false) K.rect(ai, x, headTop - 34, 56, 6, hi, { radius: 3, name: 'Accent bar' });
    return headTop;
}

// Logo, slide counter, progress bar.
function chrome(ai, o) {
    o = o || {};
    const light = !!o.light;
    K.placeLogo(ai, IMG + (light ? 'KMP logo - dark.png' : 'Group 59.png'), M, 76, 214, { name: 'Logo' });
    const num = String(ai + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    K.text(ai, W - M - 200, 78, 200, 40, num, { font: 'Avenir Next', weight: 'Demi Bold', size: 22, tracking: 120, align: 'right', colour: light ? C.navy : C.white, alpha: 0.7, name: 'Counter' });
    const gap = 8, segW = (W - 2 * M - gap * (N - 1)) / N, y = H - 62;
    for (let i = 0; i < N; i++) {
        const on = i <= ai;
        K.rect(ai, M + i * (segW + gap), y, segW, 6, on ? C.sky : (light ? C.navy : C.white), { radius: 3, fillAlpha: on ? 1 : (light ? 0.14 : 0.22), name: 'Progress ' + (i + 1) });
    }
}

function fadeBottom(ai, from, strength) {
    const s = strength || 1;
    K.gradientRect(ai, 0, from, W, H - from, [
        { pos: 0, colour: C.navy, alpha: 0 },
        { pos: 0.45, colour: C.navy, alpha: 0.78 * s },
        { pos: 0.75, colour: C.navy, alpha: 0.96 },
        { pos: 1, colour: C.navy, alpha: 1 }], 'down', { name: 'Bottom fade' });
}
function fadeTop(ai, h, a) {
    K.gradientRect(ai, 0, 0, W, h || 260, [{ pos: 0, colour: C.navy, alpha: a || 0.55 }, { pos: 1, colour: C.navy, alpha: 0 }], 'down', { name: 'Top fade' });
}

function pill(ai, x, y, label, o) {
    o = o || {};
    const size = o.size || 24;
    const tOpts = { font: 'Avenir Next', weight: 'Demi Bold', size, tracking: 20, colour: o.colour || C.white };
    const tw = estimateWidth(label, size) + (o.dot === false ? 0 : 26);
    const h = size + 30, w = tw + 48;
    K.rect(ai, x, y, w, h, o.fill || C.white, { radius: h / 2, fillAlpha: o.fillAlpha == null ? 0.12 : o.fillAlpha, stroke: o.stroke === false ? undefined : { colour: C.white, width: 1.5, alpha: 0.35 }, name: 'Pill' });
    let tx = x + 24;
    if (o.dot !== false) { K.ellipse(ai, tx, y + h / 2 - 7, 12, 12, o.dotColour || C.sky, { name: 'Pill dot' }); tx += 26; }
    K.text(ai, tx, y + (h - size * 1.3) / 2 + 2, tw + 40, size * 1.5, label, Object.assign({ name: 'Pill text' }, tOpts));
    return { w, h };
}
function estimateWidth(s, size) { return s.length * size * 0.49; }

const slides = [];

// 1 — Cover
slides[0] = (ai) => {
    K.rect(ai, 0, 0, W, H, C.navy, { name: 'Background' });
    K.placeImage(ai, IMG + 'shot-6.41-24.png', 0, 0, W, H, { focusX: 0.47, focusY: 0.3, scale: 1.22, name: 'Photo' });
    fadeTop(ai, 300, 0.6);
    K.gradientRect(ai, 0, 470, W, H - 470, [
        { pos: 0, colour: C.navy, alpha: 0 }, { pos: 0.38, colour: C.navy, alpha: 0.82 },
        { pos: 0.62, colour: C.navy, alpha: 0.97 }, { pos: 1, colour: C.navy, alpha: 1 }], 'down', { name: 'Bottom fade' });
    const top = block(ai, 1222, 'I was imprisoned\nbecause of\n*38 Ghana cedis*',
        'Ever had a setback that felt like the end?\nSwipe to see what I did.',
        { head: { size: 108, leading: 1.0, tracking: -30 }, sub: { size: 32 }, gap: 34, bar: false });
    pill(ai, M, top - 92, 'BigGodwin Martey  ·  Founder, Websoft Solutions');
    chrome(ai);
};

// 2 — the borrowed computer
slides[1] = (ai) => {
    K.rect(ai, 0, 0, W, H, C.navy, { name: 'Background' });
    K.placeImage(ai, IMG + 'DSC05368-53.jpg', 0, 0, W, H, { focusX: 0.27, focusY: 0.3, scale: 1.3, name: 'Photo' });
    fadeTop(ai);
    fadeBottom(ai, 560);
    block(ai, 1222, 'A power surge burnt out the computer I’d borrowed.',
        'I couldn’t pay 38 cedis to fix it, so the owner thought I wouldn’t return it and had me *arrested*.');
    chrome(ai);
};

// 3 — the cell (black and white)
slides[2] = (ai) => {
    K.rect(ai, 0, 0, W, H, C.navy, { name: 'Background' });
    K.placeImage(ai, IMG + 'DSC05367-52.jpg', 0, 0, W, H, { focusX: 0.42, focusY: 0.3, scale: 1.3, grayscale: true, name: 'Photo (B&W)' });
    K.rect(ai, 0, 0, W, H, C.navy, { fillAlpha: 0.22, name: 'Shade' });
    fadeTop(ai);
    fadeBottom(ai, 560);
    block(ai, 1222, 'Nobody came to bail me, so I *spent the weekend in a cell*.',
        'On Monday, a friend came and paid, and then I was released.');
    chrome(ai);
};

// 4 — nowhere to sleep (photo card on navy)
slides[3] = (ai) => {
    K.gradientRect(ai, 0, 0, W, H, [{ pos: 0, colour: C.indigo, alpha: 1 }, { pos: 1, colour: C.navy, alpha: 1 }], 'down', { name: 'Background' });
    K.placeImage(ai, IMG + 'DSC05277-3.jpg', M, 170, W - 2 * M, 640, { focusX: 0.55, focusY: 0.3, cornerRadius: 36, shadow: { opacity: 0.45, radius: 40, offset: 18 }, name: 'Photo card' });
    pill(ai, M + 28, 170 + 640 - 82, 'Koforidua  →  Accra', { fill: C.navy, fillAlpha: 0.7 });
    block(ai, 1222, 'Later, my company, Websoft, moved to Accra, and I had *nowhere to sleep*.',
        'So I travelled from Koforidua daily, got home after midnight, and woke at 4am.', { head: { size: 56 } });
    chrome(ai);
};

// 5 — UT Bank locks the office (typographic)
slides[4] = (ai) => {
    K.gradientRect(ai, 0, 0, W, H, [{ pos: 0, colour: C.navy, alpha: 1 }, { pos: 1, colour: C.indigo, alpha: 1 }], 'down', { name: 'Background' });
    K.text(ai, M - 10, 250, W - 2 * M + 40, 330, 'GH₵600', { font: 'Avenir Next', weight: 'Heavy', size: 212, tracking: -40, colour: C.sky, name: 'Big number' });
    K.text(ai, M, 520, W - 2 * M, 60, 'UNPAID LOAN  ·  UT BANK', { font: 'Avenir Next', weight: 'Demi Bold', size: 26, tracking: 260, colour: C.white, alpha: 0.6, name: 'Big number label' });
    // padlock
    const px = M + 40, py = 660;
    K.ellipse(ai, px - 40, py - 26, 236, 236, C.sky, { fillAlpha: 0.12, name: 'Lock glow' });
    K.rect(ai, px + 29, py, 98, 128, null, { radius: 49, stroke: { colour: C.white, width: 18, alpha: 0.95 }, name: 'Lock shackle' });
    K.rect(ai, px, py + 72, 156, 124, C.white, { radius: 22, name: 'Lock body' });
    K.ellipse(ai, px + 65, py + 112, 26, 26, C.indigo, { name: 'Keyhole' });
    K.rect(ai, px + 73, py + 130, 10, 34, C.indigo, { radius: 5, name: 'Keyhole slot' });
    block(ai, 1222, 'Then my company couldn’t repay a 600 cedi loan from UT Bank.',
        'So UT Bank locked my office, with my laptop *still inside*.');
    chrome(ai);
};

// 6 — went to the bank myself
slides[5] = (ai) => {
    K.rect(ai, 0, 0, W, H, C.navy, { name: 'Background' });
    K.placeImage(ai, IMG + 'DSC05325-32.jpg', 0, 0, W, H, { focusX: 0.62, focusY: 0.18, scale: 1.2, name: 'Photo' });
    fadeTop(ai);
    fadeBottom(ai, 600);
    block(ai, 1222, 'I never hide from people I owe, so I *went to the bank myself*.',
        'I borrowed a tie and offered to work free until they gave my office key back.');
    chrome(ai);
};

// 7 — key back (speech bubble)
slides[6] = (ai) => {
    K.rect(ai, 0, 0, W, H, C.navy, { name: 'Background' });
    K.placeImage(ai, IMG + 'DSC05293-13.jpg', 0, 0, W, H, { focusX: 0.5, focusY: 0.46, scale: 1.25, name: 'Photo' });
    fadeTop(ai);
    fadeBottom(ai, 760, 0.7);
    const bx = M, bw = W - 2 * M, bottom = 1200;
    const hr = runs('I told the manager my story, and UT Bank *gave me back my key*.', { colour: C.navy }, C.blue);
    const sr = runs('They gave me more time to pay, and later UT Bank became my client.', { colour: C.navy, alpha: 0.7 }, C.blue, 'Demi Bold');
    const pad = 52, iw = bw - 2 * pad;
    const hOpts = Object.assign({}, HEAD, { size: 54 }), sOpts = Object.assign({}, SUB, { size: 31 });
    const hh = K.measureText(ai, iw, hr, hOpts), sh = K.measureText(ai, iw, sr, sOpts);
    const bh = pad + hh + 22 + sh + pad, by = bottom - bh;
    K.rect(ai, bx, by, bw, bh, C.white, { radius: [40, 40, 40, 8], shadow: { opacity: 0.35, radius: 40, offset: 16 }, name: 'Speech bubble' });
    K.text(ai, bx + pad, by + pad, iw, hh + 4, hr, Object.assign({ name: 'Headline' }, hOpts));
    K.text(ai, bx + pad, by + pad + hh + 22, iw, sh + 4, sr, Object.assign({ name: 'Sub' }, sOpts));
    chrome(ai);
};

// 8 — the lesson (light quote card)
slides[7] = (ai) => {
    K.rect(ai, 0, 0, W, H, C.paper, { name: 'Background' });
    K.text(ai, M - 8, 280, 300, 260, '“', { font: 'Domaine Display', weight: 'Bold', size: 300, colour: C.sky, name: 'Quote mark' });
    const qr = runs('If you refuse to give up, your problem will *give up first*.', { colour: C.navy }, C.blue);
    const qo = Object.assign({}, HEAD, { size: 88, leading: 1.06, tracking: -24, name: 'Quote' });
    const qh = K.measureText(ai, W - 2 * M, qr, qo);
    const qy = 480;
    K.text(ai, M, qy, W - 2 * M, qh + 4, qr, qo);
    K.rect(ai, M, qy + qh + 44, 56, 6, C.sky, { radius: 3, name: 'Accent bar' });
    K.text(ai, M, qy + qh + 80, W - 2 * M, 140, 'That is how I kept going, and Websoft is still running today.',
        Object.assign({}, SUB, { size: 33, colour: C.navy, alpha: 0.72, name: 'Sub' }));
    // attribution
    const ay = qy + qh + 80 + 200;
    K.placeImage(ai, IMG + 'shot-6.41-24.png', M, ay, 132, 132, { ellipse: true, focusX: 0.458, focusY: 0.17, scale: 3, name: 'Avatar' });
    K.ellipse(ai, M - 6, ay - 6, 144, 144, null, { stroke: { colour: C.sky, width: 4 }, name: 'Avatar ring' });
    K.text(ai, M + 168, ay + 26, 600, 50, 'BigGodwin Martey', { font: 'Avenir Next', weight: 'Bold', size: 34, colour: C.navy, name: 'Name' });
    K.text(ai, M + 168, ay + 72, 600, 44, 'Founder, Websoft Solutions', { font: 'Avenir Next', weight: 'Medium', size: 26, colour: C.navy, alpha: 0.6, name: 'Title' });
    chrome(ai, { light: true });
};

// 9 — CTA
slides[8] = (ai) => {
    K.gradientRect(ai, 0, 0, W, H, [{ pos: 0, colour: C.indigo, alpha: 1 }, { pos: 0.7, colour: C.navy, alpha: 1 }], 'down', { name: 'Background' });
    const cx = M, cy = 180, cw = W - 2 * M, ch = Math.round(cw * 1626 / 2880 * 0.98);
    K.placeImage(ai, IMG + 'shot-6.40-43.png', cx, cy, cw, ch, { focusX: 0.3, focusY: 0.4, scale: 1.05, cornerRadius: 28, shadow: { opacity: 0.5, radius: 50, offset: 20 }, name: 'Video card' });
    K.rect(ai, cx, cy, cw, ch, null, { radius: 28, stroke: { colour: C.sky, width: 4, alpha: 0.9 }, name: 'Video card border' });
    K.ellipse(ai, cx + cw / 2 - 60, cy + ch / 2 - 60, 120, 120, C.white, { fillAlpha: 0.92, shadow: { opacity: 0.4, radius: 30, offset: 8 }, name: 'Play button' });
    K.text(ai, cx + cw / 2 - 26, cy + ch / 2 - 44, 80, 90, '▶', { font: 'Helvetica Neue', weight: 'Regular', size: 64, colour: C.navy, name: 'Play icon' });
    K.text(ai, cx, cy + ch + 34, cw, 40, 'FULL EPISODE ON YOUTUBE', { font: 'Avenir Next', weight: 'Demi Bold', size: 24, tracking: 220, colour: C.sky, name: 'Video label' });
    K.text(ai, cx, cy + ch + 78, cw, 100, 'Why People Who Grew Up POOR Destroy Their Own Success', { font: 'Avenir Next', weight: 'Demi Bold', size: 33, leading: 1.3, colour: C.white, alpha: 0.9, name: 'Video title' });
    block(ai, 1222, 'Would you have *given up* after one weekend in that cell?', null, { head: { size: 66 } });
    chrome(ai);
};

function build(i) {
    const ai = i;
    K.clear(ai);
    slides[i](ai);
    K.grain(ai, { intensity: 0.045 });
}

module.exports = { K, build, N, W, H };
