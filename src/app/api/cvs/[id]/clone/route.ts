import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-response";

const cloneSchema = z.object({
  title: z.string().trim().min(1).optional(),
  tags: z.array(z.string()).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = cloneSchema.parse(await req.json().catch(() => ({})));

    const source = await prisma.cvDocument.findFirst({
      where: { id, userId: user.id },
      include: {
        versions: { orderBy: { versionNumber: "desc" }, take: 1 },
      },
    });
    if (!source) {
      return NextResponse.json({ error: "Không tìm thấy CV gốc." }, { status: 404 });
    }

    const activeVersion =
      (source.currentVersionId
        ? await prisma.cvVersion.findUnique({ where: { id: source.currentVersionId } })
        : null) || source.versions[0];

    if (!activeVersion) {
      return NextResponse.json({ error: "CV gốc chưa có phiên bản dữ liệu." }, { status: 400 });
    }

    const cloned = await prisma.$transaction(async (tx) => {
      const doc = await tx.cvDocument.create({
        data: {
          userId: user.id,
          templateId: source.templateId,
          parentCvId: source.id,
          title: body.title || `${source.title} (Biến thể)`,
          domain: source.domain,
          tags: body.tags ? JSON.stringify(body.tags) : source.tags,
          defaultLanguage: source.defaultLanguage,
        },
      });

      const ver = await tx.cvVersion.create({
        data: {
          cvDocumentId: doc.id,
          versionNumber: 1,
          label: "v1.0",
          note: `Tạo biến thể từ "${source.title}" (${activeVersion.label})`,
          contentVi: activeVersion.contentVi,
          contentEn: activeVersion.contentEn,
        },
      });

      return tx.cvDocument.update({
        where: { id: doc.id },
        data: { currentVersionId: ver.id },
        include: { template: true, versions: true },
      });
    });

    return NextResponse.json({ cv: cloned }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
