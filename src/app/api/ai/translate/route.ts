import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { callAiJson, resolveAiConfig, type AiProviderType } from "@/lib/ai/provider";
import { buildTranslatePrompt } from "@/lib/ai/prompts";
import { cvContentSchema, parseCvContent } from "@/lib/cv-schema";
import { handleApiError } from "@/lib/api-response";

const translateSchema = z.object({
  content: cvContentSchema,
  from: z.enum(["vi", "en"]),
  to: z.enum(["vi", "en"]),
  provider: z.enum(["GEMINI", "OPENAI", "ANTHROPIC", "CUSTOM"]).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = translateSchema.parse(await req.json());

    if (body.from === body.to) {
      return NextResponse.json({ translated: body.content });
    }

    const aiConfig = await resolveAiConfig(user.id, body.provider as AiProviderType | undefined);
    const { systemPrompt, userPrompt } = buildTranslatePrompt(body);

    const translatedRaw = await callAiJson<unknown>(aiConfig, systemPrompt, userPrompt);
    const translated = parseCvContent(translatedRaw);

    return NextResponse.json({
      translated,
      providerUsed: aiConfig.provider,
      modelUsed: aiConfig.modelName,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
