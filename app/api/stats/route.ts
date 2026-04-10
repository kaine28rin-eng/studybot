export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatStudyTime } from "@/utils/helpers";

export async function GET() {
  try {
    const adminTgId = process.env.ADMIN_TELEGRAM_ID;
    if (!adminTgId) return NextResponse.json({ error: "No admin configured" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { telegramId: adminTgId } });
    if (!user) return NextResponse.json({ sessions: 0, totalTime: "0s", flashcards: 0, quizzes: 0, tasks: 0, tasksDone: 0, reminders: 0, files: 0, musicTracks: 0 });

    const [sessions, flashcards, quizzes, tasks, tasksDone, reminders, files, musicTracks] = await Promise.all([
      prisma.studySession.findMany({ where: { userId: user.id, duration: { not: null } }, select: { duration: true } }),
      prisma.flashcard.count({ where: { userId: user.id } }),
      prisma.quizResult.count({ where: { userId: user.id } }),
      prisma.task.count({ where: { userId: user.id } }),
      prisma.task.count({ where: { userId: user.id, isDone: true } }),
      prisma.reminder.count({ where: { userId: user.id, isSent: false } }),
      prisma.file.count({ where: { userId: user.id } }),
      prisma.musicTrack.count({ where: { userId: user.id } }),
    ]);

    const totalSec = sessions.reduce((s, r) => s + (r.duration ?? 0), 0);

    return NextResponse.json({
      sessions: sessions.length,
      totalTime: formatStudyTime(totalSec),
      flashcards, quizzes, tasks, tasksDone, reminders, files, musicTracks,
    });
  } catch (err) {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
