import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const user = token ? await verifySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tests = await prisma.test.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      sections: {
        orderBy: { order: "asc" },
        include: { questions: { select: { id: true, difficulty: true, skill: true } } },
      },
    },
  });

  return NextResponse.json({
    tests: tests.map(test => ({
      id: test.id,
      title: test.title,
      sections: test.sections.map(section => ({
        id: section.id,
        title: section.title,
        durationMin: section.durationMin,
        questionCount: section.questions.length,
        difficultyCounts: {
          easy: section.questions.filter(q => q.difficulty === "EASY").length,
          medium: section.questions.filter(q => q.difficulty === "MEDIUM").length,
          hard: section.questions.filter(q => q.difficulty === "HARD").length,
        },
      })),
    })),
  });
}
