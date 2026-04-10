"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Task {
  id: string;
  title: string;
  description: string | null;
  isDone: boolean;
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate: string | null;
  createdAt: string;
}

const PRIORITY_COLORS = { HIGH: "text-red-400 bg-red-500/10 border-red-500/20", MEDIUM: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", LOW: "text-white/30 bg-white/5 border-white/10" };
const PRIORITY_EMOJI = { HIGH: "🔴", MEDIUM: "🟡", LOW: "⚪" };

export default function PlannerPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((d) => { setTasks(d.tasks ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = tasks.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.isDone : !t.isDone
  );

  const pendingCount = tasks.filter((t) => !t.isDone).length;
  const doneCount = tasks.filter((t) => t.isDone).length;

  async function addTask() {
    if (!title.trim()) return;
    setSaving(true);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description: desc || null, priority, dueDate: dueDate || null }),
    });
    const data = await res.json();
    setTasks((prev) => [data.task, ...prev]);
    setTitle(""); setDesc(""); setPriority("MEDIUM"); setDueDate("");
    setSaving(false);
    setShowAdd(false);
  }

  async function toggleDone(id: string, isDone: boolean) {
    await fetch(`/api/tasks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isDone: !isDone }) });
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, isDone: !isDone } : t));
  }

  async function deleteTask(id: string) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">📅 Planner</h1>
            <p className="text-white/40 mt-1">{pendingCount} pending · {doneCount} done</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)}
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium transition-colors">
            ➕ Add Task
          </button>
        </motion.div>

        {/* Add task form */}
        <AnimatePresence>
          {showAdd && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              className="glass rounded-2xl p-6 mb-6 space-y-4 overflow-hidden">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title…"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-brand-500/50" />
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description (optional)" rows={2}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm resize-none focus:outline-none focus:border-brand-500/50" />
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-white/30 mb-1 block">Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none">
                    <option value="LOW">⚪ Low</option>
                    <option value="MEDIUM">🟡 Medium</option>
                    <option value="HIGH">🔴 High</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-white/30 mb-1 block">Due date (optional)</label>
                  <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none" />
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={addTask} disabled={saving || !title.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white text-sm font-medium transition-colors">
                  {saving ? "Saving…" : "Add Task"}
                </button>
                <button onClick={() => setShowAdd(false)}
                  className="px-4 py-2.5 rounded-xl glass text-white/50 hover:text-white text-sm transition-colors">
                  Cancel
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          {(["all", "pending", "done"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${filter === f ? "bg-brand-600/20 text-brand-400 border border-brand-500/20" : "glass text-white/40 hover:text-white"}`}>
              {f} {f === "pending" ? `(${pendingCount})` : f === "done" ? `(${doneCount})` : `(${tasks.length})`}
            </button>
          ))}
        </div>

        {/* Task list */}
        {loading ? (
          <div className="text-center text-white/30 py-20">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-white/30 py-20">
            <div className="text-4xl mb-3">📋</div>
            <p>No tasks here. {filter === "pending" ? "You're all caught up!" : "Add some!"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filtered.map((task, i) => (
                <motion.div key={task.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: i * 0.03 }}
                  className="glass rounded-xl p-4 flex items-start gap-3 group">
                  <button onClick={() => toggleDone(task.id, task.isDone)}
                    className="mt-0.5 w-5 h-5 rounded-full border-2 border-white/20 flex items-center justify-center shrink-0 hover:border-brand-400 transition-colors">
                    {task.isDone && <span className="text-brand-400 text-xs">✓</span>}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`text-sm font-medium ${task.isDone ? "line-through text-white/30" : "text-white/80"}`}>
                        {task.title}
                      </p>
                      <span className={`text-xs px-2 py-0.5 rounded-md border ${PRIORITY_COLORS[task.priority]}`}>
                        {PRIORITY_EMOJI[task.priority]} {task.priority}
                      </span>
                    </div>
                    {task.description && <p className="text-xs text-white/30 mt-1">{task.description}</p>}
                    {task.dueDate && (
                      <p className="text-xs text-white/20 mt-1">
                        📅 Due {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <button onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 text-xs transition-all mt-0.5">
                    ✕
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
