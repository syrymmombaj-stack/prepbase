import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, context: { params: { id: string } }) {
  const token = req.cookies.get("session")?.value;
  const user = token ? await verifySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const test = await prisma.test.findUnique({
    where: { id: context.params.id },
    include: {
      sections: {
        orderBy: { order: "asc" },
        include: {
          questions: {
            orderBy: { order: "asc" },
            select: { id: true, order: true, text: true, options: true, difficulty: true, skill: true },
          },
        },
      },
    },
  });
  if (!test) return NextResponse.json({ error: "Question bank not found" }, { status: 404 });
  return NextResponse.json({ test });
}
