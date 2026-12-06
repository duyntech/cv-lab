import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import {
  createPending2faToken,
  PENDING_2FA_COOKIE_NAME,
  setSessionCookie,
} from "@/lib/auth";
import { handleApiError } from "@/lib/api-response";

const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = loginSchema.parse(await req.json());
    const user = await prisma.user.findUnique({
      where: { username: body.username },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Tài khoản không tồn tại hoặc đã bị khóa." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Tên đăng nhập hoặc mật khẩu không đúng." },
        { status: 401 }
      );
    }

    if (user.totpEnabled && user.totpSecretEnc) {
      const pendingToken = await createPending2faToken(user.id);
      const cookieStore = await cookies();
      cookieStore.set(PENDING_2FA_COOKIE_NAME, pendingToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 5,
      });
      return NextResponse.json({
        requires2fa: true,
        message: "Vui lòng nhập mã xác thực 6 số từ Google Authenticator.",
      });
    }

    await setSessionCookie({
      userId: user.id,
      username: user.username,
      role: user.role === "ADMIN" ? "ADMIN" : "USER",
    });

    return NextResponse.json({
      requires2fa: false,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        totpEnabled: user.totpEnabled,
        mustChangePassword: user.mustChangePassword,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
