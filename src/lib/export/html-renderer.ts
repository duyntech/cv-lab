import { SECTION_LABELS, type CvContent } from "@/lib/cv-schema";

function esc(str: string | undefined | null): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderCvToHtml(
  content: CvContent,
  lang: "vi" | "en",
  layoutKey: string
): string {
  const L = SECTION_LABELS[lang];
  const p = content.personalInfo;

  const contacts = [p.email, p.phone, p.location, p.linkedin, p.website]
    .filter(Boolean)
    .map((c) => `<span>${esc(c)}</span>`)
    .join(`<span class="sep">•</span>`);

  const skillsHtml =
    content.skillGroups.length > 0
      ? layoutKey === "skill-matrix"
        ? `<div class="skill-grid">
            ${content.skillGroups
              .map(
                (g) => `
              <div class="skill-card">
                <div class="skill-cat">${esc(g.category)}</div>
                <div class="skill-tags">${g.items.map((item) => `<span class="tag">${esc(item)}</span>`).join("")}</div>
              </div>`
              )
              .join("")}
          </div>`
        : `<div class="skill-list">
            ${content.skillGroups
              .map(
                (g) => `
              <div class="skill-row">
                <strong>${esc(g.category)}:</strong> ${esc(g.items.join(", "))}
              </div>`
              )
              .join("")}
          </div>`
      : "";

  const experienceHtml =
    content.experiences.length > 0
      ? content.experiences
          .map(
            (exp) => `
        <div class="item">
          <div class="item-head">
            <div>
              <span class="item-title">${esc(exp.role)}</span>
              ${exp.company ? `<span class="item-sub"> — ${esc(exp.company)}</span>` : ""}
            </div>
            <div class="item-meta">${esc(exp.period)}${exp.location ? ` | ${esc(exp.location)}` : ""}</div>
          </div>
          ${
            exp.highlights.length > 0
              ? `<ul>${exp.highlights.filter(Boolean).map((h) => `<li>${esc(h)}</li>`).join("")}</ul>`
              : ""
          }
        </div>`
          )
          .join("")
      : "";

  const projectsHtml =
    content.projects.length > 0
      ? content.projects
          .map(
            (pr) => `
        <div class="item">
          <div class="item-head">
            <div>
              <span class="item-title">${esc(pr.name)}</span>
              ${pr.role ? `<span class="item-sub"> (${esc(pr.role)})</span>` : ""}
            </div>
            <div class="item-meta">${esc(pr.period)}</div>
          </div>
          ${pr.techStack ? `<div class="tech">Tech: ${esc(pr.techStack)}</div>` : ""}
          ${pr.description ? `<p class="desc">${esc(pr.description)}</p>` : ""}
        </div>`
          )
          .join("")
      : "";

  const educationHtml =
    content.education.length > 0
      ? content.education
          .map(
            (ed) => `
        <div class="item">
          <div class="item-head">
            <div>
              <span class="item-title">${esc(ed.school)}</span>
              ${ed.degree ? `<span class="item-sub"> — ${esc(ed.degree)}</span>` : ""}
            </div>
            <div class="item-meta">${esc(ed.period)}</div>
          </div>
          ${ed.details ? `<p class="desc">${esc(ed.details)}</p>` : ""}
        </div>`
          )
          .join("")
      : "";

  const certsHtml =
    content.certifications.length > 0
      ? `<ul class="compact">${content.certifications
          .map(
            (c) =>
              `<li><strong>${esc(c.name)}</strong>${c.issuer ? ` — ${esc(c.issuer)}` : ""}${
                c.year ? ` (${esc(c.year)})` : ""
              }</li>`
          )
          .join("")}</ul>`
      : "";

  const langsHtml =
    content.languages.length > 0
      ? `<ul class="compact">${content.languages
          .map((l) => `<li><strong>${esc(l.name)}:</strong> ${esc(l.level)}</li>`)
          .join("")}</ul>`
      : "";

  const isTwoCol = layoutKey === "modern-two-col";
  const accent =
    layoutKey === "executive-clean"
      ? "#0f172a"
      : layoutKey === "modern-two-col"
        ? "#1d4ed8"
        : layoutKey === "skill-matrix"
          ? "#0369a1"
          : "#111827";

  const bodyHtml = isTwoCol
    ? `
    <div class="header header-two">
      <h1>${esc(p.fullName || "Họ và Tên")}</h1>
      <div class="job-title">${esc(p.jobTitle)}</div>
      <div class="contacts">${contacts}</div>
    </div>
    <div class="two-col">
      <aside class="sidebar">
        ${skillsHtml ? `<section><h2>${L.skills}</h2>${skillsHtml}</section>` : ""}
        ${certsHtml ? `<section><h2>${L.certifications}</h2>${certsHtml}</section>` : ""}
        ${langsHtml ? `<section><h2>${L.languages}</h2>${langsHtml}</section>` : ""}
        ${educationHtml ? `<section><h2>${L.education}</h2>${educationHtml}</section>` : ""}
      </aside>
      <main class="main-col">
        ${content.summary ? `<section><h2>${L.summary}</h2><p class="summary">${esc(content.summary)}</p></section>` : ""}
        ${experienceHtml ? `<section><h2>${L.experience}</h2>${experienceHtml}</section>` : ""}
        ${projectsHtml ? `<section><h2>${L.projects}</h2>${projectsHtml}</section>` : ""}
      </main>
    </div>`
    : `
    <div class="header ${layoutKey === "executive-clean" ? "header-exec" : ""}">
      <h1>${esc(p.fullName || "Họ và Tên")}</h1>
      <div class="job-title">${esc(p.jobTitle)}</div>
      <div class="contacts">${contacts}</div>
    </div>
    ${content.summary ? `<section><h2>${L.summary}</h2><p class="summary">${esc(content.summary)}</p></section>` : ""}
    ${skillsHtml ? `<section><h2>${L.skills}</h2>${skillsHtml}</section>` : ""}
    ${experienceHtml ? `<section><h2>${L.experience}</h2>${experienceHtml}</section>` : ""}
    ${projectsHtml ? `<section><h2>${L.projects}</h2>${projectsHtml}</section>` : ""}
    ${educationHtml ? `<section><h2>${L.education}</h2>${educationHtml}</section>` : ""}
    ${certsHtml ? `<section><h2>${L.certifications}</h2>${certsHtml}</section>` : ""}
    ${langsHtml ? `<section><h2>${L.languages}</h2>${langsHtml}</section>` : ""}
  `;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <title>${esc(p.fullName || "CV")}</title>
  <style>
    @page { size: A4; margin: 14mm 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif;
      color: #1f2937;
      font-size: 10.5pt;
      line-height: 1.45;
      margin: 0;
      padding: 0;
      background: #ffffff;
    }
    .header {
      border-bottom: 2px solid ${accent};
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    .header-exec {
      text-align: center;
      border-bottom: 1.5px solid #0f172a;
    }
    h1 {
      font-size: 20pt;
      margin: 0 0 2px 0;
      color: #0f172a;
      letter-spacing: -0.2px;
    }
    .job-title {
      font-size: 11.5pt;
      font-weight: 600;
      color: ${accent};
      margin-bottom: 6px;
    }
    .contacts {
      font-size: 9.2pt;
      color: #4b5563;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: ${layoutKey === "executive-clean" ? "center" : "flex-start"};
    }
    .sep { color: #9ca3af; }
    section { margin-bottom: 13px; }
    h2 {
      font-size: 11pt;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: ${accent};
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 3px;
      margin: 0 0 8px 0;
    }
    .summary { margin: 0; text-align: justify; }
    .skill-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .skill-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 5px;
      padding: 6px 8px;
    }
    .skill-cat {
      font-weight: 700;
      font-size: 9.5pt;
      color: #0f172a;
      margin-bottom: 4px;
    }
    .skill-tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .tag {
      background: #e0f2fe;
      color: #075985;
      font-size: 8.8pt;
      padding: 1px 6px;
      border-radius: 3px;
    }
    .skill-row { margin-bottom: 4px; font-size: 9.8pt; }
    .item { margin-bottom: 9px; page-break-inside: avoid; }
    .item-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 2px;
    }
    .item-title { font-weight: 700; color: #111827; }
    .item-sub { font-weight: 600; color: #374151; }
    .item-meta { font-size: 9pt; color: #6b7280; white-space: nowrap; }
    .tech { font-size: 9pt; color: #4b5563; font-style: italic; margin-bottom: 2px; }
    .desc { margin: 2px 0 0 0; }
    ul { margin: 4px 0 0 0; padding-left: 18px; }
    li { margin-bottom: 3px; }
    ul.compact li { margin-bottom: 2px; font-size: 9.8pt; }
    .two-col {
      display: grid;
      grid-template-columns: 34% 66%;
      gap: 16px;
      align-items: start;
    }
    .sidebar {
      background: #f8fafc;
      padding: 10px;
      border-radius: 6px;
    }
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;
}
