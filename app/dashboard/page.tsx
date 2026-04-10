export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { formatStudyTime, formatDateTime } from "@/utils/helpers";
import DashboardClient from "@/components/dashboard/DashboardClient";

async function getDashboardData() {
  const adminTgId = process.env.ADMIN_TELEGRAM_ID;
  if (!adminTgId) return null;

  const user = await prisma.user.findUnique({ where: { telegramId: adminTgId } });
  if (!user) return null;

  const [sessions, flashcards, quizResults, tasks] = await Promise.all([
    prisma.studySession.findMany({ where: { userId: user.id, duration: { not: null } }, orderBy: { startTime: "desc" }, take: 10 }),
    prisma.flashcard.count({ where: { userId: user.id } }),
    prisma.quizResult.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.task.findMany({ where: { userId: user.id }, orderBy: [{ isDone: "asc" }, { createdAt: "desc" }], take: 5 }),
  ]);

  const totalSec = sessions.reduce((s, r) => s + (r.duration ?? 0), 0);
  const tasksDone = await prisma.task.count({ where: { userId: user.id, isDone: true } });
  const totalTasks = await prisma.task.count({ where: { userId: user.id } });
  const avgQuizPct = quizResults.length ? Math.round(quizResults.reduce((s, r) => s + r.percentage, 0) / quizResults.length) : 0;

  return {
    user,
    totalSec,
    sessionCount: sessions.length,
    flashcards,
    tasksDone,
    totalTasks,
    avgQuizPct,
    recentSessions: sessions.map((s) => ({
      id: s.id,
      date: formatDateTime(s.startTime),
      duration: formatStudyTime(s.duration ?? 0),
      isPomodoro: s.isPomodoro,
    })),
    recentQuizzes: quizResults.map((q) => ({
      id: q.id,
      score: q.score,
      total: q.total,
      pct: Math.round(q.percentage),
      module: q.module,
      date: formatDateTime(q.createdAt),
    })),
    recentTasks: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      isDone: t.isDone,
      priority: t.priority,
    })),
    studyTimeFormatted: formatStudyTime(totalSec),
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  if (!data) {
    return (
      <div className="p-8 text-center text-white/50">
        <div className="text-4xl mb-4">🔧</div>
        <p>Set ADMIN_TELEGRAM_ID in your .env and start using the bot to see data here.</p>
      </div>
    );
  }

  return <DashboardClient data={data} />;
}
