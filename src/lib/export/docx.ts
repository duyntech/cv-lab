import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import { SECTION_LABELS, type CvContent } from "@/lib/cv-schema";

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
    border: {
      bottom: { color: "CBD5E1", space: 4, style: BorderStyle.SINGLE, size: 6 },
    },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        size: 22,
        color: "0F172A",
        font: "Calibri",
      }),
    ],
  });
}

export async function generateCvDocxBuffer(
  content: CvContent,
  lang: "vi" | "en"
): Promise<Buffer> {
  const L = SECTION_LABELS[lang];
  const p = content.personalInfo;

  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: p.fullName || "Họ và Tên",
          bold: true,
          size: 36,
          color: "0F172A",
          font: "Calibri",
        }),
      ],
    }),
  ];

  if (p.jobTitle) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: p.jobTitle,
            bold: true,
            size: 24,
            color: "0369A1",
            font: "Calibri",
          }),
        ],
      })
    );
  }

  const contacts = [p.email, p.phone, p.location, p.linkedin, p.website].filter(Boolean);
  if (contacts.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [
          new TextRun({
            text: contacts.join("  •  "),
            size: 19,
            color: "475569",
            font: "Calibri",
          }),
        ],
      })
    );
  }

  if (content.summary) {
    children.push(sectionHeading(L.summary));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: content.summary, size: 21, font: "Calibri" })],
      })
    );
  }

  if (content.skillGroups.length > 0) {
    children.push(sectionHeading(L.skills));
    for (const g of content.skillGroups) {
      children.push(
        new Paragraph({
          spacing: { after: 70 },
          children: [
            new TextRun({ text: `${g.category}: `, bold: true, size: 21, font: "Calibri" }),
            new TextRun({ text: g.items.join(", "), size: 21, font: "Calibri" }),
          ],
        })
      );
    }
  }

  if (content.experiences.length > 0) {
    children.push(sectionHeading(L.experience));
    for (const exp of content.experiences) {
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 40 },
          children: [
            new TextRun({ text: exp.role, bold: true, size: 22, font: "Calibri" }),
            ...(exp.company
              ? [new TextRun({ text: ` — ${exp.company}`, bold: true, color: "334155", size: 21, font: "Calibri" })]
              : []),
            ...(exp.period
              ? [
                  new TextRun({
                    text: `   (${exp.period}${exp.location ? ` | ${exp.location}` : ""})`,
                    italics: true,
                    color: "64748B",
                    size: 19,
                    font: "Calibri",
                  }),
                ]
              : []),
          ],
        })
      );
      for (const h of exp.highlights.filter(Boolean)) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 40 },
            children: [new TextRun({ text: h, size: 20, font: "Calibri" })],
          })
        );
      }
    }
  }

  if (content.projects.length > 0) {
    children.push(sectionHeading(L.projects));
    for (const pr of content.projects) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: pr.name, bold: true, size: 21, font: "Calibri" }),
            ...(pr.role ? [new TextRun({ text: ` (${pr.role})`, size: 20, font: "Calibri" })] : []),
            ...(pr.period
              ? [new TextRun({ text: `  —  ${pr.period}`, italics: true, color: "64748B", size: 19, font: "Calibri" })]
              : []),
          ],
        })
      );
      if (pr.techStack) {
        children.push(
          new Paragraph({
            spacing: { after: 30 },
            children: [
              new TextRun({ text: `Tech: ${pr.techStack}`, italics: true, color: "475569", size: 19, font: "Calibri" }),
            ],
          })
        );
      }
      if (pr.description) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [new TextRun({ text: pr.description, size: 20, font: "Calibri" })],
          })
        );
      }
    }
  }

  if (content.education.length > 0) {
    children.push(sectionHeading(L.education));
    for (const ed of content.education) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: ed.school, bold: true, size: 21, font: "Calibri" }),
            ...(ed.degree ? [new TextRun({ text: ` — ${ed.degree}`, size: 21, font: "Calibri" })] : []),
            ...(ed.period
              ? [new TextRun({ text: ` (${ed.period})`, italics: true, color: "64748B", size: 19, font: "Calibri" })]
              : []),
            ...(ed.details ? [new TextRun({ text: ` | ${ed.details}`, size: 20, font: "Calibri" })] : []),
          ],
        })
      );
    }
  }

  if (content.certifications.length > 0) {
    children.push(sectionHeading(L.certifications));
    for (const c of content.certifications) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [
            new TextRun({ text: c.name, bold: true, size: 20, font: "Calibri" }),
            ...(c.issuer ? [new TextRun({ text: ` — ${c.issuer}`, size: 20, font: "Calibri" })] : []),
            ...(c.year ? [new TextRun({ text: ` (${c.year})`, color: "64748B", size: 19, font: "Calibri" })] : []),
          ],
        })
      );
    }
  }

  if (content.languages.length > 0) {
    children.push(sectionHeading(L.languages));
    for (const l of content.languages) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [
            new TextRun({ text: `${l.name}: `, bold: true, size: 20, font: "Calibri" }),
            new TextRun({ text: l.level, size: 20, font: "Calibri" }),
          ],
        })
      );
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
