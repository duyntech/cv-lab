import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import {
  PENDING_2FA_COOKIE_NAME,
  setSessionCookie,
  verifyPending2faToken,
} from "@/lib/auth";
import { decryptText } from "@/lib/crypto";
import { hashBackupCode, verifyTotpCode } from "@/lib/totp";
import { handleApiError } from "@/lib/api-response";

const verifySchema = z.object({
  code: z.string().trim().min(6),
});

export async function POST(req: Request) {
  try {
    const { code } = verifySchema.parse(await req.json());
    const cookieStore = await cookies();
    const pendingToken = cookieStore.get(PENDING_2FA_COOKIE_NAME)?.value;

    if (!pendingToken) {
      return NextResponse.json(
        { error: "Phiên xác thực 2FA đã hết hạn. Vui lòng đăng nhập lại." },
        { status: 401 }
      );
    }

    const userId = await verifyPending2faToken(pendingToken);
    if (!userId) {
      return NextResponse.json(
        { error: "Phiên xác thực 2FA không hợp lệ." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.isActive || !user.totpEnabled || !user.totpSecretEnc) {
      return NextResponse.json({ error: "Không thể xác thực tài khoản." }, { status: 401 });
    }

    const secret = decryptText(user.totpSecretEnc);
    let verified = verifyTotpCode(secret, code);

    // Allow one-time backup code fallback
    if (!verified && user.backupCodesHash) {
      try {
        const hashedList: string[] = JSON.parse(user.backupCodesHash);
        const inputHash = hashBackupCode(code);
        const idx = hashedList.indexOf(inputHash);
        if (idx !== -1) {
          verified = true;
          hashedList.splice(idx, 1);
          await prisma.user.update({
            where: { id: user.id },
            data: { backupCodesHash: JSON.stringify(hashedList) },
          });
        }
      } catch {
        // ignore invalid json
      }
    }

    if (!verified) {
      return NextResponse.json(
        { error: "Mã xác thực 2FA hoặc mã dự phòng không đúng." },
        { status: 401 }
      );
    }

    cookieStore.delete(PENDING_2FA_COOKIE_NAME);
    await setSessionCookie({
      userId: user.id,
      username: user.username,
      role: user.role === "ADMIN" ? "ADMIN" : "USER",
    });

    return NextResponse.json({
      success: true,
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
