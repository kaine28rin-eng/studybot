export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

async function getAdminUser() {
  const adminTgId = process.env.ADMIN_TELEGRAM_ID;
  if (!adminTgId) return null;
  return prisma.user.findUnique({ where: { telegramId: adminTgId } });
}

export async function GET() {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ cards: [] });

  const cards = await prisma.flashcard.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ cards });
}

export async function POST(req: NextRequest) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "No user" }, { status: 401 });

  const body = await req.json();
  const { question, answer, module } = body;

  if (!question?.trim() || !answer?.trim()) {
    return NextResponse.json({ error: "Question and answer are required" }, { status: 400 });
  }

  const card = await prisma.flashcard.create({
    data: { userId: user.id, question: question.trim(), answer: answer.trim(), module: module?.trim() || null },
  });

  return NextResponse.json({ card });
}
