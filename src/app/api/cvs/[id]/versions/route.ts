import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cvContentSchema } from "@/lib/cv-schema";
import { handleApiError } from "@/lib/api-response";

const createVersionSchema = z.object({
  label: z.string().trim().min(1).optional(),
  note: z.string().trim().optional(),
  contentVi: cvContentSchema,
  contentEn: cvContentSchema,
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const data = createVersionSchema.parse(await req.json());

    const cv = await prisma.cvDocument.findFirst({
      where: { id, userId: user.id },
      include: {
        versions: { orderBy: { versionNumber: "desc" }, take: 1 },
      },
    });
    if (!cv) {
      return NextResponse.json({ error: "Không tìm thấy CV." }, { status: 404 });
    }

    const nextNum = (cv.versions[0]?.versionNumber || 0) + 1;
    const label = data.label || `v${nextNum}.0`;

    const version = await prisma.$transaction(async (tx) => {
      const created = await tx.cvVersion.create({
        data: {
          cvDocumentId: cv.id,
          versionNumber: nextNum,
          label,
          note: data.note || "",
          contentVi: JSON.stringify(data.contentVi),
          contentEn: JSON.stringify(data.contentEn),
        },
      });

      await tx.cvDocument.update({
        where: { id: cv.id },
        data: { currentVersionId: created.id },
      });

      return created;
    });

    return NextResponse.json({ version }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
