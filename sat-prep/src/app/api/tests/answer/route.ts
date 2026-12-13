import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

// Автосохранение ответа на вопрос (и флага "отметить и вернуться").
export async function POST(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const payload = token ? await verifySessionToken(token) : null;
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { sessionId, questionId, selectedKey, flagged } = await req.json();
  if (!sessionId || !questionId) {
    return NextResponse.json({ error: "sessionId and questionId are required" }, { status: 400 });
  }

  const session = await prisma.testSession.findUnique({ where: { id: sessionId } });
  if (!session || session.userId !== payload.userId || session.status !== "IN_PROGRESS") {
    return NextResponse.json({ error: "Session not active" }, { status: 403 });
  }

  const answer = await prisma.answer.upsert({
    where: { sessionId_questionId: { sessionId, questionId } },
    update: { selectedKey, flagged },
    create: { sessionId, questionId, selectedKey, flagged: !!flagged },
  });

  return NextResponse.json({ answer });
}
