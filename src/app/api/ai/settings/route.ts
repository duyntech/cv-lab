import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { decryptText, encryptText, maskApiKey } from "@/lib/crypto";
import { AI_PROVIDER_DEFAULTS } from "@/lib/ai/provider";
import { handleApiError } from "@/lib/api-response";

const saveConfigSchema = z.object({
  provider: z.enum(["GEMINI", "OPENAI", "ANTHROPIC", "CUSTOM"]),
  modelName: z.string().trim().min(1),
  baseUrl: z.string().trim().optional().nullable(),
  apiKey: z.string().trim().optional(),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  try {
    const user = await requireUser();
    const configs = await prisma.aiProviderConfig.findMany({
      where: { userId: user.id },
      orderBy: { provider: "asc" },
    });

    const formatted = configs.map((c) => {
      let masked = "••••••••";
      try {
        masked = maskApiKey(decryptText(c.apiKeyEnc));
      } catch {
        // ignore
      }
      return {
        id: c.id,
        provider: c.provider,
        modelName: c.modelName,
        baseUrl: c.baseUrl,
        isDefault: c.isDefault,
        maskedApiKey: masked,
        hasKey: true,
        updatedAt: c.updatedAt,
      };
    });

    return NextResponse.json({
      configs: formatted,
      providers: AI_PROVIDER_DEFAULTS,
      hasEnvGeminiFallback: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = saveConfigSchema.parse(await req.json());

    const existing = await prisma.aiProviderConfig.findUnique({
      where: {
        userId_provider: {
          userId: user.id,
          provider: data.provider,
        },
      },
    });

    if (!existing && !data.apiKey) {
      return NextResponse.json(
        { error: "Vui lòng nhập API Key cho nhà cung cấp này." },
        { status: 400 }
      );
    }

    const saved = await prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.aiProviderConfig.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }

      if (existing) {
        return tx.aiProviderConfig.update({
          where: { id: existing.id },
          data: {
            modelName: data.modelName,
            baseUrl: data.baseUrl || null,
            isDefault: data.isDefault,
            ...(data.apiKey ? { apiKeyEnc: encryptText(data.apiKey) } : {}),
          },
        });
      }

      return tx.aiProviderConfig.create({
        data: {
          userId: user.id,
          provider: data.provider,
          modelName: data.modelName,
          baseUrl: data.baseUrl || null,
          apiKeyEnc: encryptText(data.apiKey!),
          isDefault: data.isDefault,
        },
      });
    });

    return NextResponse.json({
      config: {
        id: saved.id,
        provider: saved.provider,
        modelName: saved.modelName,
        baseUrl: saved.baseUrl,
        isDefault: saved.isDefault,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const provider = searchParams.get("provider");
    if (!provider) {
      return NextResponse.json({ error: "Thiếu tham số provider." }, { status: 400 });
    }

    await prisma.aiProviderConfig.deleteMany({
      where: { userId: user.id, provider },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
