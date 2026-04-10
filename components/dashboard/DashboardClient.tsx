"use client";

import { motion } from "framer-motion";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import { cn } from "@/utils/helpers";

interface DashboardData {
  user: { firstName?: string | null; username?: string | null };
  totalSec: number;
  sessionCount: number;
  flashcards: number;
  tasksDone: number;
  totalTasks: number;
  avgQuizPct: number;
  recentSessions: Array<{ id: string; date: string; duration: string; isPomodoro: boolean }>;
  recentQuizzes: Array<{ id: string; score: number; total: number; pct: number; module: string | null; date: string }>;
  recentTasks: Array<{ id: string; title: string; isDone: boolean; priority: string }>;
  studyTimeFormatted: string;
}

const statCards = (d: DashboardData) => [
  { label: "Study Time", value: d.studyTimeFormatted, icon: "⏱", color: "text-brand-400", sub: `${d.sessionCount} sessions` },
  { label: "Flashcards", value: String(d.flashcards), icon: "🃏", color: "text-blue-400", sub: "in your deck" },
  { label: "Tasks Done", value: `${d.tasksDone}/${d.totalTasks}`, icon: "✅", color: "text-purple-400", sub: "completed" },
  { label: "Quiz Average", value: `${d.avgQuizPct}%`, icon: "🎯", color: "text-yellow-400", sub: "accuracy" },
];

const priorityColor = (p: string) =>
  p === "HIGH" ? "text-red-400" : p === "MEDIUM" ? "text-yellow-400" : "text-white/30";

export default function DashboardClient({ data }: { data: DashboardData }) {
  const name = data.user.firstName ?? data.user.username ?? "Admin";

  // Build simple chart data from sessions (last 7 entries reversed)
  const chartData = [...data.recentSessions].reverse().map((s, i) => ({
    name: `S${i + 1}`,
    minutes: parseInt(s.duration),
  }));

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white">
          Good to see you, <span className="text-brand-400">{name}</span> 👋
        </h1>
        <p className="text-white/40 mt-1">Here's what your study journey looks like.</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards(data).map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass rounded-2xl p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-2xl">{s.icon}</span>
              <span className="text-xs text-white/30">{s.sub}</span>
            </div>
            <div className={cn("text-3xl font-display font-bold mb-1", s.color)}>{s.value}</div>
            <div className="text-sm text-white/40">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Chart + Recent sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass rounded-2xl p-6"
        >
          <h2 className="font-display font-semibold text-white mb-4">Study Sessions</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#161b22", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#e6edf3" }}
                  labelStyle={{ color: "rgba(255,255,255,0.5)" }}
                />
                <Area type="monotone" dataKey="minutes" stroke="#22c55e" strokeWidth={2} fill="url(#studyGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-white/30">
              No sessions yet — start studying!
            </div>
          )}
        </motion.div>

        {/* Recent tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass rounded-2xl p-6"
        >
          <h2 className="font-display font-semibold text-white mb-4">Tasks</h2>
          {data.recentTasks.length === 0 ? (
            <p className="text-white/30 text-sm">No tasks yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.recentTasks.map((t) => (
                <li key={t.id} className="flex items-start gap-2">
                  <span className="mt-0.5">{t.isDone ? "✅" : "○"}</span>
                  <div className="min-w-0">
                    <p className={cn("text-sm truncate", t.isDone ? "line-through text-white/30" : "text-white/80")}>{t.title}</p>
                    <span className={cn("text-xs", priorityColor(t.priority))}>{t.priority}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>

      {/* Recent sessions + quizzes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sessions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-6"
        >
          <h2 className="font-display font-semibold text-white mb-4">Recent Sessions</h2>
          {data.recentSessions.length === 0 ? (
            <p className="text-white/30 text-sm">No sessions yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.recentSessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span>{s.isPomodoro ? "🍅" : "🧠"}</span>
                    <span className="text-white/50">{s.date}</span>
                  </div>
                  <span className="text-brand-400 font-mono font-medium">{s.duration}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        {/* Quiz results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="glass rounded-2xl p-6"
        >
          <h2 className="font-display font-semibold text-white mb-4">Recent Quizzes</h2>
          {data.recentQuizzes.length === 0 ? (
            <p className="text-white/30 text-sm">No quizzes yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.recentQuizzes.map((q) => (
                <li key={q.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-white/60">{q.module ?? "All cards"}</span>
                    <span className="text-white/30 ml-2 text-xs">{q.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white/50">{q.score}/{q.total}</span>
                    <span className={cn("font-bold", q.pct >= 80 ? "text-brand-400" : q.pct >= 60 ? "text-yellow-400" : "text-red-400")}>
                      {q.pct}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>
    </div>
  );
}
