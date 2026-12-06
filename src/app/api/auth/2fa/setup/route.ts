import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { generateQrDataUrl, generateTotpSecret } from "@/lib/totp";
import { handleApiError } from "@/lib/api-response";

export async function POST() {
  try {
    const user = await requireUser();
    const { secret, otpauthUrl } = generateTotpSecret(user.username);
    const qrDataUrl = await generateQrDataUrl(otpauthUrl);

    return NextResponse.json({
      secret,
      otpauthUrl,
      qrDataUrl,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
