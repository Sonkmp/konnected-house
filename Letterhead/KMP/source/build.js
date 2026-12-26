// KMP letterhead. npm install, then: node build.js <outdir>   (artwork comes from art.py)
const fs = require("fs"), path = require("path"), os = require("os");
const D = require("docx");
const { Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, AlignmentType, VerticalAlign, BorderStyle } = D;
const OUT = process.argv[2] || "..";
const A = (f) => fs.readFileSync(path.join(__dirname, "assets", f));
const FONT = "Montserrat", NAVY = "27274D", TEAL = "1C6F8D", INK = "2B2C44", PH = "7A7C92";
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
  altText: { name: file, title: "Konnected Minds Podcast letterhead", description: "Konnected Minds Podcast logo and letterhead artwork" },
});
// The header's own height pushes the letter below the masthead (tall on page 1, short after).
const header = (file, push) => new D.Header({ children: [
  new Paragraph({ spacing: { before: push, after: 0, line: 240 }, children: [background(file), new TextRun({ text: "", size: 2 })] }) ] });

const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const footer = () => {
  const items = [["mail.png", "hello@konnectedminds.com", 3230], ["play.png", "youtube.com/konnectedminds", 3500], ["pin.png", "East Legon, Accra, Ghana", CW - 6730]];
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
  sign: { gap: 700, name: "[Your name]", lines: ["[Your role], Konnected Minds Podcast", "[Email]  |  [Phone]"] },
});
const anum = letter({
  date: "[Date]", to: ["Prof Anum"], greeting: "Dear Prof Anum,", subject: "Guest Invitation: Konnected Minds Podcast",
  body: [
    "My name is Hayford Mensah, and I am the Director of Outreach for Konnected Minds, Africa’s largest leading business and leadership podcast, featuring unfiltered conversations with Africa’s top leaders, entrepreneurs and changemakers. We are the definitive platform dedicated to sharing real blueprints for building wealth, scaling companies, and driving continental impact.",
    "We would be delighted to host you for a featured conversation on the Konnected Minds Podcast. We would love to explore a conversation on the psychology and science behind New Year’s resolutions.",
    "Every year, millions of people begin January with ambitious goals to become healthier, more disciplined, financially responsible, productive, or successful. Yet, as the months progress, many of these commitments gradually lose momentum, and people return to the very habits they intended to change. We want to understand why this happens, and we believe your expertise in clinical psychology and cognitive neuropsychology makes you particularly well suited to help us explore it.",
    "More importantly, we want to move beyond simply explaining why resolutions fail. We hope to explore how people can set goals that align with how the human brain works, develop realistic and achievable resolutions, build the discipline to sustain them, and create systems that make lasting behavioural change possible.",
    "We are currently locking in our recording schedule for upcoming sessions in December. With slots filling up quickly, we have open windows available for December at the moment. Should this be of interest, our booking team will be delighted to secure your slot and share an official invitation brief with you this week.",
    ["The session will be professionally recorded in a premium studio format and distributed across platforms. You may view our platform and community engagement here:", t("", { break: 1 }),
      new D.ExternalHyperlink({ link: "https://www.youtube.com/konnectedminds", children: [t("youtube.com/konnectedminds", { color: TEAL, underline: {} })] })],
    "We believe your unique insights would provide immense value to our audience of established and emerging leaders.",
    "We look forward to a positive response.",
  ],
  sign: { gap: 120, name: "Hayford Mensah", lines: ["Director of Outreach, Konnected Minds Podcast", "Host: Derrick Abaitey", "hayford@konnectedhouse.com  |  0546326286"] },
});

const font = (w) => fs.readFileSync(path.join(os.homedir(), "Library/Fonts", `Montserrat-${w}.ttf`));
const build = (children, name) => D.Packer.toBuffer(new D.Document({
  creator: "Konnected Minds Podcast", title: name,
  fonts: [{ name: FONT, data: font("Regular"), bold: font("Bold") }],
  styles: { default: { document: { run: { font: FONT, size: 20, color: INK } } } },
  sections: [{
    properties: { titlePage: true, page: { size: { width: PW, height: PH_ }, margin: { top: 1500, bottom: 1440, left: SIDE, right: SIDE, header: 0, footer: 700 } } },
    headers: { first: header("page1.png", 2480), default: header("page2.png", 1600) },
    footers: { first: footer(), default: footer() },
    children,
  }],
})).then((b) => fs.writeFileSync(path.join(OUT, name + ".docx"), b));
Promise.all([build(template, "KMP Letterhead"), build(anum, "KMP Guest Invitation - Prof Anum")]).then(() => console.log("ok"));
