import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

// Ученик (или проктор, смотря кому был отправлен код) вводит код в приложении.
// Если он совпадает и не истёк — сессия теста переводится в IN_PROGRESS
// и фиксируется время старта (от него отсчитывается таймер секции).
export async function POST(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const payload = token ? await verifySessionToken(token) : null;
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { sessionId, code } = await req.json();
  if (!sessionId || !code) {
    return NextResponse.json({ error: "sessionId and code are required" }, { status: 400 });
  }

  const otp = await prisma.otpCode.findFirst({
    where: {
      sessionId,
      purpose: "START_TEST",
      code,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otp) {
    return NextResponse.json({ error: "Invalid or expired code" }, { status: 401 });
  }

  await prisma.otpCode.update({ where: { id: otp.id }, data: { usedAt: new Date() } });

  const session = await prisma.testSession.update({
    where: { id: sessionId },
    data: { status: "IN_PROGRESS", startedAt: new Date() },
  });

  return NextResponse.json({ session });
}
