import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-response";

export async function GET(req: Request) {
  try {
    await requireUser();
    const { searchParams } = new URL(req.url);
    const domain = searchParams.get("domain");

    const templates = await prisma.template.findMany({
      where: {
        isActive: true,
        ...(domain && domain !== "ALL" ? { domain } : {}),
      },
      orderBy: [{ domain: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({ templates });
  } catch (err) {
    return handleApiError(err);
  }
}
