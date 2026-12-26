// Unbroken letterhead. npm install, then: node build.js <outdir>   (artwork comes from art.py)
const fs = require("fs"), path = require("path"), os = require("os");
const D = require("docx");
const { Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, AlignmentType, VerticalAlign, BorderStyle } = D;
const OUT = process.argv[2] || "..";
const A = (f) => fs.readFileSync(path.join(__dirname, "assets", f));
const FONT = "Poppins", NAVY = "121212", TEAL = "C9060D", INK = "2A2A2A", PH = "767676";
const PW = 11906, PH_ = 16838, SIDE = 1134, CW = PW - 2 * SIDE;   // A4

const t = (text, o = {}) => new TextRun({ text, font: FONT, size: 20, color: INK, ...o });
const p = (children, o = {}) => new Paragraph({ spacing: { before: 0, after: 150, line: 276 }, ...o,
  children: (Array.isArray(children) ? children : [children]).map((c) => (typeof c === "string" ? t(c) : c)) });

// One full-page picture behind the text, so the shapes can never drift apart in Google Docs.
const background = (file) => new ImageRun({
  type: "png", data: A(file), transformation: { width: 794, height: 1123 },
  floating: {
    horizontalPosition: { relative: D.HorizontalPositionRelativeFrom.PAGE, offset: 0 },
    verticalPosition: { relative: D.VerticalPositionRelativeFrom.PAGE, offset: 0 },
    behindDocument: true, allowOverlap: true, lockAnchor: true, wrap: { type: D.TextWrappingType.NONE },
  },
  altText: { name: file, title: "Unbroken Podcast letterhead", description: "Unbroken Podcast logo and letterhead artwork" },
});
// The header's own height pushes the letter below the masthead (tall on page 1, short after).
const header = (file, push) => new D.Header({ children: [
  new Paragraph({ spacing: { before: push, after: 0, line: 240 }, children: [background(file), new TextRun({ text: "", size: 2 })] }) ] });

const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const footer = () => {
  const items = [["play.png", "youtube.com/@theunbrokenpodcast", 3900], ["insta.png", "@the.unbroken_podcast", 2950], ["pin.png", "East Legon, Accra, Ghana", CW - 6850]];
  const IC = 400, cell = (w, child) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: NB, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 0, bottom: 0, left: 0, right: 0 }, children: [new Paragraph({ spacing: { before: 0, after: 0, line: 240 }, children: [child] })] });
  return new D.Footer({ children: [
    new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: items.flatMap(([, , w]) => [IC, w - IC]), borders: NB,
      layout: D.TableLayoutType.FIXED,
      rows: [new TableRow({ children: items.flatMap(([ic, s, w]) => [
        cell(IC, new ImageRun({ type: "png", data: A(ic), transformation: { width: 18, height: 18 }, altText: { name: ic, title: "", description: "Icon" } })),
        cell(w - IC, t(s, { size: 16, color: NAVY })) ]) })] }),
    new Paragraph({ spacing: { before: 0, after: 0, line: 240 }, children: [new TextRun({ text: "", size: 2 })] }),
  ] });
};

const letter = ({ date, to, greeting, subject, body, sign }) => [
  p([t("Date: ", { bold: true, color: TEAL }), date], { alignment: AlignmentType.RIGHT, spacing: { before: 0, after: 60, line: 276 } }),
  p(t("To", { color: PH }), { spacing: { before: 0, after: 20, line: 264 } }),
  p(t(to[0], { bold: true, size: 22, color: NAVY }), { spacing: { before: 0, after: to.length > 1 ? 20 : 220, line: 264 } }),
  ...to.slice(1).map((s, i, a) => p(s, { spacing: { before: 0, after: i === a.length - 1 ? 220 : 20, line: 264 } })),
  p(greeting),
  p(t(subject, { bold: true, size: 24, color: NAVY }), { keepNext: true, spacing: { before: 60, after: 150, line: 276 } }),
  ...body.map((x) => p(x)),
  p("Warm regards,", { keepNext: true, spacing: { before: 60, after: sign.gap, line: 276 } }),
  p(t(sign.name, { bold: true, size: 22, color: TEAL }), { keepNext: true, spacing: { before: 0, after: 20, line: 264 } }),
  ...sign.lines.map((s, i) => p(s, { keepNext: i < sign.lines.length - 1, spacing: { before: 0, after: 20, line: 264 } })),
];

const template = letter({
  date: "[Date]", to: ["[Recipient name]", "[Title, organisation]"], greeting: "Dear [Name],", subject: "[Subject of the letter]",
  body: ["[Type the letter here. Click into any line and replace it; the header and footer stay in place.]",
    "[Second paragraph]", "[Closing paragraph]"],
  sign: { gap: 700, name: "[Your name]", lines: ["[Your role], Unbroken Podcast", "[Email]  |  [Phone]"] },
});
// Sample letter: the recipient is made up.
const sample = letter({
  date: "26 December 2026", to: ["Dr. Ama Owusu", "Marriage and Family Counsellor, Accra"], greeting: "Dear Dr. Owusu,",
  subject: "Guest Invitation: Unbroken Podcast",
  body: [
    "I am writing on behalf of Unbroken Podcast, a space for honest conversations about love, marriage and the work it takes to build relationships that last. The show is hosted by Richard Akita.",
    "We would be delighted to have you as our guest for a conversation on what couples should talk about before they say “I do”.",
    "Many couples spend months planning the wedding and very little time planning the marriage. Money, in-laws, children and past hurts often come up only after the ceremony, when they are harder to talk about. We believe your work with couples makes you the right person to help our audience start these conversations early.",
    "The episode will be recorded on video in Accra and shared on our YouTube channel and social media pages. We will send you the talking points before the day, so that you know what to expect.",
    ["You can watch some of our past episodes here:", t("", { break: 1 }),
      new D.ExternalHyperlink({ link: "https://www.youtube.com/@theunbrokenpodcast", children: [t("youtube.com/@theunbrokenpodcast", { color: TEAL, underline: {} })] })],
    "If you are happy to join us, kindly reply with two or three dates in January that work for you, and we will confirm your slot.",
    "We look forward to hearing from you.",
  ],
  sign: { gap: 560, name: "Bentuma Arthur", lines: ["For Unbroken Podcast", "Bentuma@konnectedhouse.com  |  +233 248 35 4245"] },
});

const font = (w) => fs.readFileSync(path.join(os.homedir(), "Library/Fonts", `Poppins-${w}.ttf`));
const build = (children, name) => D.Packer.toBuffer(new D.Document({
  creator: "Unbroken Podcast", title: name,
  fonts: [{ name: FONT, data: font("Regular"), bold: font("Bold") }],
  styles: { default: { document: { run: { font: FONT, size: 20, color: INK } } } },
  sections: [{
    properties: { titlePage: true, page: { size: { width: PW, height: PH_ }, margin: { top: 1500, bottom: 1440, left: SIDE, right: SIDE, header: 0, footer: 700 } } },
    headers: { first: header("page1.png", 2640), default: header("page2.png", 1720) },
    footers: { first: footer(), default: footer() },
    children,
  }],
})).then((b) => fs.writeFileSync(path.join(OUT, name + ".docx"), b));
Promise.all([build(template, "Unbroken Letterhead"), build(sample, "Unbroken Sample Letter - Guest Invitation")]).then(() => console.log("ok"));
