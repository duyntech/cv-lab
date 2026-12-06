import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cvContentSchema } from "@/lib/cv-schema";
import { handleApiError } from "@/lib/api-response";

const createCvSchema = z.object({
  templateId: z.string().min(1),
  title: z.string().trim().min(1, "Vui lòng nhập tên CV"),
  domain: z.string().trim().optional(),
  tags: z.array(z.string()).default([]),
  defaultLanguage: z.enum(["vi", "en"]).default("vi"),
  initialContentVi: cvContentSchema.optional(),
  initialContentEn: cvContentSchema.optional(),
  note: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const domain = searchParams.get("domain");
    const q = searchParams.get("q")?.trim().toLowerCase();

    const cvs = await prisma.cvDocument.findMany({
      where: {
        userId: user.id,
        ...(domain && domain !== "ALL" ? { domain } : {}),
      },
      include: {
        template: {
          select: { id: true, name: true, layoutKey: true, domain: true, subDomain: true },
        },
        parentCv: {
          select: { id: true, title: true },
        },
        _count: {
          select: { versions: true, variants: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const filtered = q
      ? cvs.filter(
          (cv) =>
            cv.title.toLowerCase().includes(q) ||
            cv.domain.toLowerCase().includes(q) ||
            cv.tags.toLowerCase().includes(q)
        )
      : cvs;

    return NextResponse.json({ cvs: filtered });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = createCvSchema.parse(await req.json());

    const template = await prisma.template.findUnique({
      where: { id: data.templateId },
    });
    if (!template) {
      return NextResponse.json({ error: "Không tìm thấy template mẫu." }, { status: 404 });
    }

    const contentVi = data.initialContentVi
      ? JSON.stringify(data.initialContentVi)
      : template.defaultContentVi;
    const contentEn = data.initialContentEn
      ? JSON.stringify(data.initialContentEn)
      : template.defaultContentEn;

    const cv = await prisma.$transaction(async (tx) => {
      const doc = await tx.cvDocument.create({
        data: {
          userId: user.id,
          templateId: template.id,
          title: data.title,
          domain: data.domain || template.domain,
          tags: JSON.stringify(data.tags),
          defaultLanguage: data.defaultLanguage,
        },
      });

      const version = await tx.cvVersion.create({
        data: {
          cvDocumentId: doc.id,
          versionNumber: 1,
          label: "v1.0",
          note: data.note || "Phiên bản khởi tạo",
          contentVi,
          contentEn,
        },
      });

      return tx.cvDocument.update({
        where: { id: doc.id },
        data: { currentVersionId: version.id },
        include: {
          template: true,
          versions: true,
        },
      });
    });

    return NextResponse.json({ cv }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
