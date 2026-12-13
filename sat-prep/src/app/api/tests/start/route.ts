import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateOtp, verifySessionToken } from "@/lib/auth";
import { sendMail, otpEmailText } from "@/lib/mail";

// Нажатие «Начать тест». Код всегда уходит на email, который уже хранится
// в базе для ЭТОГО пользователя: либо самому ученику, либо, если у ученика
// в профиле указан proctorId, — на почту закреплённого за ним проктора.
// Фронтенд не может передать произвольный email получателя — это осознанное
// ограничение, чтобы исключить пересылку кода стороннему человеку.
export async function POST(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const payload = token ? await verifySessionToken(token) : null;
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { testId } = await req.json();
  if (!testId) {
    return NextResponse.json({ error: "testId is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: { proctor: true },
  });
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const session = await prisma.testSession.create({
    data: { userId: user.id, testId, status: "NOT_STARTED" },
  });

  const code = generateOtp();
  const recipient = user.proctor ?? user; // проктор, если назначен, иначе сам ученик

  await prisma.otpCode.create({
    data: {
      code,
      purpose: "START_TEST",
      userId: recipient.id,
      sessionId: session.id,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    },
  });

  await sendMail({
    to: recipient.email,
    subject: "Код подтверждения начала теста",
    text: otpEmailText(code, "START_TEST"),
  });

  return NextResponse.json({
    sessionId: session.id,
    codeSentTo: user.proctor ? "proctor" : "student",
  });
}
