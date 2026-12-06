"use client";

import { SECTION_LABELS, type CvContent } from "@/lib/cv-schema";

interface CvPreviewProps {
  content: CvContent;
  language: "vi" | "en";
  layoutKey: string;
}

export function CvPreview({ content, language, layoutKey }: CvPreviewProps) {
  const L = SECTION_LABELS[language];
  const p = content.personalInfo;
  const contacts = [p.email, p.phone, p.location, p.linkedin, p.website].filter(Boolean);

  const accentClass =
    layoutKey === "executive-clean"
      ? "text-slate-900 border-slate-900"
      : layoutKey === "modern-two-col"
        ? "text-blue-700 border-blue-700"
        : layoutKey === "skill-matrix"
          ? "text-sky-700 border-sky-700"
          : "text-slate-900 border-slate-800";

  const headingClass =
    layoutKey === "modern-two-col"
      ? "text-blue-700"
      : layoutKey === "skill-matrix"
        ? "text-sky-700"
        : "text-slate-900";

  const renderSkills = () => {
    if (content.skillGroups.length === 0) return null;
    if (layoutKey === "skill-matrix") {
      return (
        <div className="grid grid-cols-2 gap-2">
          {content.skillGroups.map((g, i) => (
            <div key={i} className="bg-slate-50 border border-slate-200 rounded p-2">
              <div className="font-bold text-[11px] text-slate-900 mb-1">{g.category}</div>
              <div className="flex flex-wrap gap-1">
                {g.items.map((item, j) => (
                  <span
                    key={j}
                    className="bg-sky-100 text-sky-900 text-[10px] px-1.5 py-0.5 rounded"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="space-y-1">
        {content.skillGroups.map((g, i) => (
          <div key={i} className="text-[11.5px]">
            <span className="font-bold text-slate-900">{g.category}: </span>
            <span className="text-slate-700">{g.items.join(", ")}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderExperience = () =>
    content.experiences.length > 0 && (
      <section className="mb-3.5">
        <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-2 ${headingClass}`}>
          {L.experience}
        </h2>
        <div className="space-y-2.5">
          {content.experiences.map((exp, i) => (
            <div key={i}>
              <div className="flex justify-between items-baseline gap-2">
                <div className="text-[12px]">
                  <span className="font-bold text-slate-900">{exp.role}</span>
                  {exp.company && <span className="font-semibold text-slate-700"> — {exp.company}</span>}
                </div>
                <div className="text-[10.5px] text-slate-500 shrink-0">
                  {exp.period}
                  {exp.location ? ` | ${exp.location}` : ""}
                </div>
              </div>
              {exp.highlights.filter(Boolean).length > 0 && (
                <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[11.5px] text-slate-700">
                  {exp.highlights.filter(Boolean).map((h, j) => (
                    <li key={j}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    );

  const renderProjects = () =>
    content.projects.length > 0 && (
      <section className="mb-3.5">
        <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-2 ${headingClass}`}>
          {L.projects}
        </h2>
        <div className="space-y-2">
          {content.projects.map((pr, i) => (
            <div key={i}>
              <div className="flex justify-between items-baseline gap-2 text-[12px]">
                <div>
                  <span className="font-bold text-slate-900">{pr.name}</span>
                  {pr.role && <span className="text-slate-600"> ({pr.role})</span>}
                </div>
                <span className="text-[10.5px] text-slate-500">{pr.period}</span>
              </div>
              {pr.techStack && (
                <div className="text-[10.5px] italic text-slate-500">Tech: {pr.techStack}</div>
              )}
              {pr.description && <p className="text-[11.5px] text-slate-700 mt-0.5">{pr.description}</p>}
            </div>
          ))}
        </div>
      </section>
    );

  const renderEducation = () =>
    content.education.length > 0 && (
      <section className="mb-3.5">
        <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-2 ${headingClass}`}>
          {L.education}
        </h2>
        <div className="space-y-1.5">
          {content.education.map((ed, i) => (
            <div key={i} className="text-[11.5px]">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <span className="font-bold text-slate-900">{ed.school}</span>
                  {ed.degree && <span className="text-slate-700"> — {ed.degree}</span>}
                </div>
                <span className="text-[10.5px] text-slate-500 shrink-0">{ed.period}</span>
              </div>
              {ed.details && <div className="text-[11px] text-slate-600">{ed.details}</div>}
            </div>
          ))}
        </div>
      </section>
    );

  const renderCerts = () =>
    content.certifications.length > 0 && (
      <section className="mb-3.5">
        <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-2 ${headingClass}`}>
          {L.certifications}
        </h2>
        <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-700">
          {content.certifications.map((c, i) => (
            <li key={i}>
              <span className="font-semibold text-slate-900">{c.name}</span>
              {c.issuer && ` — ${c.issuer}`}
              {c.year && ` (${c.year})`}
            </li>
          ))}
        </ul>
      </section>
    );

  const renderLangs = () =>
    content.languages.length > 0 && (
      <section className="mb-2">
        <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-2 ${headingClass}`}>
          {L.languages}
        </h2>
        <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-700">
          {content.languages.map((l, i) => (
            <li key={i}>
              <span className="font-semibold text-slate-900">{l.name}: </span>
              {l.level}
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <div className="keep-colors bg-white shadow-md border border-slate-200 rounded-md p-4 sm:p-7 sm:min-h-[842px] text-slate-800 leading-relaxed">
      <div
        className={`border-b-2 pb-2.5 mb-4 ${accentClass} ${
          layoutKey === "executive-clean" ? "text-center" : ""
        }`}
      >
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          {p.fullName || (language === "vi" ? "Họ và Tên" : "Full Name")}
        </h1>
        {p.jobTitle && <div className={`text-sm font-semibold mt-0.5 ${headingClass}`}>{p.jobTitle}</div>}
        {contacts.length > 0 && (
          <div
            className={`text-[11px] text-slate-500 mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5 ${
              layoutKey === "executive-clean" ? "justify-center" : ""
            }`}
          >
            {contacts.map((c, idx) => (
              <span key={idx}>
                {idx > 0 && <span className="mr-2 text-slate-300">•</span>}
                {c}
              </span>
            ))}
          </div>
        )}
      </div>

      {layoutKey === "modern-two-col" ? (
        <div className="grid grid-cols-12 gap-5 items-start">
          <aside className="col-span-4 bg-slate-50 rounded-md p-3 border border-slate-100">
            {content.skillGroups.length > 0 && (
              <section className="mb-3.5">
                <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-2 ${headingClass}`}>
                  {L.skills}
                </h2>
                {renderSkills()}
              </section>
            )}
            {renderCerts()}
            {renderLangs()}
            {renderEducation()}
          </aside>
          <div className="col-span-8">
            {content.summary && (
              <section className="mb-3.5">
                <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1.5 ${headingClass}`}>
                  {L.summary}
                </h2>
                <p className="text-[11.5px] text-slate-700 text-justify">{content.summary}</p>
              </section>
            )}
            {renderExperience()}
            {renderProjects()}
          </div>
        </div>
      ) : (
        <>
          {content.summary && (
            <section className="mb-3.5">
              <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1.5 ${headingClass}`}>
                {L.summary}
              </h2>
              <p className="text-[11.5px] text-slate-700 text-justify">{content.summary}</p>
            </section>
          )}
          {content.skillGroups.length > 0 && (
            <section className="mb-3.5">
              <h2 className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-2 ${headingClass}`}>
                {L.skills}
              </h2>
              {renderSkills()}
            </section>
          )}
          {renderExperience()}
          {renderProjects()}
          {renderEducation()}
          {renderCerts()}
          {renderLangs()}
        </>
      )}
    </div>
  );
}
