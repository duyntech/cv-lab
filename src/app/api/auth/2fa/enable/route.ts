import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { encryptText } from "@/lib/crypto";
import { generateBackupCodes, hashBackupCode, verifyTotpCode } from "@/lib/totp";
import { handleApiError } from "@/lib/api-response";

const enableSchema = z.object({
  secret: z.string().min(10),
  code: z.string().trim().length(6),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { secret, code } = enableSchema.parse(await req.json());

    if (!verifyTotpCode(secret, code)) {
      return NextResponse.json(
        { error: "Mã xác thực 6 số không đúng. Vui lòng kiểm tra lại Google Authenticator." },
        { status: 400 }
      );
    }

    const backupCodes = generateBackupCodes(8);
    const hashedCodes = backupCodes.map(hashBackupCode);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        totpEnabled: true,
        totpSecretEnc: encryptText(secret),
        backupCodesHash: JSON.stringify(hashedCodes),
      },
    });

    return NextResponse.json({
      success: true,
      backupCodes,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
