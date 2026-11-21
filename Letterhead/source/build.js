const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Header, Footer, Table, TableRow, TableCell,
  WidthType, BorderStyle, ShadingType, AlignmentType, VerticalAlign, TabStopType,
  HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType, HeightRule, LineRuleType,
} = require("docx");

const OUT = process.argv[2];
const A = (f) => fs.readFileSync(path.join(__dirname, "assets", f));
const FONTDIR = "/Users/editor/Library/Fonts";

// Brand
const NAVY = "002B5B", GREEN = "46C001", GREEN_DK = "3BA101", SKY = "A5E6FE";
const INK = "1F2933", MUTED = "5B6675", HAIR = "D6DEE8", TINT = "F1FAFF";
const DISPLAY = "Montserrat", BODY = "Arial";

// Page geometry (DXA) — US Letter, 0.8" side margins
const PAGE_W = 12240, PAGE_H = 15840, SIDE = 1152, CONTENT_W = PAGE_W - 2 * SIDE;
const EMU = 914400; // per inch
const px = (inches) => Math.round(inches * 96);

const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };

const floating = (file, wIn, hIn, xIn, yIn) => new ImageRun({
  type: "png", data: A(file), transformation: { width: px(wIn), height: px(hIn) },
  floating: {
    horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: Math.round(xIn * EMU) },
    verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: Math.round(yIn * EMU) },
    behindDocument: true, allowOverlap: true, lockAnchor: true,
    wrap: { type: TextWrappingType.NONE },
  },
  altText: { name: file, description: "Decorative letterhead graphic", title: file },
});

const d = (text, o = {}) => new TextRun({ text, font: DISPLAY, ...o });
const b = (text, o = {}) => new TextRun({ text, font: BODY, ...o });

// ---------- Header ----------
// Bands are full-bleed shaded table cells (negative indent into the margins), not floating images,
// so the colour always travels with its text in Word, Google Docs, WPS and LibreOffice.
// Two mastheads: "light" (full-colour logo on white) and "navy" (reverse logo on a navy band).
const MASTHEAD = {
  light: { logo: "logo.png", w: 2.35, ratio: 393 / 1511, name: NAVY, text: MUTED, link: NAVY, top: 2520 },
  navy:  { logo: "logo_rev.png", w: 2.55, ratio: 138 / 655, name: "FFFFFF", text: SKY, link: "FFFFFF", top: 2740 },
};
const LOGO_COL = 4200;

const bleedTable = (height, cells) => new Table({
  width: { size: PAGE_W, type: WidthType.DXA },
  indent: { size: -SIDE, type: WidthType.DXA },
  columnWidths: cells.map((c) => c.w),
  borders: NO_BORDERS,
  rows: [new TableRow({ height: { value: height, rule: HeightRule.EXACT }, children: cells.map((c) => new TableCell({
    width: { size: c.w, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, color: "auto", fill: c.fill },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 0, bottom: 0, left: c.padL || 0, right: c.padR || 0 },
    borders: { top: c.top || NONE, bottom: c.bottom || NONE, left: NONE, right: NONE },
    children: c.children || [new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({ text: "", size: 2 })] })],
  })) })],
});

const logoPara = (m) => new Paragraph({ spacing: { after: 0 }, children: [new ImageRun({
  type: "png", data: A(m.logo), transformation: { width: px(m.w), height: px(m.w * m.ratio) },
  altText: { name: "Konnected House", description: "Konnected House logo", title: "Konnected House" },
})] });

const contactBlock = (m) => {
  const line = (children, after = 10) => new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after, line: 240 }, children });
  return [
    line([d("KONNECTED HOUSE GHANA COMPANY LIMITED", { size: 15, bold: true, color: m.name, characterSpacing: 16 })], 50),
    line([d("East Legon, Accra, Ghana", { size: 15, color: m.text })]),
    line([d("hello@konnectedminds.com", { size: 15, color: m.link }), d("  |  ", { size: 15, color: GREEN }),
      d("www.konnectedhouse.com", { size: 15, color: m.link })], 0),
  ];
};

const watermark = () => new Paragraph({
  spacing: { after: 0, line: 240 },
  children: [floating("watermark.png", 4.7, 4.7 * 393 / 376, 4.95, 5.55), new TextRun({ text: "", size: 2 })],
});

const makeHeader = (v) => {
  const m = MASTHEAD[v];
  if (v === "navy") {
    const BAND = 2100; // 1.46"
    const green = { style: BorderStyle.SINGLE, size: 36, color: GREEN };
    return new Header({ children: [
      bleedTable(BAND, [
        { w: SIDE + LOGO_COL, fill: NAVY, padL: SIDE, bottom: green, children: [logoPara(m)] },
        { w: PAGE_W - SIDE - LOGO_COL, fill: NAVY, padR: SIDE, bottom: { ...green, color: SKY }, children: contactBlock(m) },
      ]),
      watermark(),
    ] });
  }
  return new Header({ children: [
    // top edge accent: navy with a green tail
    bleedTable(170, [{ w: 8800, fill: NAVY }, { w: PAGE_W - 8800, fill: GREEN }]),
    new Paragraph({ spacing: { before: 0, after: 0, line: 240 }, children: [new TextRun({ text: "", size: 2 })] }),
    new Table({
      width: { size: CONTENT_W, type: WidthType.DXA },
      columnWidths: [LOGO_COL, CONTENT_W - LOGO_COL],
      borders: NO_BORDERS,
      rows: [new TableRow({ children: [
        new TableCell({ width: { size: LOGO_COL, type: WidthType.DXA }, borders: NO_BORDERS, verticalAlign: VerticalAlign.CENTER,
          margins: { top: 380, bottom: 0, left: 0, right: 0 }, children: [logoPara(m)] }),
        new TableCell({ width: { size: CONTENT_W - LOGO_COL, type: WidthType.DXA }, borders: NO_BORDERS, verticalAlign: VerticalAlign.CENTER,
          margins: { top: 380, bottom: 0, left: 0, right: 0 }, children: contactBlock(m) }),
      ] })],
    }),
    // hairline under the masthead
    new Paragraph({
      spacing: { before: 200, after: 0 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: HAIR, space: 1 } },
      children: [],
    }),
    watermark(),
  ] });
};

// ---------- Footer ----------
// Word wants a paragraph after a table in a header/footer; keep it hairline-thin so the band meets the page edge.
const hairPara = () => new Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT }, children: [new TextRun({ text: "", size: 2 })] });

const makeFooter = () => new Footer({ children: [
  bleedTable(620, [
    { w: 7600, fill: NAVY, padL: SIDE, top: { style: BorderStyle.SINGLE, size: 24, color: GREEN }, children: [
      new Paragraph({ spacing: { after: 0, line: 240 }, children: [
        d("KONNECTED HOUSE GHANA COMPANY LIMITED", { size: 14, bold: true, color: "FFFFFF", characterSpacing: 24 }),
        d("   |   ", { size: 14, color: GREEN }),
        d("East Legon, Accra, Ghana", { size: 14, color: SKY }),
      ] })] },
    { w: PAGE_W - 7600, fill: NAVY, padR: SIDE, top: { style: BorderStyle.SINGLE, size: 24, color: SKY }, children: [
      new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 0, line: 240 }, children: [
        d("www.konnectedhouse.com", { size: 14, bold: true, color: "FFFFFF", characterSpacing: 10 }),
      ] })] },
  ]),
  hairPara(),
] });

// ---------- Body ----------
const P = (children, o = {}) => new Paragraph({ spacing: { after: 170, line: 288 }, ...o, children });

const cell = (text, w, { head = false } = {}) => new TableCell({
  width: { size: w, type: WidthType.DXA },
  verticalAlign: VerticalAlign.CENTER,
  shading: { type: ShadingType.CLEAR, color: "auto", fill: head ? NAVY : TINT },
  margins: { top: head ? 90 : 130, bottom: head ? 90 : 130, left: 180, right: 140 },
  borders: {
    top: NONE, left: NONE, right: NONE,
    bottom: head ? NONE : { style: BorderStyle.SINGLE, size: 12, color: GREEN },
  },
  children: [new Paragraph({
    spacing: { after: 0, line: 240 },
    children: [head
      ? d(text, { size: 15, bold: true, color: "FFFFFF", characterSpacing: 24 })
      : b(text, { size: 20, color: INK, bold: text === "Esther Egyahuru" })],
  })],
});

function letterBody() {
  const cols = [3240, 4032, 2664];
  return [
    P([b("17 November 2026", { color: MUTED })], { spacing: { after: 300 } }),
    new Paragraph({
      spacing: { after: 320, line: 264 },
      children: [b("THE DIRECTOR GENERAL", { bold: true, break: 0 }),
        ...["NATIONAL SERVICE AUTHORITY", "46 PATRICE LUMUMBA ROAD", "AIRPORT RESIDENTIAL AREA", "ACCRA"]
          .map((t) => b(t, { bold: true, break: 1 }))],
    }),
    P([b("Dear Sir/Madam,")], { spacing: { after: 260 } }),
    new Paragraph({
      keepNext: true,
      spacing: { after: 260, line: 276 },
      indent: { left: 200 },
      border: { left: { style: BorderStyle.SINGLE, size: 24, color: GREEN, space: 8 } },
      children: [d("REQUEST FOR REPOSTING OF NATIONAL SERVICE PERSONNEL TO KONNECTED HOUSE GHANA COMPANY LIMITED",
        { bold: true, size: 20, color: NAVY, characterSpacing: 6 })],
    }),
    P([b("We respectfully request that Ms Esther Egyahuru, whose details are provided below, be reposted to Konnected House Ghana Company Limited in the Greater Accra Region to undertake her national service.")],
      { spacing: { after: 240, line: 288 } }),
    new Table({
      width: { size: CONTENT_W, type: WidthType.DXA },
      columnWidths: cols,
      borders: NO_BORDERS,
      rows: [
        new TableRow({ tableHeader: true, cantSplit: true, children: [
          cell("NAME", cols[0], { head: true }), cell("NSS NUMBER", cols[1], { head: true }), cell("REGION", cols[2], { head: true })] }),
        new TableRow({ cantSplit: true, children: [
          cell("Esther Egyahuru", cols[0]), cell("GUCC713220439126", cols[1]), cell("Greater Accra", cols[2])] }),
      ],
    }),
    P([b("We confirm our readiness to receive her and assure the Authority that she will be assigned meaningful duties and provided with the supervision and support required to carry out her national service effectively.")],
      { spacing: { before: 280, after: 170, line: 288 } }),
    P([b("We would be grateful if this request is granted.")]),
    P([b("Thank you for your cooperation.")]),
    P([b("Yours faithfully,")], { spacing: { after: 760 } }),
    ...signature("Philippa Bentuma Arthur", "General Manager"),
  ];
}

function signature(name, title) {
  return [
    new Paragraph({
      spacing: { after: 90 },
      indent: { right: CONTENT_W - 3400 },
      border: { top: { style: BorderStyle.SINGLE, size: 6, color: NAVY, space: 6 } },
      children: [d(name, { bold: true, size: 20, color: NAVY })],
    }),
    new Paragraph({ spacing: { after: 30 }, children: [b(title, { size: 19, color: INK })] }),
    new Paragraph({ spacing: { after: 0 }, children: [b("For Konnected House Ghana Company Limited", { size: 19, color: MUTED })] }),
  ];
}

function templateBody() {
  const ph = (t) => b(t, { color: "8A94A3" });
  return [
    P([ph("[Date]")], { spacing: { after: 300 } }),
    new Paragraph({ spacing: { after: 320, line: 264 }, children: [b("[RECIPIENT NAME / TITLE]", { bold: true }),
      b("[ORGANISATION]", { bold: true, break: 1 }), b("[ADDRESS LINE]", { bold: true, break: 1 }), b("[CITY]", { bold: true, break: 1 })] }),
    P([b("Dear [Name],")], { spacing: { after: 260 } }),
    new Paragraph({
      keepNext: true, spacing: { after: 260, line: 276 }, indent: { left: 200 },
      border: { left: { style: BorderStyle.SINGLE, size: 24, color: GREEN, space: 8 } },
      children: [d("[SUBJECT OF LETTER]", { bold: true, size: 20, color: NAVY, characterSpacing: 6 })],
    }),
    P([ph("[Body of letter. Start typing here.]")]),
    P([ph("")]),
    P([b("Yours faithfully,")], { spacing: { after: 760 } }),
    ...signature("[Name]", "[Title]"),
  ];
}

function build(children, file, v) {
  const doc = new Document({
    creator: "Konnected House",
    title: "Konnected House Letterhead",
    fonts: [{
      name: DISPLAY,
      data: fs.readFileSync(path.join(FONTDIR, "Montserrat-Regular.ttf")),
      bold: fs.readFileSync(path.join(FONTDIR, "Montserrat-Bold.ttf")),
    }],
    styles: { default: { document: { run: { font: BODY, size: 20, color: INK } } } },
    sections: [{
      properties: { page: {
        size: { width: PAGE_W, height: PAGE_H },
        margin: { top: MASTHEAD[v].top, bottom: 1500, left: SIDE, right: SIDE, header: 0, footer: 0 },
      } },
      headers: { default: makeHeader(v) },
      footers: { default: makeFooter() },
      children,
    }],
  });
  return Packer.toBuffer(doc).then((buf) => fs.writeFileSync(file, buf));
}

const NAMES = { light: "Classic", navy: "Navy" };
Promise.all(["light", "navy"].flatMap((v) => [
  build(letterBody(), path.join(OUT, `Konnected House Assurance Letter Esther_Egyahuru - ${NAMES[v]} Letterhead.docx`), v),
  build(templateBody(), path.join(OUT, `Konnected House Letterhead Template - ${NAMES[v]}.docx`), v),
])).then(() => console.log("ok"));
