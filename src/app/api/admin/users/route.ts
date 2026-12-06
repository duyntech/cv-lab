import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-response";

const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username tối thiểu 3 ký tự")
    .regex(/^[a-zA-Z0-9._-]+$/, "Username chỉ gồm chữ, số, ., _, -"),
  fullName: z.string().trim().min(1, "Vui lòng nhập họ tên"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
  role: z.enum(["ADMIN", "USER"]).default("USER"),
  mustChangePassword: z.boolean().default(false),
});

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        username: true,
        fullName: true,
        role: true,
        isActive: true,
        mustChangePassword: true,
        totpEnabled: true,
        createdAt: true,
        _count: { select: { cvs: true } },
      },
    });
    return NextResponse.json({ users });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const data = createUserSchema.parse(await req.json());

    const exists = await prisma.user.findUnique({ where: { username: data.username } });
    if (exists) {
      return NextResponse.json({ error: "Tên đăng nhập đã tồn tại." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const created = await prisma.user.create({
      data: {
        username: data.username,
        fullName: data.fullName,
        passwordHash,
        role: data.role,
        mustChangePassword: data.mustChangePassword,
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        role: true,
        isActive: true,
        totpEnabled: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
