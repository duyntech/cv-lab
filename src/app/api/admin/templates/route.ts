import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { emptyCvContent } from "@/lib/cv-schema";
import { handleApiError } from "@/lib/api-response";

const createTemplateSchema = z.object({
  name: z.string().trim().min(2),
  domain: z.string().trim().min(2),
  subDomain: z.string().trim().optional(),
  layoutKey: z.enum(["skill-matrix", "modern-two-col", "minimal-ats", "executive-clean"]),
  descriptionVi: z.string().trim().default(""),
  descriptionEn: z.string().trim().default(""),
});

export async function GET() {
  try {
    await requireAdmin();
    const templates = await prisma.template.findMany({
      orderBy: [{ domain: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ templates });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const data = createTemplateSchema.parse(await req.json());
    const slug = `${data.domain.toLowerCase()}-${Date.now()}`;
    const emptyJson = JSON.stringify(emptyCvContent());

    const template = await prisma.template.create({
      data: {
        slug,
        name: data.name,
        domain: data.domain.toUpperCase(),
        subDomain: data.subDomain || null,
        layoutKey: data.layoutKey,
        descriptionVi: data.descriptionVi,
        descriptionEn: data.descriptionEn,
        defaultContentVi: emptyJson,
        defaultContentEn: emptyJson,
        isActive: true,
      },
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
