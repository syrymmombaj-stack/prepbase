import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateOtp } from "@/lib/auth";
import { sendMail, otpEmailText } from "@/lib/mail";

// Шаг 1 логина: пользователь вводит email, получает одноразовый код
// на СВОЮ же почту (user.email из базы) — без пароля, как в Bluebook.
export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Не раскрываем, существует ли email, в ответе — только лог на сервере.
    return NextResponse.json({ ok: true });
  }

  const code = generateOtp();
  await prisma.otpCode.create({
    data: {
      code,
      purpose: "LOGIN",
      userId: user.id,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  try {
    await sendMail({
      to: user.email,
      subject: "Код для входа",
      text: otpEmailText(code, "LOGIN"),
    });
  } catch (error) {
    console.error("OTP email delivery failed:", error);
    return NextResponse.json(
      { error: "Почта пока не настроена для отправки на этот адрес. Администратору нужно подтвердить домен отправителя в Resend." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
