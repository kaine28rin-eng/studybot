"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Mode = "idle" | "running" | "paused";

const PRESETS = [
  { label: "25 min", value: 25, emoji: "🍅" },
  { label: "50 min", value: 50, emoji: "🧠" },
  { label: "90 min", value: 90, emoji: "🔥" },
];

export default function StudyPage() {
  const [mode, setMode] = useState<Mode>("idle");
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [customMin, setCustomMin] = useState("");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const pct = ((totalSeconds - remaining) / totalSeconds) * 100;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  useEffect(() => {
    if (mode === "running") {
      intervalRef.current = setInterval(() => {
        setRemaining((r) => {
          if (r <= 1) {
            clearInterval(intervalRef.current!);
            setMode("idle");
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current!);
  }, [mode]);

  const start = (min: number) => {
    setTotalSeconds(min * 60);
    setRemaining(min * 60);
    setMode("running");
  };

  const stop = () => {
    clearInterval(intervalRef.current!);
    setMode("idle");
    setRemaining(totalSeconds);
  };

  const circumference = 2 * Math.PI * 110;

  return (
    <div className="p-8 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-display font-bold text-white">🧠 Focus</h1>
          <p className="text-white/40 mt-1">Deep work, measured.</p>
        </motion.div>

        {/* Timer circle */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex justify-center mb-10"
        >
          <div className="relative w-64 h-64">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240">
              {/* Track */}
              <circle cx="120" cy="120" r="110" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
              {/* Progress */}
              <circle
                cx="120" cy="120" r="110"
                fill="none"
                stroke="#22c55e"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - (circumference * pct) / 100}
                style={{ transition: "stroke-dashoffset 1s linear", filter: "drop-shadow(0 0 8px rgba(34,197,94,0.5))" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-display font-bold text-white tabular-nums">
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </span>
              <span className="text-white/40 text-sm mt-1">
                {mode === "running" ? "Focus time" : "Ready"}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Presets */}
        <AnimatePresence>
          {mode === "idle" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex gap-3 justify-center mb-6">
                {PRESETS.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => start(p.value)}
                    className="flex flex-col items-center gap-1 px-6 py-3 rounded-xl glass glass-hover text-white/70 hover:text-white transition-all hover:border-brand-500/30"
                  >
                    <span className="text-xl">{p.emoji}</span>
                    <span className="text-sm font-medium">{p.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2 justify-center">
                <input
                  type="number"
                  value={customMin}
                  onChange={(e) => setCustomMin(e.target.value)}
                  placeholder="Custom minutes..."
                  className="w-40 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-brand-500/50"
                  min={1}
                  max={480}
                />
                <button
                  onClick={() => { const m = parseInt(customMin); if (m > 0) start(m); }}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium transition-colors"
                >
                  Start
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Running controls */}
        <AnimatePresence>
          {mode === "running" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-center"
            >
              <button
                onClick={stop}
                className="px-8 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 font-medium transition-all"
              >
                ⏹ Stop Session
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pro tip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-10 p-4 rounded-xl glass text-center text-white/30 text-sm"
        >
          💡 Use the Telegram bot to start sessions on the go — they sync to the dashboard.
        </motion.div>
      </div>
    </div>
  );
}
