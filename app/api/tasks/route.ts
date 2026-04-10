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
  if (!user) return NextResponse.json({ tasks: [] });

  const tasks = await prisma.task.findMany({
    where: { userId: user.id },
    orderBy: [{ isDone: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "No user" }, { status: 401 });

  const body = await req.json();
  const { title, description, priority, dueDate } = body;

  if (!title?.trim()) return NextResponse.json({ error: "Title required" }, { status: 400 });

  const task = await prisma.task.create({
    data: {
      userId: user.id,
      title: title.trim(),
      description: description?.trim() || null,
      priority: priority ?? "MEDIUM",
      dueDate: dueDate ? new Date(dueDate) : null,
    },
  });

  return NextResponse.json({ task });
}
