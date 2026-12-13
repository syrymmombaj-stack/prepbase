import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

// Завершение теста (по кнопке или по истечении времени) и подсчёт баллов.
export async function POST(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const payload = token ? await verifySessionToken(token) : null;
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { sessionId } = await req.json();

  const session = await prisma.testSession.findUnique({
    where: { id: sessionId },
    include: { answers: { include: { question: true } } },
  });

  if (!session || session.userId !== payload.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const correct = session.answers.filter(
    (a) => a.selectedKey && a.selectedKey === a.question.answerKey
  ).length;

  const total = session.answers.length;
  // Простая линейная шкала для демо; на проде — таблица перевода в шкалу 200–800.
  const score = total > 0 ? Math.round((correct / total) * 800) + 200 : 200;

  const updated = await prisma.testSession.update({
    where: { id: sessionId },
    data: { status: "FINISHED", finishedAt: new Date(), score },
  });

  return NextResponse.json({ score: updated.score, correct, total });
}
