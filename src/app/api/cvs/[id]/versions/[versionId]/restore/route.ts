import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-response";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string; versionId: string }> }
) {
  try {
    const user = await requireUser();
    const { id, versionId } = await context.params;

    const cv = await prisma.cvDocument.findFirst({
      where: { id, userId: user.id },
      include: {
        versions: { orderBy: { versionNumber: "desc" }, take: 1 },
      },
    });
    if (!cv) {
      return NextResponse.json({ error: "Không tìm thấy CV." }, { status: 404 });
    }

    const target = await prisma.cvVersion.findFirst({
      where: { id: versionId, cvDocumentId: id },
    });
    if (!target) {
      return NextResponse.json({ error: "Không tìm thấy phiên bản cần khôi phục." }, { status: 404 });
    }

    const nextNum = (cv.versions[0]?.versionNumber || 0) + 1;
    const restored = await prisma.$transaction(async (tx) => {
      const created = await tx.cvVersion.create({
        data: {
          cvDocumentId: cv.id,
          versionNumber: nextNum,
          label: `v${nextNum}.0`,
          note: `Khôi phục từ ${target.label}`,
          contentVi: target.contentVi,
          contentEn: target.contentEn,
        },
      });

      await tx.cvDocument.update({
        where: { id: cv.id },
        data: { currentVersionId: created.id },
      });

      return created;
    });

    return NextResponse.json({ version: restored });
  } catch (err) {
    return handleApiError(err);
  }
}
