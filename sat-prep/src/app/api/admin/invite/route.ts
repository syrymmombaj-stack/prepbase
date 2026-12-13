import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { verifySessionToken } from "@/lib/auth";

// Только ADMIN/PROCTOR может приглашать учеников.
// Эндпоинт не создаёт почтовые ящики (это запрещено правилами Google) —
// он только заводит запись пользователя и шлёт письмо-приглашение
// на email, который ученик уже использует сам.
export async function POST(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const payload = token ? await verifySessionToken(token) : null;

  if (!payload || !["ADMIN", "PROCTOR"].includes(payload.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { email, name, proctorEmail } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }

  let proctorId: string | undefined;
  if (proctorEmail) {
    const proctor = await prisma.user.findUnique({ where: { email: proctorEmail } });
    if (!proctor) {
      return NextResponse.json({ error: "Proctor not found" }, { status: 404 });
    }
    proctorId = proctor.id;
  }

  const student = await prisma.user.upsert({
    where: { email },
    update: { name, proctorId },
    create: { email, name, role: "STUDENT", proctorId },
  });

  await sendMail({
    to: email,
    subject: "Приглашение в тренажёр SAT",
    text: `Здравствуйте${name ? ", " + name : ""}!\nВас пригласили пройти тестирование. Войдите по адресу /login, указав этот email: ${email}`,
  });

  return NextResponse.json({ id: student.id, email: student.email });
}
