// Unbroken Podcast Media Kit 2026 — redesign.
// One layout spec drives both outputs: the .pptx (pptxgenjs) and an HTML preview rendered in Chrome for QA.
// Every word on the slides is the original deck's text, unchanged. Speaker notes are copied as they were.
// Usage: node build.js            -> Unbroken Podcast Media Kit 2026.pptx + preview/deck.html

const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const fa = { ...require("react-icons/fa6"), ...require("react-icons/pi") };
const sharp = require("sharp");

const OUT = "Unbroken Podcast Media Kit 2026.pptx";
const A = (f) => path.join(__dirname, "assets", f);
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, "src/notes.json"), "utf8"));

// ---------- design tokens ----------
const C = {
  ink: "0D0D0D", red: "C9060D", white: "FCFCFC", paper: "FFFFFF",
  cardD: "1A1A1A", lineD: "2E2E2E", mutedD: "B3B3B3",
  cardL: "F4F4F4", lineL: "E3E3E3", mutedL: "5C5C5C", track: "E6E6E6",
  redTint: "FBEBEC", redOnRed: "F6C7C9",
};
const SANS = "Poppins", SERIF = "Georgia";
const W = 13.333, H = 7.5, M = 0.67, R = W - 0.67, CW = R - M;
const TITLE_Y = 0.55, KICK_Y = 1.3;

// ---------- spec helpers ----------
// text runs: {t, s, c, b, i, f, cs}; paragraphs: {runs, align, ls, after, bullet}
const run = (t, o = {}) => ({ t, ...o });
const para = (runs, o = {}) => ({ runs: Array.isArray(runs) ? runs : [runs], ...o });
function text(x, y, w, h, paras, o = {}) {
  if (typeof paras === "string") paras = [para(run(paras))];
  else if (!Array.isArray(paras)) paras = [paras];
  else if (paras.length && paras[0].t !== undefined) paras = [para(paras)];
  return { k: "text", x, y, w, h, paras, valign: o.valign || "top", d: { s: 14, c: C.ink, f: SANS, ...o } };
}
const rect = (x, y, w, h, o = {}) => ({ k: "rect", x, y, w, h, ...o });
const oval = (x, y, w, h, o = {}) => ({ k: "oval", x, y, w, h, ...o });
const line = (x1, y1, x2, y2, o = {}) => ({ k: "line", x1, y1, x2, y2, ...o });
const img = (file, x, y, w, h, o = {}) => ({ k: "img", file, x, y, w, h, ...o });
const icon = (name, x, y, d, color) => ({ k: "icon", name, x, y, w: d, h: d, color });
const arc = (x, y, d, a1, a2, color, thick) => ({ k: "arc", x, y, w: d, h: d, a1, a2, color, thick });
const table = (x, y, colW, rows, o = {}) => ({ k: "table", x, y, colW, rows, ...o });

// icon inside a filled circle
function badge(name, x, y, d, bg, fg) {
  return [oval(x, y, d, d, { fill: bg }), icon(name, x + d * 0.27, y + d * 0.27, d * 0.46, fg)];
}

// ---------- shared slide furniture ----------
function base(dark) {
  return [rect(0, 0, W, H, { fill: dark ? C.ink : C.paper })];
}
// footer: logo bottom-left, page number inside the red speech-bubble mark bottom-right
function footer(n, dark, { logo = true } = {}) {
  const els = [];
  if (logo) els.push(img(dark ? "logo-light.png" : "logo-dark.png", M, 6.9, 0.72, 0.33));
  const mw = 0.5, mh = mw * 405 / 497, mx = R - mw, my = 6.86;
  els.push(img("mark.png", mx, my, mw, mh));
  els.push(text(mx, my + 0.015, mw, 0.24, para(run(n, { s: 9, b: true, c: dark ? C.white : C.ink }), { align: "center" }), { valign: "middle" }));
  return els;
}
function title(t, dark) {
  return text(M, TITLE_Y, CW, 0.72, para(run(t, { s: 34, b: true, c: dark ? C.white : C.ink }), { ls: 40 }), { valign: "middle" });
}
function kicker(t, dark, y = KICK_Y, w = CW) {
  return text(M, y, w, 0.38, para(run(t, { s: 14, c: dark ? C.mutedD : C.mutedL }), { ls: 18 }), { valign: "middle" });
}
function note(t, dark, y, h = 0.5) {
  return text(M, y, CW, h, para(run(t, { s: 11, c: dark ? C.mutedD : C.mutedL }), { ls: 15 }), { valign: "top" });
}
// number + label split on "  " (rank prefix styled red, keeps the original spacing)
function ranked(str, size, color, rankSize) {
  const i = str.indexOf("  ");
  return [run(str.slice(0, i), { s: rankSize || size, b: true, c: C.red }), run(str.slice(i), { s: size, b: true, c: color })];
}

// ---------- slides ----------
const S = [];

// 01 Cover
S.push([
  ...base(true),
  img("art.jpg", W - 7.5, 0, 7.5, 7.5),
  img("fade-left.png", W - 7.5, 0, 3.4, 7.5),
  text(M, 1.3, 6.3, 1.2, para(run("UNBROKEN", { s: 72, b: true, c: C.white, cs: 3 }), { ls: 80 }), { valign: "bottom" }),
  text(M + 0.04, 2.82, 6.0, 1.45, [
    para(run("Podcast with", { s: 30, i: true, f: SERIF, c: C.red }), { ls: 38 }),
    para(run("Richard Akita", { s: 42, b: true, c: C.white }), { ls: 52 }),
  ]),
  text(M + 0.04, 4.45, 6.2, 0.8, para(run("Real Conversations. Real Relationships. Real Growth.", { s: 16, c: C.mutedD }), { ls: 24 })),
  rect(M, 5.5, 4.75, 0.5, { fill: null, line: C.red, lineW: 1.25, r: 0.25 }),
  text(M, 5.5, 4.75, 0.5, para(run("MEDIA KIT 2026  |  KONNECTED HOUSE", { s: 11, b: true, c: C.white, cs: 2 }), { align: "center" }), { valign: "middle" }),
  text(M, 6.9, 0.6, 0.3, para(run("01", { s: 9, b: true, c: C.mutedD })), { valign: "middle" }),
]);

// 02 The show
{
  const px = 8.55, pw = W - px;
  const tags = [["Love and marriage", "FaHeart"], ["Heartbreak and healing", "FaHeartCrack"], ["Faith and family", "FaHandsPraying"], ["Personal growth", "FaSeedling"]];
  const els = [
    ...base(true),
    img("host-portrait.jpg", px, 0, pw, H),
    img("fade-left.png", px, 0, 1.6, H),
    img("fade-bottom.png", px, 3.6, pw, 3.9),
    text(M, 0.7, 5, 0.4, para(run("The show", { s: 15, b: true, c: C.red, cs: 1.5 })), { valign: "middle" }),
    text(M, 1.2, 7.6, 1.75, [
      para(run("Real conversations about", { s: 36, b: true, c: C.white }), { ls: 46 }),
      para(run("relationships and growth", { s: 40, i: true, f: SERIF, c: C.red }), { ls: 50 }),
    ]),
    text(M, 3.15, 7.2, 0.4, para(run("Hosted by Richard Akita", { s: 17, b: true, c: C.white })), { valign: "middle" }),
    text(M, 3.65, 7.2, 0.85, para(run("Unbroken creates space for honest stories about love, heartbreak, marriage, divorce, faith and rebuilding.", { s: 15, c: C.mutedD }), { ls: 23 })),
  ];
  // the original's two two-line text boxes, laid out as four tags
  tags.forEach(([t, ic], i) => {
    const x = M + (i % 2) * 3.7, y = 4.75 + Math.floor(i / 2) * 0.92;
    els.push(rect(x, y, 3.45, 0.72, { fill: C.cardD, r: 0.1 }));
    els.push(...badge(ic, x + 0.16, y + 0.14, 0.44, C.red, C.white));
    els.push(text(x + 0.76, y, 2.6, 0.72, para(run(t, { s: 14, b: true, c: C.white })), { valign: "middle" }));
  });
  els.push(...footer("02", true));
  S.push(els);
}

// 03 By the numbers
{
  const mw = 6.0, mh = mw * 405 / 497, mx = M - 0.05, my = 1.55;
  const cards = [["127,216", "Total audio listens", "FaHeadphones"], ["567,535", "YouTube views", "FaYoutube"], ["12,404", "Spotify streams", "FaSpotify"]];
  const els = [
    ...base(true), title("Unbroken by the numbers", true),
    img("mark.png", mx, my, mw, mh),
    text(mx + 0.75, my + 0.62, mw - 1.25, 1.15, para(run("707,155+", { s: 70, b: true, c: C.white }), { ls: 80 }), { valign: "middle" }),
    text(mx + 0.75, my + 1.82, mw - 1.25, 0.45, para(run("Reported cross-platform engagements", { s: 17, c: C.white })), { valign: "middle" }),
  ];
  const cx = 7.35, cw = R - cx, ch = 1.45;
  cards.forEach(([n, l, ic], i) => {
    const y = 1.6 + i * (ch + 0.3);
    els.push(rect(cx, y, cw, ch, { fill: C.cardD, r: 0.12 }));
    els.push(text(cx + 0.4, y + 0.22, 3.6, 0.62, para(run(n, { s: 34, b: true, c: C.white }), { ls: 40 }), { valign: "middle" }));
    els.push(text(cx + 0.4, y + 0.86, 3.6, 0.36, para(run(l, { s: 14, c: C.mutedD })), { valign: "middle" }));
    els.push(...badge(ic, cx + cw - 1.05, y + (ch - 0.66) / 2, 0.66, C.red, C.white));
  });
  els.push(...footer("03", true));
  S.push(els);
}

// 04 Audience since inception
{
  const els = [
    ...base(true), title("Audience since inception", true),
    text(M, 1.55, 7.4, 1.3, para(run("350,000+", { s: 88, b: true, c: C.red }), { ls: 96 }), { valign: "middle" }),
    text(M + 0.04, 2.9, 6.5, 0.45, para(run("Estimated combined reach", { s: 20, b: true, c: C.white })), { valign: "middle" }),
    rect(M, 3.5, 4.55, 0.46, { fill: C.cardD, r: 0.23 }),
    text(M, 3.5, 4.55, 0.46, para(run("20+ countries  |  4 major platforms", { s: 13, b: true, c: C.white }), { align: "center" }), { valign: "middle" }),
  ];
  const mw = 2.95, mh = mw * 405 / 497;
  els.push(img("mark.png", R - mw - 0.1, 1.5, mw, mh));
  els.push(icon("PiGlobeHemisphereEastLight", R - mw - 0.1 + mw * 0.3, 1.5 + mh * 0.06, mw * 0.4, C.white));
  const cards = [["48,499", "Unique streaming listeners", "FaHeadphones"], ["48,732", "Unique download listeners", "FaDownload"], ["~259,000", "YouTube unique viewers", "FaYoutube"]];
  const cw = (CW - 0.6) / 3;
  cards.forEach(([n, l, ic], i) => {
    const x = M + i * (cw + 0.3), y = 4.35, h = 1.6;
    els.push(rect(x, y, cw, h, { fill: C.cardD, r: 0.12 }));
    els.push(...badge(ic, x + cw - 0.82, y + 0.3, 0.5, C.red, C.white));
    els.push(text(x + 0.35, y + 0.28, cw - 1.3, 0.62, para(run(n, { s: 32, b: true, c: C.white }), { ls: 38 }), { valign: "middle" }));
    els.push(text(x + 0.35, y + 0.98, cw - 0.7, 0.36, para(run(l, { s: 14, c: C.mutedD })), { valign: "middle" }));
  });
  els.push(note("Source figures are unique within each platform. Cross-platform overlap and the 350,000+ estimate have not been verified.", true, 6.18, 0.4));
  els.push(...footer("04", true));
  S.push(els);
}

// 05 Our audience
{
  const els = [...base(false), title("Our audience", false)];
  const px = M, pw = 4.75, py = 1.6, ph = 4.6;
  els.push(rect(px, py, pw, ph, { fill: C.cardL, r: 0.14 }));
  const d = 2.05, dx = px + 0.35, dy = py + 0.35;
  els.push(arc(dx, dy, d, 270, 270 + 360 * 0.77, C.red, 0.2));
  els.push(arc(dx, dy, d, 270 + 360 * 0.77, 270 + 360, "CFCFCF", 0.2));
  els.push(text(dx, dy, d, d, para(run("77%", { s: 30, b: true, c: C.ink }), { align: "center" }), { valign: "middle" }));
  els.push(text(dx + d + 0.3, dy + 0.5, pw - d - 1.0, 0.62, para(run("Female audience", { s: 16, b: true, c: C.ink }), { ls: 20 }), { valign: "middle" }));
  els.push(oval(dx + d + 0.3, dy + 1.3, 0.14, 0.14, { fill: "CFCFCF" }));
  els.push(text(dx + d + 0.52, dy + 1.2, 1.6, 0.34, para(run("23% male", { s: 13, c: C.mutedL })), { valign: "middle" }));
  els.push(line(px + 0.35, py + 2.75, px + pw - 0.35, py + 2.75, { color: C.lineL, w: 1 }));
  els.push(text(px + 0.35, py + 2.88, 3.5, 0.8, para(run("18–45", { s: 46, b: true, c: C.red }), { ls: 54 }), { valign: "middle" }));
  els.push(text(px + 0.35, py + 3.72, pw - 0.7, 0.75, [
    para(run("Primary demographic:", { s: 14, c: C.mutedL }), { ls: 20 }),
    para(run("African and diaspora women", { s: 15, b: true, c: C.ink }), { ls: 21 }),
  ]));
  const rx = 5.85, rw = R - rx;
  els.push(text(rx, py, rw, 0.38, para(run("Top markets  |  engagements", { s: 14, b: true, c: C.red, cs: 0.5 })), { valign: "middle" }));
  const rows = [["Ghana", 154094, "154,094"], ["United States", 95270, "95,270"], ["United Kingdom", 52232, "52,232"], ["Nigeria", 46423, "46,423"], ["Kenya", 36745, "36,745"]];
  rows.forEach(([c, v, s], i) => {
    const y = 2.2 + i * 0.86;
    els.push(text(rx, y, 4, 0.36, para(run(c, { s: 16, b: true, c: C.ink })), { valign: "middle" }));
    els.push(text(R - 2.3, y, 2.3, 0.36, para(run(s, { s: 16, b: true, c: C.ink }), { align: "right" }), { valign: "middle" }));
    els.push(rect(rx, y + 0.46, rw, 0.13, { fill: C.track, r: 0.065 }));
    els.push(rect(rx, y + 0.46, Math.max(0.13, rw * v / 154094), 0.13, { fill: i === 0 ? C.red : C.ink, r: 0.065 }));
  });
  els.push(...footer("05", false));
  S.push(els);
}

// 06 A global audience
{
  const els = [...base(false), title("A global audience", false), kicker("Countries ranked 6–10  |  total engagements", false)];
  const rows = [["06  South Africa", 23144, "23,144"], ["07  Canada", 19127, "19,127"], ["08  Uganda", 15728, "15,728"], ["09  Pakistan", 9189, "9,189"], ["10  Zambia", 8030, "8,030"]];
  const bx = M + 4.0, bw = 5.75;
  rows.forEach(([c, v, s], i) => {
    const y = 2.0 + i * 0.9, h = 0.72;
    els.push(rect(M, y, CW, h, { fill: C.cardL, r: 0.1 }));
    els.push(text(M + 0.35, y, 3.5, h, para(ranked(c, 16, C.ink, 18)), { valign: "middle" }));
    els.push(rect(bx, y + h / 2 - 0.07, bw, 0.14, { fill: C.track, r: 0.07 }));
    els.push(rect(bx, y + h / 2 - 0.07, bw * v / 23144, 0.14, { fill: i === 0 ? C.red : C.ink, r: 0.07 }));
    els.push(text(R - 2.2, y, 1.9, h, para(run(s, { s: 18, b: true, c: C.ink }), { align: "right" }), { valign: "middle" }));
  });
  els.push(...footer("06", false));
  S.push(els);
}

// 07–08 Top-performing episodes
function episodes(n, kick, rows, max, closing) {
  const els = [...base(false), title("Top-performing episodes", false), kicker(kick, false)];
  rows.forEach(([t, v, s], i) => {
    const y = 2.0 + i * 0.8;
    els.push(text(M, y, 9.6, 0.42, para(ranked(t, 16, C.ink, 18)), { valign: "middle" }));
    els.push(text(R - 2.0, y, 2.0, 0.42, para(run(s, { s: 18, b: true, c: C.ink }), { align: "right" }), { valign: "middle" }));
    const tw = CW;
    els.push(rect(M, y + 0.52, tw, 0.08, { fill: C.track, r: 0.04 }));
    els.push(rect(M, y + 0.52, tw * v / max, 0.08, { fill: n === "07" && i === 0 ? C.red : C.ink, r: 0.04 }));
  });
  if (closing) els.push(text(M, 6.05, CW, 0.45, para(run(closing, { s: 17, i: true, f: SERIF, c: C.mutedL })), { valign: "middle" }));
  els.push(...footer(n, false));
  return els;
}
S.push(episodes("07", "Top five episodes  |  total engagements", [
  ["01  Marriage counsellor: when my wife earned more", 109381, "109,381"],
  ["02  Divorce lawyer: why wives leave “best husbands”", 94500, "94,500"],
  ["03  Dr Kelly Daniels: how men see women", 75770, "75,770"],
  ["04  Mama Cathy: when chemistry destroys marriages", 62494, "62,494"],
  ["05  30 years married: living together, but not knowing each other", 41215, "41,215"],
], 109381, "Conversations on marriage, relationships and personal growth connect across platforms."));
S.push(episodes("08", "Episodes 6–10  |  total engagements", [
  ["06  Divorced, then used the pain to build her dream life", 40030, "40,030"],
  ["07  The marriage advice that kept them together for 31 years", 38833, "38,833"],
  ["08  Sex therapist: 85% of married women have never had an orgasm", 27858, "27,858"],
  ["09  Your husband cheats and you are still told to submit?", 24639, "24,639"],
  ["10  Long-distance relationships: “He’s going to cheat”", 23884, "23,884"],
], 109381, null));

// 09 Where audiences listen
{
  const els = [...base(true), title("Where audiences listen", true), kicker("Reported share of cross-platform engagement", true)];
  const rows = [["YouTube", 78.9, "78.9%", C.red, "FaYoutube"], ["Apple Podcasts & RSS audio", 10.2, "10.2%", C.white, "FaPodcast"], ["Apple Podcasts HLS streaming", 9.1, "9.1%", "A6A6A6", "FaTowerBroadcast"], ["Spotify", 1.8, "1.8%", "6B6B6B", "FaSpotify"]];
  const d = 4.2, dx = M + 0.3, dy = 2.0;
  let a = 270; const tot = rows.reduce((s, r) => s + r[1], 0);
  rows.forEach((r) => { const sw = 360 * r[1] / tot; els.push(arc(dx, dy, d, a, a + sw, r[3], 0.24)); a += sw; });
  const mw = 1.35, mh = mw * 405 / 497;
  els.push(img("mark.png", dx + d / 2 - mw / 2, dy + d / 2 - mh / 2 + 0.12, mw, mh));
  const lx = 6.1, lw = R - lx;
  rows.forEach(([t, v, s, col, ic], i) => {
    const y = 2.05 + i * 1.07;
    els.push(oval(lx, y + 0.33, 0.24, 0.24, { fill: col, line: null, lineW: 0.75 }));
    els.push(text(lx + 0.5, y, 3.9, 0.9, para(run(t, { s: 17, b: true, c: C.white })), { valign: "middle" }));
    els.push(text(R - 2.2, y, 2.2, 0.9, para(run(s, { s: 32, b: true, c: i === 0 ? C.red : C.white }), { align: "right" }), { valign: "middle" }));
    if (i < rows.length - 1) els.push(line(lx, y + 1.0, R, y + 1.0, { color: C.lineD, w: 1 }));
  });
  els.push(...footer("09", true));
  S.push(els);
}

// 10 Monthly engagement
{
  const els = [...base(false), title("Monthly engagement", false), kicker("May–November 2026  |  November in progress", false)];
  const months = [["MAY", 109.0, "109.0k"], ["JUN", 99.3, "99.3k"], ["JUL", 63.8, "63.8k"], ["AUG", 57.8, "57.8k"], ["SEP", 189.4, "189.4k"], ["OCT", 72.8, "72.8k"], ["NOV*", 102.5, "102.5k"]];
  const base_y = 5.55, maxH = 3.05, pitch = CW / 7, bw = 1.02;
  els.push(line(M, base_y, R, base_y, { color: C.lineL, w: 1 }));
  months.forEach(([m, v, s], i) => {
    const cx = M + pitch * i + pitch / 2, h = maxH * v / 189.4, x = cx - bw / 2;
    const partial = m === "NOV*", peak = m === "SEP";
    els.push(rect(x, base_y - h, bw, h, { fill: partial ? "C4C4C4" : peak ? C.red : C.ink, r: 0.08 }));
    els.push(text(cx - 0.75, base_y - h - 0.45, 1.5, 0.38, para(run(s, { s: 16, b: true, c: peak ? C.red : C.ink }), { align: "center" }), { valign: "middle" }));
    els.push(text(cx - 0.75, base_y + 0.12, 1.5, 0.36, para(run(m, { s: 13, b: true, c: C.mutedL, cs: 1 }), { align: "center" }), { valign: "middle" }));
  });
  els.push(note("Source: Flightcast figures supplied by Unbroken. November is a partial month and is not directly comparable to completed months.", false, 6.2, 0.45));
  els.push(...footer("10", false));
  S.push(els);
}

// 11 Why partner with Unbroken
{
  const els = [...base(true), title("Why partner with Unbroken", true),
    text(M, KICK_Y, CW, 0.5, para(run("A video-first conversation with a global African audience", { s: 21, i: true, f: SERIF, c: C.red })), { valign: "middle" })];
  const cards = [["A focused audience", "Women interested in relationships, family and personal growth", "FaBullseye"], ["Video and audio", "Host-read placements and sponsorship across formats", "FaVideo"], ["Global connection", "Reach audiences in Ghana, the US, UK, Nigeria, Kenya and beyond", "FaEarthAfrica"], ["Relevant categories", "Beauty, finance, health, faith, family, travel and lifestyle", "FaTags"]];
  const cw = (CW - 0.3) / 2, ch = 1.72;
  cards.forEach(([t, d, ic], i) => {
    const x = M + (i % 2) * (cw + 0.3), y = 2.1 + Math.floor(i / 2) * (ch + 0.3);
    els.push(rect(x, y, cw, ch, { fill: C.cardD, r: 0.12 }));
    els.push(...badge(ic, x + 0.38, y + 0.38, 0.66, C.red, C.white));
    els.push(text(x + 1.3, y + 0.32, cw - 1.6, 0.45, para(run(t, { s: 18, b: true, c: C.white })), { valign: "middle" }));
    els.push(text(x + 1.3, y + 0.82, cw - 1.6, 0.66, para(run(d, { s: 14, c: C.mutedD }), { ls: 20 })));
  });
  els.push(note("Custom packages and campaign reporting are available. See the following pages for rates and booking terms.", true, 6.2, 0.4));
  els.push(...footer("11", true));
  S.push(els);
}

// tables: header row in ink, light zebra rows, hairline rules
function tbl(head, rows, o) {
  const H_ = head.map((t, j) => ({ t, head: true, align: (o.right || []).includes(j) ? "right" : "left" }));
  const B_ = rows.map((r, i) => r.map((t, j) => ({
    t, align: (o.right || []).includes(j) ? "right" : "left",
    b: (o.bold || []).includes(j), c: (o.redCol === j) ? C.red : C.ink, s: (o.big || []).includes(j) ? 16 : 14,
    fill: i % 2 ? "F7F7F7" : C.paper,
  })));
  return table(o.x, o.y, o.colW, [H_, ...B_], { rowH: o.rowH, headH: o.headH || 0.52 });
}

// 12 Advertising within an episode
S.push([
  ...base(false), title("Advertising within an episode", false),
  tbl(["Placement", "What your brand receives", "GHS"], [
    ["Opening host read", "30 seconds in the first 3 minutes", "2,000"],
    ["Mid-episode host read", "60–90 seconds at a natural break", "3,000"],
    ["Opening and mid-episode bundle", "Both host reads in the same episode", "4,500"],
    ["Integrated segment", "3–5 minutes within the conversation", "6,000"],
    ["Branded episode", "Brand theme, title, thumbnail, intro and outro", "12,000"],
    ["Episode presenting sponsor", "Intro, outro, logo, end screen and first link", "4,000"],
  ], { x: M, y: 1.6, colW: [4.2, 5.997, 1.8], right: [2], bold: [0, 2], big: [2], redCol: 2, rowH: 0.6 }),
  note("Every placement includes a tracked description link, pinned comment and the same placement in the audio episode. Prices in GHS, excluding VAT and statutory levies.", false, 6.1, 0.55),
  ...footer("12", false),
]);

// 13 Studio presence and social content
{
  const lw = 5.6, rx = M + lw + 0.6, rw = R - rx;
  S.push([
    ...base(false), title("Studio presence and social content", false),
    ...badge("FaMicrophone", M, 1.52, 0.5, C.red, C.white),
    text(M + 0.65, 1.52, lw - 0.65, 0.5, para(run("Studio presence", { s: 19, b: true, c: C.ink })), { valign: "middle" }),
    tbl(["Placement", "GHS"], [["Product, one episode", "1,200"], ["Product, one month", "4,000"], ["Set branding, one month", "6,000"]],
      { x: M, y: 2.25, colW: [lw - 1.6, 1.6], right: [1], bold: [0, 1], big: [1], redCol: 1, rowH: 0.72, headH: 0.48 }),
    rect(M, 5.12, lw, 0.85, { fill: C.cardL, r: 0.12 }),
    text(M + 0.3, 5.12, lw - 0.6, 0.85, [
      para(run("Monthly presence covers all episodes", { s: 15, i: true, f: SERIF, c: C.mutedL }), { ls: 21 }),
      para(run("and reels released in that month.", { s: 15, i: true, f: SERIF, c: C.mutedL }), { ls: 21 }),
    ]),
    ...badge("FaMobileScreen", rx, 1.52, 0.5, C.red, C.white),
    text(rx + 0.65, 1.52, rw - 0.65, 0.5, para(run("Short-form and social", { s: 19, b: true, c: C.ink })), { valign: "middle" }),
    tbl(["Placement", "GHS"], [["5 sponsored reels", "1,800"], ["10 sponsored reels", "3,000"], ["Dedicated social post", "800"], ["3-frame story set", "350"], ["YouTube community post", "400"], ["Custom host reel, 30–60 sec", "2,500"]],
      { x: rx, y: 2.25, colW: [rw - 1.6, 1.6], right: [1], bold: [0, 1], big: [1], redCol: 1, rowH: 0.54, headH: 0.48 }),
    note("Sponsored reels come from one episode. The five-reel offer covers YouTube Shorts, Instagram, TikTok and Facebook. All prices in GHS, excluding VAT and statutory levies.", false, 6.2, 0.5),
    ...footer("13", false),
  ]);
}

// 14 Sponsorship packages
{
  const els = [...base(true), title("Sponsorship packages", true)];
  const P = [
    ["Launch", "GHS 8,000", "4 weeks", ["2 mid-episode adverts", "5 sponsored reels", "2 dedicated social posts", "Tracked links", "28-day report"]],
    ["Quarterly Partner", "GHS 28,500", "12 weeks", ["6 mid-episode adverts", "Product placement for 3 months", "10 sponsored reels", "3 dedicated social posts", "Monthly reporting", "Campaign manager"]],
    ["Annual Anchor", "GHS 102,000", "12 months", ["24 mid-episode adverts", "Product placement all year", "20 sponsored reels", "12 dedicated social posts", "Category exclusivity", "Quarterly reviews"]],
  ];
  const cw = (CW - 0.6) / 3, cy = 1.6, ch = 4.45;
  P.forEach(([n, p, d, f], i) => {
    const x = M + i * (cw + 0.3), hot = i === 1;
    els.push(rect(x, hot ? cy - 0.12 : cy, cw, hot ? ch + 0.12 : ch, { fill: hot ? C.red : C.cardD, r: 0.14 }));
    els.push(text(x + 0.35, cy + 0.3, cw - 0.7, 0.42, para(run(n, { s: 18, b: true, c: C.white })), { valign: "middle" }));
    els.push(text(x + 0.35, cy + 0.78, cw - 0.7, 0.66, para(run(p, { s: 30, b: true, c: C.white }), { ls: 36 }), { valign: "middle" }));
    els.push(text(x + 0.35, cy + 1.46, cw - 0.7, 0.34, para(run(d, { s: 14, c: hot ? C.redOnRed : C.mutedD })), { valign: "middle" }));
    els.push(line(x + 0.35, cy + 1.98, x + cw - 0.35, cy + 1.98, { color: hot ? "E05A5F" : C.lineD, w: 1 }));
    els.push(text(x + 0.35, cy + 2.15, cw - 0.6, 2.25, f.map((t) => para(run(t, { s: 13, c: C.white }), { ls: 17, after: 7, bullet: true }))));
  });
  els.push(note("Rates remain fixed for the booked term. Annual Anchor offers one brand per category. All prices exclude VAT and statutory levies.", true, 6.35, 0.4));
  els.push(...footer("14", true));
  S.push(els);
}

// 15 Bespoke partnerships
S.push([
  ...base(false), title("Bespoke partnerships", false),
  tbl(["Offer", "Scope", "Starting price"], [
    ["Branded mini-series", "3–6 episodes around a brand theme, with series artwork", "GHS 30,000"],
    ["Couples or audience event", "A live conversation at your venue, recorded as a sponsored episode", "GHS 20,000"],
    ["Host appearance", "Richard Akita speaking, hosting or moderating, with recording rights", "GHS 10,000"],
    ["Production for brands", "Konnected House studio and crew for your own podcast or video", "Project quote"],
  ], { x: M, y: 1.6, colW: [3.3, 6.297, 2.4], right: [2], bold: [0, 2], big: [2], redCol: 2, rowH: 0.74 }),
  rect(M, 5.38, CW, 0.72, { fill: C.redTint, r: 0.12 }),
  ...badge("FaLightbulb", M + 0.2, 5.51, 0.46, C.red, C.white),
  text(M + 0.85, 5.38, CW - 1.1, 0.72, para(run("Series themes can include money in marriage, buying a first home or family health.", { s: 16, i: true, f: SERIF, c: C.ink })), { valign: "middle" }),
  note("Final scope determines the quote. All starting prices in GHS, excluding VAT and statutory levies.", false, 6.3, 0.4),
  ...footer("15", false),
]);

// 16 Booking and campaign delivery
{
  const els = [...base(true), title("Booking and campaign delivery", true)];
  const steps = [["01", "Brief and proposal", "Share your objective, audience and dates. We recommend placements and send a proposal within 48 hours.", "FaFileLines"],
    ["02", "Order and script", "A signed order and 50% deposit reserve the slots. You review the script within 5 working days, with one round of changes.", "FaFileSignature"],
    ["03", "Record and release", "We record the placement and share a preview for factual corrections. Live links and a share kit follow within an hour of release.", "FaMicrophone"],
    ["04", "Performance reporting", "Reports at 7 and 28 days cover views, placement retention, tracked clicks and screenshots.", "FaChartLine"]];
  const cw = (CW - 0.9) / 4, mw = 1.05, mh = mw * 405 / 497;
  steps.forEach(([n, t, d], i) => {
    const x = M + i * (cw + 0.3);
    els.push(img("mark.png", x, 1.6, mw, mh));
    els.push(text(x + 0.05, 1.6 + mh * 0.07, mw - 0.1, mh * 0.5, para(run(n, { s: 22, b: true, c: C.white }), { align: "center" }), { valign: "middle" }));
    if (i < 3) els.push(line(x + mw + 0.2, 1.6 + mh * 0.32, x + cw + 0.3 - 0.2, 1.6 + mh * 0.32, { color: C.red, w: 1.5, dash: "dash" }));
    els.push(rect(x, 2.75, cw, 3.65, { fill: C.cardD, r: 0.12 }));
    els.push(text(x + 0.3, 2.98, cw - 0.6, 0.72, para(run(t, { s: 18, b: true, c: C.white }), { ls: 23 }), { valign: "top" }));
    els.push(text(x + 0.3, 3.78, cw - 0.6, 2.45, para(run(d, { s: 14, c: C.mutedD }), { ls: 21 })));
  });
  els.push(...footer("16", true));
  S.push(els);
}

// 17 Booking terms
S.push([
  ...base(false), title("Booking terms", false),
  tbl(["Term", "Arrangement"], [
    ["Lead time", "3 weeks for placements. 6 weeks for branded episodes and mini-series."],
    ["Payment", "50% on signing. Balance within 30 days of the first release. Annual packages may pay quarterly in advance."],
    ["Approval", "Script approval within 5 working days. Silence after 5 days counts as approval. One round of changes is included."],
    ["Cancellation", "More than 14 days before recording: deposit becomes 6-month credit. Within 14 days: deposit forfeited. After recording: full fee."],
    ["Rate review", "Quarterly review for new bookings. Signed bookings retain their rates for the agreed term."],
  ], { x: M, y: 1.6, colW: [2.7, 9.297], bold: [0], rowH: 0.76 }),
  note("Rates in GHS, excluding VAT and statutory levies. Valid until 31 March 2027. Final written orders confirm the scope and schedule.", false, 6.2, 0.4),
  ...footer("17", false),
]);

// 18 Discounts and content rights
S.push([
  ...base(false), title("Discounts and content rights", false),
  tbl(["Item", "Arrangement"], [
    ["Volume discount", "3–5 episodes: 10% off in-episode rates. 6 or more: 15% off."],
    ["Category exclusivity", "Add 25% of the booked value for no competing brand in your category during the contract. Annual Anchor includes exclusivity."],
    ["Brand clip usage", "Add 30% of the placement rate for 6 months of use on your channels and in adverts."],
    ["Custom branded reel", "GHS 2,500 includes a 30–60-second host reel on show channels and 6 months of usage rights."],
    ["Content ownership", "The show owns placement content. Brand use of placement clips requires the usage-rights add-on."],
  ], { x: M, y: 1.6, colW: [2.7, 9.297], bold: [0], rowH: 0.76 }),
  note("The show retains editorial control. Brands approve their messages. Paid placements carry a paid-promotion disclosure.", false, 6.2, 0.4),
  ...footer("18", false),
]);

// 19 Reporting and delivery commitments
{
  const mw = 5.4, mh = mw * 405 / 497, mx = M - 0.05, my = 1.6;
  const rx = 6.75, rw = R - rx;
  S.push([
    ...base(true), title("Reporting and delivery commitments", true),
    img("mark.png", mx, my, mw, mh),
    text(mx + 0.72, my + 0.55, mw - 1.2, 0.8, para(run("7 and 28 days", { s: 40, b: true, c: C.white }), { ls: 48 }), { valign: "middle" }),
    text(mx + 0.72, my + 1.37, mw - 1.1, 0.8, para(run("Views, retention through your placement, tracked clicks and screenshots", { s: 15, c: C.mutedD }), { ls: 21 })),
    rect(rx, 1.6, rw, 2.85, { fill: C.cardD, r: 0.12 }),
    ...badge("FaChartLine", rx + 0.35, 1.92, 0.58, C.red, C.white),
    text(rx + 1.15, 1.92, rw - 1.5, 0.58, para(run("Episode performance", { s: 18, b: true, c: C.white })), { valign: "middle" }),
    text(rx + 0.35, 2.7, rw - 0.7, 1.6, para(run("We report actual results and do not guarantee views. If an episode is more than 50% below the show’s rolling 10-episode median at 28 days, we offer a replacement placement in a later episode.", { s: 14, c: C.mutedD }), { ls: 21 })),
    rect(rx, 4.75, rw, 1.75, { fill: C.cardD, r: 0.12 }),
    ...badge("FaRotate", rx + 0.35, 5.0, 0.58, C.red, C.white),
    text(rx + 1.15, 4.9, rw - 1.5, 1.45, para(run("If we miss a placement through our error, we rerun it in the next available episode at no cost.", { s: 16, b: true, c: C.white }), { ls: 23 }), { valign: "middle" }),
    ...footer("19", true),
  ]);
}

// 20 Contact
{
  const px = 8.55, pw = W - px;
  const els = [
    ...base(true),
    img("host-portrait-2.jpg", px, 0, pw, H),
    img("fade-left.png", px, 0, 1.6, H),
    img("fade-bottom.png", px, 3.6, pw, 3.9),
    text(M, 0.7, 7, 0.4, para(run("Unbroken partnerships", { s: 16, b: true, c: C.red, cs: 1.5 })), { valign: "middle" }),
    text(M, 1.2, 7.7, 1.75, [
      para(run("Share your brand objective,", { s: 36, b: true, c: C.white }), { ls: 46 }),
      para(run("budget and preferred dates.", { s: 40, i: true, f: SERIF, c: C.red }), { ls: 50 }),
    ]),
  ];
  const rows = [["Bentuma Arthur", "FaUser", 20, true], ["Bentuma@konnectedhouse.com", "FaEnvelope", 17, false], ["Instagram  @the.unbroken_podcast", "FaInstagram", 17, false], ["+233 248 35 4245", "FaPhone", 17, false]];
  rows.forEach(([t, ic, s, b], i) => {
    const y = 3.45 + i * 0.7;
    els.push(...badge(ic, M, y, 0.48, i === 0 ? C.red : C.cardD, C.white));
    els.push(text(M + 0.7, y, 6.8, 0.48, para(run(t, { s, b, c: C.white })), { valign: "middle" }));
  });
  els.push(...footer("20", true));
  S.push(els);
}

// ---------- icons ----------
const iconCache = {};
async function iconPng(name, color) {
  const key = name + color;
  if (!iconCache[key]) {
    const svg = renderToStaticMarkup(React.createElement(fa[name], { color: "#" + color, size: 256 }));
    const buf = await sharp(Buffer.from(svg)).resize(256, 256, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    iconCache[key] = "image/png;base64," + buf.toString("base64");
  }
  return iconCache[key];
}

// ---------- PPTX writer ----------
async function writePptx() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = "Unbroken Podcast Media Kit 2026";
  pres.company = "Konnected House";
  pres.theme = { headFontFace: SANS, bodyFontFace: SANS };
  for (let si = 0; si < S.length; si++) {
    const slide = pres.addSlide();
    for (const e of S[si]) {
      if (e.k === "rect") {
        const shape = e.r ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE;
        const o = { x: e.x, y: e.y, w: e.w, h: e.h, line: e.line ? { color: e.line, width: e.lineW || 1, dashType: e.dash || "solid" } : { type: "none" } };
        o.fill = e.fill ? { color: e.fill } : { type: "none" };
        if (e.r) o.rectRadius = Math.min(e.r, Math.min(e.w, e.h) / 2); // inches
        slide.addShape(shape, o);
      } else if (e.k === "oval") {
        slide.addShape(pres.shapes.OVAL, { x: e.x, y: e.y, w: e.w, h: e.h, fill: { color: e.fill }, line: e.line ? { color: e.line, width: e.lineW || 1 } : { type: "none" } });
      } else if (e.k === "line") {
        slide.addShape(pres.shapes.LINE, { x: e.x1, y: e.y1, w: e.x2 - e.x1 || 0, h: e.y2 - e.y1 || 0, line: { color: e.color, width: e.w || 1, dashType: e.dash || "solid" } });
      } else if (e.k === "arc") {
        slide.addShape(pres.shapes.BLOCK_ARC, { x: e.x, y: e.y, w: e.w, h: e.h, fill: { color: e.color }, line: { type: "none" }, angleRange: [e.a1 % 360, e.a2 % 360 === e.a1 % 360 ? (e.a2 - 0.01) % 360 : e.a2 % 360], arcThicknessRatio: e.thick });
      } else if (e.k === "img") {
        slide.addImage({ path: A(e.file), x: e.x, y: e.y, w: e.w, h: e.h });
      } else if (e.k === "icon") {
        slide.addImage({ data: await iconPng(e.name, e.color), x: e.x, y: e.y, w: e.w, h: e.h });
      } else if (e.k === "text") {
        const runs = [];
        e.paras.forEach((p, pi) => {
          p.runs.forEach((r, ri) => {
            const o = {
              fontFace: r.f || e.d.f, fontSize: r.s || e.d.s, color: r.c || e.d.c, bold: !!r.b, italic: !!r.i,
              align: p.align || "left",
            };
            if (r.cs) o.charSpacing = r.cs;
            if (p.ls) o.lineSpacing = p.ls;
            if (p.after) o.paraSpaceAfter = p.after;
            if (p.bullet) o.bullet = { code: "2713", indent: 20 };
            if (ri === p.runs.length - 1 && pi < e.paras.length - 1) o.breakLine = true;
            runs.push({ text: r.t, options: o });
          });
        });
        slide.addText(runs, { x: e.x, y: e.y, w: e.w, h: e.h, margin: 0, valign: e.valign, isTextBox: true, fit: "none", wrap: true });
      } else if (e.k === "table") {
        const rows = e.rows.map((r, ri) => r.map((c) => ({
          text: c.t,
          options: c.head
            ? { bold: true, color: C.white, fill: { color: C.ink }, fontSize: 12, fontFace: SANS, align: c.align, valign: "middle", charSpacing: 0.5 }
            : { bold: !!c.b, color: c.c, fill: { color: c.fill }, fontSize: c.s, fontFace: SANS, align: c.align, valign: "middle" },
        })));
        slide.addTable(rows, {
          x: e.x, y: e.y, w: e.colW.reduce((a, b) => a + b, 0), colW: e.colW,
          rowH: [e.headH, ...Array(e.rows.length - 1).fill(e.rowH)],
          margin: [0.08, 0.22, 0.08, 0.22],
          border: [{ type: "none" }, { type: "none" }, { pt: 0.75, color: C.lineL }, { type: "none" }],
          autoPage: false,
        });
      }
    }
    if (NOTES[si]) slide.addNotes(NOTES[si]);
  }
  await pres.writeFile({ fileName: path.join(__dirname, OUT) });
}

// ---------- HTML preview (same spec) ----------
async function writeHtml() {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/  /g, " &nbsp;");
  const inch = (v) => `${v}in`;
  let html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:13.333in 7.5in;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{background:#888}.s{position:relative;width:13.333in;height:7.5in;overflow:hidden;page-break-after:always;background:#fff}
.e{position:absolute}.t{display:flex;flex-direction:column;overflow:visible}.t p{white-space:pre-wrap;word-wrap:break-word}
.bul{padding-left:20pt;text-indent:-20pt}.bul::before{content:"\\2713";display:inline-block;width:20pt;text-indent:0}
table{border-collapse:collapse;table-layout:fixed;font-family:Poppins}td{padding:0.08in 0.22in;border-bottom:0.75pt solid #${C.lineL};vertical-align:middle;line-height:1.5}
</style></head><body>`;
  for (let si = 0; si < S.length; si++) {
    html += `<div class="s" data-n="${si + 1}">`;
    for (const e of S[si]) {
      const pos = `left:${inch(e.x)};top:${inch(e.y)};width:${inch(e.w)};height:${inch(e.h)}`;
      if (e.k === "rect") {
        const rad = e.r ? `border-radius:${inch(Math.min(e.r, Math.min(e.w, e.h) / 2))}` : "";
        const bd = e.line ? `border:${e.lineW || 1}pt ${e.dash ? "dashed" : "solid"} #${e.line}` : "";
        html += `<div class="e" style="${pos};background:${e.fill ? "#" + e.fill : "transparent"};${rad};${bd}"></div>`;
      } else if (e.k === "oval") {
        html += `<div class="e" style="${pos};background:#${e.fill};border-radius:50%;${e.line ? `border:${e.lineW}pt solid #${e.line}` : ""}"></div>`;
      } else if (e.k === "line") {
        const x = Math.min(e.x1, e.x2), y = Math.min(e.y1, e.y2), w = Math.abs(e.x2 - e.x1), h = Math.abs(e.y2 - e.y1);
        html += `<div class="e" style="left:${inch(x)};top:${inch(y)};width:${inch(w || 0.001)};height:${inch(h || 0.001)};border-top:${e.w}pt ${e.dash ? "dashed" : "solid"} #${e.color}"></div>`;
      } else if (e.k === "arc") {
        const r = e.w / 2, ri = r * (1 - e.thick * 2 * 0.5 * 2 / 2 * 1), rr = r - e.w * e.thick / 2;
        const pt = (a, rad) => [r + rad * Math.cos(a * Math.PI / 180), r + rad * Math.sin(a * Math.PI / 180)];
        const a2 = e.a2 - e.a1 >= 360 ? e.a1 + 359.99 : e.a2, large = a2 - e.a1 > 180 ? 1 : 0;
        const [x1, y1] = pt(e.a1, r), [x2, y2] = pt(a2, r), [x3, y3] = pt(a2, rr), [x4, y4] = pt(e.a1, rr);
        html += `<svg class="e" style="${pos}" viewBox="0 0 ${e.w} ${e.h}"><path fill="#${e.color}" d="M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${rr} ${rr} 0 ${large} 0 ${x4} ${y4} Z"/></svg>`;
      } else if (e.k === "img") {
        html += `<img class="e" style="${pos}" src="../assets/${e.file}">`;
      } else if (e.k === "icon") {
        html += `<img class="e" style="${pos}" src="data:${await iconPng(e.name, e.color)}">`;
      } else if (e.k === "text") {
        const jc = { top: "flex-start", middle: "center", bottom: "flex-end" }[e.valign];
        html += `<div class="e t" data-check="1" style="${pos};justify-content:${jc}">`;
        for (const p of e.paras) {
          const fs0 = p.runs[0].s || e.d.s;
          const lh = p.ls ? `${p.ls}pt` : `${(fs0 * 1.5).toFixed(1)}pt`;
          html += `<p class="${p.bullet ? "bul" : ""}" style="text-align:${p.align || "left"};line-height:${lh};margin-bottom:${p.after || 0}pt;color:#${p.runs[0].c || e.d.c};font-family:'${p.runs[0].f || e.d.f}';font-size:${fs0}pt">`;
          for (const r of p.runs) {
            html += `<span style="font-family:'${r.f || e.d.f}';font-size:${r.s || e.d.s}pt;color:#${r.c || e.d.c};font-weight:${r.b ? 700 : 400};font-style:${r.i ? "italic" : "normal"};letter-spacing:${r.cs || 0}pt">${esc(r.t)}</span>`;
          }
          html += `</p>`;
        }
        html += `</div>`;
      } else if (e.k === "table") {
        const tw = e.colW.reduce((a, b) => a + b, 0);
        html += `<table class="e" data-tbl="1" style="left:${inch(e.x)};top:${inch(e.y)};width:${inch(tw)}"><colgroup>${e.colW.map((w) => `<col style="width:${inch(w)}">`).join("")}</colgroup>`;
        e.rows.forEach((r, ri) => {
          html += `<tr style="height:${inch(ri ? e.rowH : e.headH)}">`;
          for (const c of r) {
            html += c.head
              ? `<td style="background:#${C.ink};color:#${C.white};font-weight:700;font-size:12pt;letter-spacing:.5pt;text-align:${c.align}">${esc(c.t)}</td>`
              : `<td style="background:#${c.fill};color:#${c.c};font-weight:${c.b ? 700 : 400};font-size:${c.s}pt;text-align:${c.align}">${esc(c.t)}</td>`;
          }
          html += `</tr>`;
        });
        html += `</table>`;
      }
    }
    html += `</div>`;
  }
  // overflow report: text taller/wider than its box, and the table's bottom edge
  html += `<script>
const out=[];document.querySelectorAll('.s').forEach(s=>{const n=s.dataset.n;
s.querySelectorAll('[data-check]').forEach(t=>{const h=t.clientHeight;let sh=0;t.querySelectorAll('p').forEach(p=>sh+=p.getBoundingClientRect().height);
 if(sh>h+1)out.push('slide '+n+' tall '+Math.round(sh-h)+'px: '+t.textContent.slice(0,50));
 t.querySelectorAll('span').forEach(sp=>{const r=sp.getBoundingClientRect(),b=t.getBoundingClientRect();if(r.right>b.right+1)out.push('slide '+n+' wide: '+sp.textContent.slice(0,50))});});
s.querySelectorAll('[data-tbl]').forEach(t=>{const b=(t.getBoundingClientRect().bottom-s.getBoundingClientRect().top)/96;out.push('slide '+n+' table bottom '+b.toFixed(2)+'in')});});
document.body.setAttribute('data-report',JSON.stringify(out));</script></body></html>`;
  fs.mkdirSync(path.join(__dirname, "preview"), { recursive: true });
  fs.writeFileSync(path.join(__dirname, "preview/deck.html"), html);
}

(async () => {
  await writePptx();
  await writeHtml();
  console.log("built", S.length, "slides");
})();
