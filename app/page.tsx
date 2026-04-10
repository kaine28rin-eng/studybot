"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";

const Globe3D = dynamic(() => import("@/components/three/Globe3D"), { ssr: false });

const features = [
  { icon: "🧠", title: "Focus Sessions", desc: "Timed deep work with Pomodoro support. Start a session, stay in the zone, and let the bot handle the clock." },
  { icon: "🃏", title: "Spaced Flashcards", desc: "Build your deck and review with a proven spaced-repetition algorithm. Your memory will thank you." },
  { icon: "📝", title: "Self-Quizzing", desc: "Generate quizzes from your flashcards. Honest self-assessment, no cheating — just progress." },
  { icon: "📅", title: "Smart Planner", desc: "Tasks with priorities and due dates. Today's view, all-time view, mark done with a button tap." },
  { icon: "📂", title: "File Library", desc: "Upload study materials organized by module. Retrieve any file instantly with a button." },
  { icon: "🎵", title: "Study Music", desc: "Build a playlist inside Telegram. Play, shuffle, skip, and stop without leaving your workflow." },
  { icon: "📊", title: "Progress Stats", desc: "Total study time, session history, quiz averages. See your consistency at a glance." },
  { icon: "⏰", title: "Smart Reminders", desc: "Set time-based reminders for anything. The bot pings you at exactly the right moment." },
];

const stats = [
  { value: "100%", label: "Private & Secure" },
  { value: "8+", label: "Core Features" },
  { value: "∞", label: "Flashcards" },
  { value: "0", label: "Distractions" },
];

export default function LandingPage() {
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroY = useTransform(scrollY, [0, 400], [0, -80]);

  return (
    <main className="min-h-screen bg-surface overflow-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 bg-hero-mesh pointer-events-none" />
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-brand-600/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-brand-800/10 rounded-full blur-[80px]" />
      </div>

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <span className="font-display font-bold text-xl text-white">StudyBot</span>
          </div>
          <a
            href="/dashboard"
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium transition-colors"
          >
            Dashboard →
          </a>
        </div>
      </nav>

      {/* Hero */}
      <motion.section
        style={{ opacity: heroOpacity, y: heroY }}
        className="relative min-h-screen flex items-center justify-center px-6 pt-20"
      >
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-brand-500/30 text-brand-400 text-sm mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            Telegram-native · Private · Always available
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-6xl md:text-8xl font-display font-bold leading-[0.95] tracking-tight mb-6"
          >
            Study smarter,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-brand-300">
              not harder.
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            A full study system — focus sessions, flashcards, quizzes, planner, files, and music
            — living entirely inside your Telegram. No new apps. No distractions.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center justify-center gap-4 flex-wrap mb-16"
          >
            <a
              href={`https://t.me/${process.env.NEXT_PUBLIC_BOT_USERNAME ?? "your_bot"}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-lg transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(34,197,94,0.3)] animate-glow"
            >
              Open in Telegram →
            </a>
            <a
              href="/dashboard"
              className="px-8 py-4 rounded-2xl glass glass-hover text-white/80 font-semibold text-lg transition-all hover:text-white"
            >
              View Dashboard
            </a>
          </motion.div>

          {/* 3D Globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="relative mx-auto w-full max-w-md aspect-square animate-float"
          >
            <Globe3D />
          </motion.div>
        </div>
      </motion.section>

      {/* Stats strip */}
      <section className="relative py-16 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 text-center"
            >
              <div className="text-4xl font-display font-bold text-brand-400 mb-1">{s.value}</div>
              <div className="text-sm text-white/50">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-display font-bold mb-4">Everything you need.</h2>
            <p className="text-white/50 text-lg">Nothing you don't.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="glass glass-hover rounded-2xl p-6 group cursor-default"
              >
                <div className="text-3xl mb-4 group-hover:scale-110 transition-transform inline-block">{f.icon}</div>
                <h3 className="font-display font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-white/45 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-5xl font-display font-bold mb-4">Simple setup.</h2>
            <p className="text-white/50">Running in under 5 minutes.</p>
          </motion.div>
          {[
            { n: "01", title: "Clone the repo", desc: "git clone and cd into the project." },
            { n: "02", title: "Configure .env", desc: "Add your bot token and admin Telegram ID." },
            { n: "03", title: "Start the database", desc: "docker-compose up -d, then prisma db push." },
            { n: "04", title: "Run bot + web app", desc: "npm run bot:dev and npm run dev in parallel." },
          ].map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-6 mb-8"
            >
              <div className="text-5xl font-display font-bold text-brand-500/30 w-16 shrink-0">{step.n}</div>
              <div className="pt-2">
                <h3 className="font-display font-semibold text-lg mb-1">{step.title}</h3>
                <p className="text-white/50">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA section */}
      <section className="relative py-32 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="text-6xl mb-6">🚀</div>
          <h2 className="text-5xl font-display font-bold mb-4">Ready to focus?</h2>
          <p className="text-white/50 text-lg mb-8">Your study system is waiting.</p>
          <a
            href="/dashboard"
            className="inline-block px-10 py-4 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-lg transition-all hover:scale-105"
          >
            Open Dashboard →
          </a>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center text-white/30 text-sm">
        Built with TypeScript · Telegraf · Next.js · Prisma · PostgreSQL
      </footer>
    </main>
  );
}
