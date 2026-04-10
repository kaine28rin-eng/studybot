"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/utils/helpers";

const nav = [
  { href: "/dashboard", label: "Overview", icon: "📊" },
  { href: "/study", label: "Focus", icon: "🧠" },
  { href: "/flashcards", label: "Flashcards", icon: "🃏" },
  { href: "/planner", label: "Planner", icon: "📅" },
  { href: "/admin", label: "Admin", icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-white/5 flex flex-col bg-surface-raised fixed top-0 left-0 h-screen z-40">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/5">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl">📚</span>
          <span className="font-display font-bold text-lg text-white group-hover:text-brand-400 transition-colors">
            StudyBot
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative",
                active
                  ? "bg-brand-600/20 text-brand-400 border border-brand-500/20"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              )}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
              {active && (
                <motion.div
                  layoutId="activeNav"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-400"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/5 space-y-1">
        <a
          href={`https://t.me/${process.env.NEXT_PUBLIC_BOT_USERNAME ?? "your_bot"}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-brand-400 hover:bg-brand-500/10 transition-all"
        >
          <span className="text-lg">✈️</span>
          Open in Telegram
        </a>
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/30 hover:text-white/60 transition-all"
        >
          <span className="text-lg">🏠</span>
          Landing Page
        </Link>
      </div>
    </aside>
  );
}
