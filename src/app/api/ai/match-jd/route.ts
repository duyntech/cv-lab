import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { callAiJson, resolveAiConfig, type AiProviderType } from "@/lib/ai/provider";
import { buildJdMatchPrompt } from "@/lib/ai/prompts";
import { cvContentSchema } from "@/lib/cv-schema";
import { handleApiError } from "@/lib/api-response";

const matchSchema = z.object({
  content: cvContentSchema,
  language: z.enum(["vi", "en"]),
  domain: z.string().default("IT"),
  jobDescription: z
    .string()
    .trim()
    .min(50, "Mô tả công việc quá ngắn (tối thiểu 50 ký tự).")
    .max(15000, "Mô tả công việc quá dài (tối đa 15.000 ký tự)."),
  provider: z.enum(["GEMINI", "OPENAI", "ANTHROPIC", "CUSTOM"]).optional(),
});

interface RawMatchResult {
  matchScore?: number;
  detectedJobTitle?: string;
  detectedCompany?: string;
  verdict?: string;
  matchedSkills?: string[];
  missingKeywords?: string[];
  suggestions?: string[];
  tailoredJobTitle?: string;
  tailoredSummary?: string;
  prioritizedSkillGroups?: Array<{ category?: string; items?: string[] }>;
}

const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "").map((x) => x.trim()) : [];

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = matchSchema.parse(await req.json());

    const aiConfig = await resolveAiConfig(user.id, body.provider as AiProviderType | undefined);
    const { systemPrompt, userPrompt } = buildJdMatchPrompt({
      content: body.content,
      language: body.language,
      domain: body.domain,
      jobDescription: body.jobDescription,
    });

    const raw = await callAiJson<RawMatchResult>(aiConfig, systemPrompt, userPrompt);

    // Guardrail: only keep skills that genuinely exist in the CV (no fabricated skills).
    const existing = new Map<string, string>();
    for (const g of body.content.skillGroups) {
      for (const item of g.items) existing.set(norm(item), item);
    }
    const used = new Set<string>();
    const prioritizedSkillGroups = (Array.isArray(raw.prioritizedSkillGroups) ? raw.prioritizedSkillGroups : [])
      .map((g) => ({
        category: typeof g?.category === "string" ? g.category.trim() : "",
        items: strArr(g?.items)
          .map((it) => existing.get(norm(it)))
          .filter((it): it is string => {
            if (!it || used.has(norm(it))) return false;
            used.add(norm(it));
            return true;
          }),
      }))
      .filter((g) => g.items.length > 0);
    // Append any original skills the AI dropped so applying never loses data
    const leftovers = [...existing.entries()].filter(([k]) => !used.has(k)).map(([, v]) => v);
    if (prioritizedSkillGroups.length > 0 && leftovers.length > 0) {
      prioritizedSkillGroups.push({
        category: body.language === "vi" ? "Kỹ năng khác" : "Other skills",
        items: leftovers,
      });
    }

    const result = {
      matchScore: Math.max(0, Math.min(100, Math.round(Number(raw.matchScore) || 0))),
      detectedJobTitle: (raw.detectedJobTitle ?? "").trim(),
      detectedCompany: (raw.detectedCompany ?? "").trim(),
      verdict: (raw.verdict ?? "").trim(),
      matchedSkills: strArr(raw.matchedSkills),
      missingKeywords: strArr(raw.missingKeywords),
      suggestions: strArr(raw.suggestions),
      tailoredJobTitle: (raw.tailoredJobTitle ?? "").trim(),
      tailoredSummary: (raw.tailoredSummary ?? "").trim(),
      prioritizedSkillGroups,
    };

    return NextResponse.json({
      result,
      providerUsed: aiConfig.provider,
      modelUsed: aiConfig.modelName,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
