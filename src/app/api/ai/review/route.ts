import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { callAiJson, resolveAiConfig, type AiProviderType } from "@/lib/ai/provider";
import { buildReviewPrompt } from "@/lib/ai/prompts";
import { cvContentSchema } from "@/lib/cv-schema";
import { handleApiError } from "@/lib/api-response";

const reviewSchema = z.object({
  cvVersionId: z.string().optional(),
  content: cvContentSchema,
  language: z.enum(["vi", "en"]),
  domain: z.string().default("IT"),
  provider: z.enum(["GEMINI", "OPENAI", "ANTHROPIC", "CUSTOM"]).optional(),
});

interface ReviewResult {
  overallScore: number;
  atsScore: number;
  skillsScore: number;
  impactScore: number;
  summaryVerdict: string;
  strengths: string[];
  improvements: string[];
  missingSkills: string[];
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = reviewSchema.parse(await req.json());

    const aiConfig = await resolveAiConfig(user.id, body.provider as AiProviderType | undefined);
    const { systemPrompt, userPrompt } = buildReviewPrompt({
      content: body.content,
      language: body.language,
      domain: body.domain,
    });

    const review = await callAiJson<ReviewResult>(aiConfig, systemPrompt, userPrompt);
    const overallScore = Math.max(0, Math.min(100, Math.round(Number(review.overallScore) || 75)));

    if (body.cvVersionId) {
      await prisma.aiReviewLog.create({
        data: {
          cvVersionId: body.cvVersionId,
          language: body.language,
          providerUsed: aiConfig.provider,
          modelUsed: aiConfig.modelName,
          overallScore,
          feedbackJson: JSON.stringify(review),
        },
      });
    }

    return NextResponse.json({
      review: { ...review, overallScore },
      providerUsed: aiConfig.provider,
      modelUsed: aiConfig.modelName,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
