import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-response";

const updateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  domain: z.string().trim().min(2).optional(),
  subDomain: z.string().trim().optional(),
  layoutKey: z.enum(["skill-matrix", "modern-two-col", "minimal-ats", "executive-clean"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const data = updateSchema.parse(await req.json());

    const template = await prisma.template.update({
      where: { id },
      data,
    });
    return NextResponse.json({ template });
  } catch (err) {
    return handleApiError(err);
  }
}
