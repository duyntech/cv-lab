import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { callAiJson, resolveAiConfig, type AiProviderType } from "@/lib/ai/provider";
import { buildRewritePrompt } from "@/lib/ai/prompts";
import { handleApiError } from "@/lib/api-response";

const rewriteSchema = z.object({
  text: z.string().trim().min(5),
  section: z.enum(["summary", "experience"]),
  language: z.enum(["vi", "en"]),
  domain: z.string().default("IT"),
  provider: z.enum(["GEMINI", "OPENAI", "ANTHROPIC", "CUSTOM"]).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = rewriteSchema.parse(await req.json());

    const aiConfig = await resolveAiConfig(user.id, body.provider as AiProviderType | undefined);
    const { systemPrompt, userPrompt } = buildRewritePrompt(body);

    const result = await callAiJson<{ rewritten: string }>(aiConfig, systemPrompt, userPrompt);

    return NextResponse.json({
      rewritten: result.rewritten || body.text,
      providerUsed: aiConfig.provider,
      modelUsed: aiConfig.modelName,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
