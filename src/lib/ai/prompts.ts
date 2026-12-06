import type { CvContent } from "@/lib/cv-schema";

const CV_CONTENT_STRUCTURE = `{
  "personalInfo": {
    "fullName": "string",
    "jobTitle": "string",
    "email": "string",
    "phone": "string",
    "location": "string",
    "website": "string",
    "linkedin": "string"
  },
  "summary": "string (2-3 concise sentences)",
  "skillGroups": [{ "category": "string", "items": ["string"] }],
  "experiences": [{ "company": "string", "role": "string", "period": "string", "location": "string", "highlights": ["string (action verb + measurable impact)"] }],
  "projects": [{ "name": "string", "role": "string", "period": "string", "techStack": "string", "description": "string" }],
  "education": [{ "school": "string", "degree": "string", "period": "string", "details": "string" }],
  "certifications": [{ "name": "string", "issuer": "string", "year": "string" }],
  "languages": [{ "name": "string", "level": "string" }]
}`;

export function buildGenerateCvPrompt(input: {
  careerSummary: string;
  targetDomain?: string;
  templates: Array<{ id: string; slug: string; name: string; domain: string; subDomain: string | null }>;
}) {
  const systemPrompt = `You are an expert bilingual (Vietnamese & English) ATS CV strategist.
Your task:
1. Analyze the user's free-form career summary & work experience.
2. Pick the SINGLE best-matching template from the provided template list.
3. Extract and organize their experience into a clean, skill-first, ATS-friendly bilingual CV (both Vietnamese "contentVi" and English "contentEn").
4. Group technical/domain skills logically into 3-4 skillGroups. Turn work experience into strong, concise bullet points. Do NOT invent fake companies or degrees that are not implied; leave unknown contact fields empty "".
5. Return ONLY valid JSON matching the exact schema below.`;

  const userPrompt = `Available templates:
${JSON.stringify(input.templates, null, 2)}

Target domain hint (optional): ${input.targetDomain || "Auto-detect"}

User's Career Summary & Experience:
"""
${input.careerSummary}
"""

Return JSON strictly in this format:
{
  "recommendedTemplateId": "string (must be one of the template ids above)",
  "suggestedTitle": "string (short CV title, e.g. 'CV Senior Backend Developer')",
  "detectedDomain": "IT | ACCOUNTING | HR | SALES | MARKETING | OTHER",
  "reasoningVi": "string (1-2 sentences in Vietnamese explaining why this template & skill grouping fit best)",
  "contentVi": ${CV_CONTENT_STRUCTURE},
  "contentEn": ${CV_CONTENT_STRUCTURE}
}`;

  return { systemPrompt, userPrompt };
}

export function buildTranslatePrompt(input: {
  content: CvContent;
  from: "vi" | "en";
  to: "vi" | "en";
}) {
  const fromLabel = input.from === "vi" ? "Vietnamese" : "English";
  const toLabel = input.to === "vi" ? "Vietnamese" : "English";

  const systemPrompt = `You are a professional bilingual CV translator (${fromLabel} to ${toLabel}).
Translate the CV JSON accurately into natural, ATS-friendly ${toLabel} resume prose.
Rules:
- Preserve the exact JSON structure and keys.
- Keep technical terms, frameworks, certifications, emails, URLs, and proper company names intact where appropriate.
- Return ONLY valid JSON matching the exact input schema.`;

  const userPrompt = `Translate this CV JSON from ${fromLabel} to ${toLabel}:
${JSON.stringify(input.content, null, 2)}`;

  return { systemPrompt, userPrompt };
}

export function buildReviewPrompt(input: {
  content: CvContent;
  language: "vi" | "en";
  domain: string;
}) {
  const systemPrompt = `You are a senior recruiter and ATS CV reviewer.
Evaluate the provided CV for the "${input.domain}" industry.
Provide actionable, honest, specific feedback in Vietnamese (even if the CV is in English, explain your critique clearly in Vietnamese so the user can act immediately).
Return ONLY valid JSON.`;

  const userPrompt = `CV Language: ${input.language.toUpperCase()}
Domain: ${input.domain}
CV JSON:
${JSON.stringify(input.content, null, 2)}

Return JSON strictly in this format:
{
  "overallScore": 0-100,
  "atsScore": 0-100,
  "skillsScore": 0-100,
  "impactScore": 0-100,
  "summaryVerdict": "string (2 sentences overall assessment in Vietnamese)",
  "strengths": ["string (3-4 key strengths in Vietnamese)"],
  "improvements": ["string (3-5 concrete improvements in Vietnamese)"],
  "missingSkills": ["string (relevant skills for this domain that could be added if applicable)"]
}`;

  return { systemPrompt, userPrompt };
}

export function buildRewritePrompt(input: {
  text: string;
  section: "summary" | "experience";
  language: "vi" | "en";
  domain: string;
}) {
  const langName = input.language === "vi" ? "Vietnamese" : "English";
  const systemPrompt = `You are an expert ATS resume writer for the "${input.domain}" domain.
Rewrite the provided text in ${langName} to be sharper, skill-focused, and impact-oriented (STAR method, strong action verbs, concise).
Return ONLY valid JSON: { "rewritten": "string" } (for experience bullets, separate lines with "\\n").`;

  const userPrompt = `Section: ${input.section}
Original text:
"""
${input.text}
"""`;

  return { systemPrompt, userPrompt };
}

export function buildJdMatchPrompt(input: {
  content: CvContent;
  language: "vi" | "en";
  domain: string;
  jobDescription: string;
}) {
  const langName = input.language === "vi" ? "Vietnamese" : "English";
  const systemPrompt = `You are a senior technical recruiter and ATS expert for the "${input.domain}" domain.
Compare the candidate CV against the job description (JD) and help the candidate tailor the CV for this job.
STRICT HONESTY RULES:
- Never invent experience, employers, degrees, certifications, metrics or skills the CV does not contain.
- "tailoredSummary" may only re-phrase and re-prioritize facts already present in the CV.
- "prioritizedSkillGroups" must only contain skills that already exist in the CV's skillGroups (you may reorder groups and items, and rename categories).
- Skills the candidate lacks go into "missingKeywords" only.
Write analysis fields (verdict, suggestions) in Vietnamese. Write CV fields (tailoredSummary, tailoredJobTitle, prioritizedSkillGroups) in ${langName}.
Return ONLY valid JSON.`;

  const userPrompt = `CV language: ${input.language.toUpperCase()}
CV JSON:
${JSON.stringify(input.content, null, 2)}

JOB DESCRIPTION:
"""
${input.jobDescription}
"""

Return JSON strictly in this format:
{
  "matchScore": 0-100,
  "detectedJobTitle": "string (position name found in the JD)",
  "detectedCompany": "string (company name if present, else empty)",
  "verdict": "string (2-3 sentences in Vietnamese)",
  "matchedSkills": ["string (JD requirements the CV already covers)"],
  "missingKeywords": ["string (important JD keywords/skills absent from the CV)"],
  "suggestions": ["string (3-6 concrete, honest tailoring actions in Vietnamese)"],
  "tailoredJobTitle": "string (${langName})",
  "tailoredSummary": "string (${langName}, 2-4 sentences)",
  "prioritizedSkillGroups": [{ "category": "string", "items": ["string"] }]
}`;

  return { systemPrompt, userPrompt };
}
