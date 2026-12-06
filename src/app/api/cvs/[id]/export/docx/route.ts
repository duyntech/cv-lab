import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { parseCvContent } from "@/lib/cv-schema";
import { generateCvDocxBuffer } from "@/lib/export/docx";
import { handleApiError } from "@/lib/api-response";

const exportSchema = z.object({
  language: z.enum(["vi", "en"]).default("vi"),
  versionId: z.string().optional(),
});

function safeFileName(input: string): string {
  return (
    input
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "") || "CV"
  );
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const { language, versionId } = exportSchema.parse(await req.json().catch(() => ({})));

    const cv = await prisma.cvDocument.findFirst({
      where: { id, userId: user.id },
      include: {
        versions: { orderBy: { versionNumber: "desc" } },
      },
    });
    if (!cv) {
      return NextResponse.json({ error: "Không tìm thấy CV." }, { status: 404 });
    }

    const ver =
      (versionId ? cv.versions.find((v) => v.id === versionId) : null) ||
      (cv.currentVersionId ? cv.versions.find((v) => v.id === cv.currentVersionId) : null) ||
      cv.versions[0];

    if (!ver) {
      return NextResponse.json({ error: "CV chưa có dữ liệu phiên bản." }, { status: 400 });
    }

    const content = parseCvContent(language === "en" ? ver.contentEn : ver.contentVi);
    const docxBuffer = await generateCvDocxBuffer(content, language);
    const filename = `${safeFileName(cv.title)}_${language.toUpperCase()}_${safeFileName(ver.label)}.docx`;

    return new NextResponse(new Uint8Array(docxBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
