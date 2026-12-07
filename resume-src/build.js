// Builds the resume as PDF, DOCX and TXT from content.js.
//   npm run build               writes into ../public/resume (what the website serves)
//   node build.js some/folder   writes somewhere else, to preview first
const fs = require("fs");
const path = require("path");
const { Document, Packer, Paragraph, TextRun, ExternalHyperlink, LevelFormat, AlignmentType, BorderStyle, HeadingLevel, UnderlineType } = require("docx");
const puppeteer = require("puppeteer-core");
const { PDFDocument } = require("pdf-lib");
const C = require("./content.js");

const OUT = path.resolve(__dirname, process.argv[2] || "../public/resume");
const CHROME = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => p && fs.existsSync(p));

const headLine = (e) => [e.head, e.org, e.kind, e.dates].filter(Boolean).join(" | ");
const eduLine = (e) => [e.org, e.dates].filter(Boolean).join(" | ");

/* ---------- DOCX ---------- */
function docx() {
  const FONT = "Arial";
  const run = (text, o = {}) => new TextRun({ text, font: FONT, size: 20, color: "000000", ...o });
  const link = (u) => new ExternalHyperlink({ link: u, children: [new TextRun({ text: u, style: "Hyperlink", font: FONT, size: 20 })] });
  const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, children: [new TextRun({ text: t, font: FONT })] });
  const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, keepLines: true, children: [new TextRun({ text: t, font: FONT })] });
  const plain = (children, o = {}) => new Paragraph({ spacing: { after: 20 }, children: Array.isArray(children) ? children : [run(children)], ...o });
  const bullet = (children, last) => new Paragraph({ numbering: { reference: "bul", level: 0 }, spacing: { after: last ? 40 : 20 }, children: Array.isArray(children) ? children : [run(children)] });

  const kids = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: C.name, font: FONT })] }),
    plain([run(C.title, { bold: true, size: 22 })]),
    plain(C.contact),
    plain(C.links.flatMap((l, i) => [run((i ? " | " : "") + l.label + ": "), link(l.url)])),
    h1("Summary"), plain(C.summary),
    h1("Skills"), ...C.skills.map(([k, v]) => plain([run(k + ": ", { bold: true }), run(v)])),
    h1("Experience"), ...C.experience.flatMap((e) => [h2(headLine(e)), ...e.bullets.map((b, i) => bullet(b, i === e.bullets.length - 1))]),
    h1("Selected Projects"),
    plain([run(C.projectsIntro.before), link(C.projectsIntro.url), run(C.projectsIntro.after)], { keepNext: true }),
    ...C.projects.flatMap((p) => [h2(headLine(p)), ...p.bullets.map((b) => bullet(b)), bullet([run("Case study: "), link(p.url)], true)]),
    plain(C.projectsMore),
    h1("Education"), ...C.education.map((e) => plain([run(e.head, { bold: true }), run(" | " + eduLine(e))])),
    h1("Languages"), plain(C.languages),
  ];

  return new Document({
    creator: C.meta.author, title: C.meta.title, subject: C.meta.subject, keywords: C.meta.keywords, description: C.meta.subject,
    styles: {
      default: { document: { run: { font: FONT, size: 20, color: "000000" }, paragraph: { spacing: { line: 264 } } } },
      characterStyles: [{ id: "Hyperlink", name: "Hyperlink", basedOn: "DefaultParagraphFont", run: { color: "000000", underline: { type: UnderlineType.SINGLE } } }],
      paragraphStyles: [
        { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 40, bold: true, color: "000000" }, paragraph: { spacing: { after: 20 } } },
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 21, bold: true, allCaps: true, color: "000000" },
          paragraph: { spacing: { before: 180, after: 60 }, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 1 } } } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 20, bold: true, color: "000000" }, paragraph: { spacing: { before: 80, after: 20 }, outlineLevel: 1 } },
      ],
    },
    numbering: { config: [{ reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 220 } } } }] }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 680, bottom: 680, left: 850, right: 850 } } }, children: kids }],
  });
}

/* ---------- HTML (printed to PDF) ---------- */
function html() {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const a = (u) => `<a href="${u}">${esc(u)}</a>`;
  const entry = (e, extra = "") => `<div class="entry"><h3>${esc(headLine(e))}</h3><ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}${extra}</ul></div>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(C.meta.title)}</title><style>
@page { size: A4; margin: 11mm 15mm; }
* { box-sizing: border-box } html, body { margin: 0; padding: 0 }
body { font-family: Arial, Helvetica, sans-serif; font-size: 10pt; line-height: 1.32; color: #000; background: #fff }
h1 { font-size: 20pt; line-height: 1.1; margin: 0 0 1.5mm; letter-spacing: .2px }
.title { font-size: 11pt; font-weight: bold; margin: 0 0 1mm }
p { margin: 0 0 .8mm }
h2 { font-size: 10.5pt; text-transform: uppercase; margin: 4.2mm 0 1.6mm; padding-bottom: .6mm; border-bottom: .75pt solid #000; break-after: avoid }
h3 { font-size: 10pt; margin: 2.2mm 0 .5mm; break-after: avoid }
ul { margin: 0 0 1.2mm; padding-left: 4.6mm } li { margin: 0 0 .5mm; padding-left: .4mm }
a { color: #000; text-decoration: underline }
.entry { break-inside: avoid }
</style></head><body>
<header><h1>${esc(C.name)}</h1><p class="title">${esc(C.title)}</p><p>${esc(C.contact)}</p>
<p>${C.links.map((l) => `${esc(l.label)}: ${a(l.url)}`).join(" | ")}</p></header>
<main>
<section><h2>Summary</h2><p>${esc(C.summary)}</p></section>
<section><h2>Skills</h2>${C.skills.map(([k, v]) => `<p><strong>${esc(k)}:</strong> ${esc(v)}</p>`).join("")}</section>
<section><h2>Experience</h2>${C.experience.map((e) => entry(e)).join("")}</section>
<section><h2>Selected Projects</h2><p>${esc(C.projectsIntro.before)}${a(C.projectsIntro.url)}${esc(C.projectsIntro.after)}</p>
${C.projects.map((p) => entry(p, `<li>Case study: ${a(p.url)}</li>`)).join("")}<p>${esc(C.projectsMore)}</p></section>
<section><h2>Education</h2>${C.education.map((e) => `<p><strong>${esc(e.head)}</strong> | ${esc(eduLine(e))}</p>`).join("")}</section>
<section><h2>Languages</h2><p>${esc(C.languages)}</p></section>
</main></body></html>`;
}

/* ---------- TXT ---------- */
function txt() {
  const L = [C.name, C.title, C.contact, C.links.map((l) => `${l.label}: ${l.url}`).join(" | ")];
  const section = (t) => L.push("", t.toUpperCase(), "-".repeat(t.length));
  section("Summary"); L.push(C.summary);
  section("Skills"); C.skills.forEach(([k, v]) => L.push(`${k}: ${v}`));
  section("Experience"); C.experience.forEach((e) => L.push("", headLine(e), ...e.bullets.map((b) => "- " + b)));
  section("Selected Projects"); L.push(C.projectsIntro.before + C.projectsIntro.url + C.projectsIntro.after);
  C.projects.forEach((p) => L.push("", headLine(p), ...p.bullets.map((b) => "- " + b), "- Case study: " + p.url));
  L.push("", C.projectsMore);
  section("Education"); C.education.forEach((e) => L.push(`${e.head} | ${eduLine(e)}`));
  section("Languages"); L.push(C.languages);
  return L.join("\n") + "\n";
}

(async () => {
  if (!CHROME) throw new Error("Chrome or Edge not found. Set CHROME_PATH to the browser executable.");
  fs.mkdirSync(OUT, { recursive: true });
  const file = (ext) => path.join(OUT, `${C.fileBase}.${ext}`);

  fs.writeFileSync(file("txt"), txt());
  fs.writeFileSync(file("docx"), await Packer.toBuffer(docx()));

  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  await page.setContent(html(), { waitUntil: "load" });
  const raw = await page.pdf({ preferCSSPageSize: true, tagged: true });
  await browser.close();

  const pdf = await PDFDocument.load(raw, { updateMetadata: false });
  pdf.setTitle(C.meta.title);
  pdf.setAuthor(C.meta.author);
  pdf.setSubject(C.meta.subject);
  pdf.setKeywords(C.meta.keywords.split(", "));
  pdf.setCreator(C.meta.author);
  pdf.setProducer(C.meta.author);
  fs.writeFileSync(file("pdf"), await pdf.save());

  console.log(`Built ${C.fileBase}.pdf (${pdf.getPageCount()} pages), .docx and .txt in ${OUT}`);
})();
