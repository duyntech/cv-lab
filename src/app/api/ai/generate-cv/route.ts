import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { callAiJson, resolveAiConfig, type AiProviderType } from "@/lib/ai/provider";
import { buildGenerateCvPrompt } from "@/lib/ai/prompts";
import { parseCvContent } from "@/lib/cv-schema";
import { handleApiError } from "@/lib/api-response";

const generateSchema = z.object({
  careerSummary: z.string().trim().min(20, "Vui lòng nhập ít nhất 20 ký tự mô tả quá trình & kinh nghiệm"),
  targetDomain: z.string().optional(),
  provider: z.enum(["GEMINI", "OPENAI", "ANTHROPIC", "CUSTOM"]).optional(),
});

interface GenerateAiResponse {
  recommendedTemplateId: string;
  suggestedTitle: string;
  detectedDomain: string;
  reasoningVi: string;
  contentVi: unknown;
  contentEn: unknown;
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = generateSchema.parse(await req.json());

    const templates = await prisma.template.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, name: true, domain: true, subDomain: true, layoutKey: true },
    });

    if (templates.length === 0) {
      return NextResponse.json({ error: "Hệ thống chưa có template mẫu." }, { status: 400 });
    }

    const aiConfig = await resolveAiConfig(user.id, body.provider as AiProviderType | undefined);
    const { systemPrompt, userPrompt } = buildGenerateCvPrompt({
      careerSummary: body.careerSummary,
      targetDomain: body.targetDomain,
      templates,
    });

    const result = await callAiJson<GenerateAiResponse>(aiConfig, systemPrompt, userPrompt);

    const matchedTemplate =
      templates.find((t) => t.id === result.recommendedTemplateId) ||
      templates.find((t) => t.domain === result.detectedDomain) ||
      templates[0];

    return NextResponse.json({
      recommendedTemplate: matchedTemplate,
      suggestedTitle: result.suggestedTitle || `CV ${matchedTemplate.subDomain || matchedTemplate.domain}`,
      detectedDomain: result.detectedDomain || matchedTemplate.domain,
      reasoningVi: result.reasoningVi || "Template được đề xuất phù hợp với nhóm kỹ năng và kinh nghiệm của bạn.",
      contentVi: parseCvContent(result.contentVi),
      contentEn: parseCvContent(result.contentEn),
      providerUsed: aiConfig.provider,
      modelUsed: aiConfig.modelName,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
