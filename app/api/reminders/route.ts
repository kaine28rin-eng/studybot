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
  if (!user) return NextResponse.json({ reminders: [] });

  const reminders = await prisma.reminder.findMany({
    where: { userId: user.id, isSent: false, triggerAt: { gte: new Date() } },
    orderBy: { triggerAt: "asc" },
  });

  return NextResponse.json({ reminders });
}

export async function POST(req: NextRequest) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "No user" }, { status: 401 });

  const body = await req.json();
  const { message, triggerAt } = body;

  if (!message || !triggerAt) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const reminder = await prisma.reminder.create({
    data: { userId: user.id, message, triggerAt: new Date(triggerAt) },
  });

  return NextResponse.json({ reminder });
}
