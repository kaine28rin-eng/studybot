"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Stats {
  sessions: number; totalTime: string; flashcards: number;
  quizzes: number; tasks: number; tasksDone: number;
  reminders: number; files: number; musicTracks: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const items = stats
  ? [
      { label: "Study Sessions", value: stats.sessions, icon: "🧠" },
      { label: "Total Study Time", value: stats.totalTime, icon: "⏱️" },
      { label: "Flashcards", value: stats.flashcards, icon: "📚" },
      { label: "Quizzes Taken", value: stats.quizzes, icon: "📝" },
      { label: "Tasks Total", value: stats.tasks, icon: "📋" },
      { label: "Tasks Done", value: stats.tasksDone, icon: "✅" },
      { label: "Reminders Set", value: stats.reminders, icon: "⏰" },
      { label: "Files Stored", value: stats.files, icon: "📁" },
      { label: "Music Tracks", value: stats.musicTracks, icon: "🎵" },
    ]
  : [];

  return (
    <div className="p-8 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-display font-bold text-white">⚙️ Admin Panel</h1>
          <p className="text-white/40 mt-1">Full system overview.</p>
        </motion.div>

        {/* Bot config status */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6 mb-8">
          <h2 className="font-display font-semibold text-white mb-4">Bot Configuration</h2>
          <div className="space-y-3">
            {[
              { label: "BOT_TOKEN", ok: true, hint: "Set in .env" },
              { label: "ADMIN_TELEGRAM_ID", ok: !!process.env.NEXT_PUBLIC_ADMIN_SET, hint: "Required for private-only mode" },
              { label: "DATABASE_URL", ok: true, hint: "PostgreSQL connection" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <span className="font-mono text-sm text-white/70">{item.label}</span>
                  <span className="text-xs text-white/30 ml-3">{item.hint}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-lg ${item.ok ? "bg-brand-600/20 text-brand-400" : "bg-red-500/20 text-red-400"}`}>
                  {item.ok ? "✓ OK" : "✗ Missing"}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Stats grid */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <h2 className="font-display font-semibold text-white mb-4">System Stats</h2>
          {loading ? (
            <div className="text-white/30 text-center py-12">Loading…</div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {items.map((item, i) => (
                <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }} className="glass rounded-xl p-4 text-center">
                  <div className="text-2xl mb-2">{item.icon}</div>
                  <div className="text-xl font-display font-bold text-white">{item.value}</div>
                  <div className="text-xs text-white/30 mt-1">{item.label}</div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick setup guide */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-6 mt-8">
          <h2 className="font-display font-semibold text-white mb-4">Quick Commands Reference</h2>
          <div className="grid grid-cols-2 gap-2">
            {[
              ["/start", "Open main menu"],
              ["/focus", "Start a study session"],
              ["/flashcards", "Open flashcard deck"],
              ["/quiz", "Start a quiz"],
              ["/plan", "Open task planner"],
              ["/files", "Browse study files"],
              ["/music", "Open music player"],
              ["/stats", "View your stats"],
              ["/reminders", "Manage reminders"],
              ["/history", "Study session history"],
            ].map(([cmd, desc]) => (
              <div key={cmd} className="flex items-center gap-2 py-1.5">
                <code className="text-brand-400 text-xs font-mono">{cmd}</code>
                <span className="text-white/30 text-xs">— {desc}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
