export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const adminTgId = process.env.ADMIN_TELEGRAM_ID;
  if (!adminTgId) return NextResponse.json({ sessions: [] });

  const user = await prisma.user.findUnique({ where: { telegramId: adminTgId } });
  if (!user) return NextResponse.json({ sessions: [] });

  const sessions = await prisma.studySession.findMany({
    where: { userId: user.id, duration: { not: null } },
    orderBy: { startTime: "desc" },
    take: 50,
  });

  return NextResponse.json({ sessions });
}
