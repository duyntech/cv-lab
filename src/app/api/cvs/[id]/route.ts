import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cvContentSchema } from "@/lib/cv-schema";
import { handleApiError } from "@/lib/api-response";

const updateCvSchema = z.object({
  title: z.string().trim().min(1).optional(),
  templateId: z.string().min(1).optional(),
  domain: z.string().trim().min(1).optional(),
  tags: z.array(z.string()).optional(),
  defaultLanguage: z.enum(["vi", "en"]).optional(),
  contentVi: cvContentSchema.optional(),
  contentEn: cvContentSchema.optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const cv = await prisma.cvDocument.findFirst({
      where: { id, userId: user.id },
      include: {
        template: true,
        parentCv: { select: { id: true, title: true } },
        variants: { select: { id: true, title: true, updatedAt: true } },
        versions: {
          orderBy: { versionNumber: "desc" },
          include: {
            aiReviews: {
              orderBy: { createdAt: "desc" },
              take: 3,
            },
          },
        },
      },
    });

    if (!cv) {
      return NextResponse.json({ error: "Không tìm thấy CV." }, { status: 404 });
    }

    return NextResponse.json({ cv });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const data = updateCvSchema.parse(await req.json());

    const existing = await prisma.cvDocument.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy CV." }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (existing.currentVersionId && (data.contentVi || data.contentEn)) {
        await tx.cvVersion.update({
          where: { id: existing.currentVersionId },
          data: {
            ...(data.contentVi ? { contentVi: JSON.stringify(data.contentVi) } : {}),
            ...(data.contentEn ? { contentEn: JSON.stringify(data.contentEn) } : {}),
          },
        });
      }

      return tx.cvDocument.update({
        where: { id },
        data: {
          ...(data.title !== undefined ? { title: data.title } : {}),
          ...(data.templateId !== undefined ? { templateId: data.templateId } : {}),
          ...(data.domain !== undefined ? { domain: data.domain } : {}),
          ...(data.tags !== undefined ? { tags: JSON.stringify(data.tags) } : {}),
          ...(data.defaultLanguage !== undefined ? { defaultLanguage: data.defaultLanguage } : {}),
        },
        include: {
          template: true,
          versions: { orderBy: { versionNumber: "desc" } },
        },
      });
    });

    return NextResponse.json({ cv: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const existing = await prisma.cvDocument.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy CV." }, { status: 404 });
    }

    await prisma.cvDocument.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
