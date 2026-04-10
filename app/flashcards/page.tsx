"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Flashcard {
  id: string;
  question: string;
  answer: string;
  module: string | null;
  createdAt: string;
}

type View = "list" | "add" | "review";

export default function FlashcardsPage() {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [view, setView] = useState<View>("list");
  const [loading, setLoading] = useState(true);

  // Add form
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [module, setModule] = useState("");
  const [saving, setSaving] = useState(false);

  // Review state
  const [reviewIndex, setReviewIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [filterModule, setFilterModule] = useState<string>("all");

  useEffect(() => {
    fetch("/api/flashcards")
      .then((r) => r.json())
      .then((d) => { setCards(d.cards ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const modules = ["all", ...Array.from(new Set(cards.map((c) => c.module ?? "Untagged")))];
  const filtered = filterModule === "all" ? cards : cards.filter((c) => (c.module ?? "Untagged") === filterModule);

  async function addCard() {
    if (!question.trim() || !answer.trim()) return;
    setSaving(true);
    const res = await fetch("/api/flashcards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, answer, module: module || null }),
    });
    const data = await res.json();
    setCards((prev) => [data.card, ...prev]);
    setQuestion(""); setAnswer(""); setModule("");
    setSaving(false);
    setView("list");
  }

  async function deleteCard(id: string) {
    await fetch(`/api/flashcards/${id}`, { method: "DELETE" });
    setCards((prev) => prev.filter((c) => c.id !== id));
  }

  const reviewCards = filtered;
  const current = reviewCards[reviewIndex];

  return (
    <div className="p-8 max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">🃏 Flashcards</h1>
            <p className="text-white/40 mt-1">{cards.length} cards in your deck</p>
          </div>
          <div className="flex gap-2">
            {(["list", "add", "review"] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => { setView(v); setReviewIndex(0); setShowAnswer(false); }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${view === v ? "bg-brand-600 text-white" : "glass text-white/50 hover:text-white"}`}
              >
                {v === "list" ? "📋 List" : v === "add" ? "➕ Add" : "📚 Review"}
              </button>
            ))}
          </div>
        </motion.div>

        {/* LIST VIEW */}
        <AnimatePresence mode="wait">
          {view === "list" && (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Module filter */}
              <div className="flex gap-2 flex-wrap mb-6">
                {modules.map((m) => (
                  <button key={m} onClick={() => setFilterModule(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${filterModule === m ? "bg-brand-600/30 text-brand-400 border border-brand-500/30" : "glass text-white/40 hover:text-white"}`}>
                    {m}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="text-center text-white/30 py-20">Loading…</div>
              ) : filtered.length === 0 ? (
                <div className="text-center text-white/30 py-20">
                  <div className="text-4xl mb-3">🃏</div>
                  <p>No cards yet. Add your first one!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filtered.map((card, i) => (
                    <motion.div key={card.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className="glass rounded-2xl p-5 group relative">
                      {card.module && (
                        <span className="inline-block px-2 py-0.5 rounded-md bg-brand-600/15 text-brand-400 text-xs mb-3">
                          {card.module}
                        </span>
                      )}
                      <p className="text-white/80 text-sm font-medium mb-2 leading-relaxed">{card.question}</p>
                      <p className="text-white/40 text-xs leading-relaxed border-t border-white/5 pt-2">{card.answer}</p>
                      <button onClick={() => deleteCard(card.id)}
                        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 text-xs transition-all">
                        ✕
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ADD VIEW */}
          {view === "add" && (
            <motion.div key="add" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="max-w-lg mx-auto">
              <div className="glass rounded-2xl p-8 space-y-5">
                <h2 className="font-display font-semibold text-white text-lg">New Flashcard</h2>
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">Question</label>
                  <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={3}
                    placeholder="What is the question?"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm resize-none focus:outline-none focus:border-brand-500/50" />
                </div>
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">Answer</label>
                  <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={3}
                    placeholder="What is the answer?"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm resize-none focus:outline-none focus:border-brand-500/50" />
                </div>
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">Module (optional)</label>
                  <input value={module} onChange={(e) => setModule(e.target.value)}
                    placeholder="e.g. Linguistics"
                    className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-brand-500/50" />
                </div>
                <button onClick={addCard} disabled={saving || !question.trim() || !answer.trim()}
                  className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white font-medium transition-colors">
                  {saving ? "Saving…" : "Add Card"}
                </button>
              </div>
            </motion.div>
          )}

          {/* REVIEW VIEW */}
          {view === "review" && (
            <motion.div key="review" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex gap-2 flex-wrap mb-6">
                {modules.map((m) => (
                  <button key={m} onClick={() => { setFilterModule(m); setReviewIndex(0); setShowAnswer(false); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${filterModule === m ? "bg-brand-600/30 text-brand-400 border border-brand-500/30" : "glass text-white/40 hover:text-white"}`}>
                    {m}
                  </button>
                ))}
              </div>

              {reviewCards.length === 0 ? (
                <div className="text-center text-white/30 py-20">
                  <p>No cards to review in this module.</p>
                </div>
              ) : (
                <div className="max-w-lg mx-auto">
                  {/* Progress */}
                  <div className="flex justify-between text-xs text-white/30 mb-3">
                    <span>Card {reviewIndex + 1} of {reviewCards.length}</span>
                    {current?.module && <span className="text-brand-400">{current.module}</span>}
                  </div>
                  <div className="h-1 bg-white/5 rounded-full mb-6">
                    <div className="h-full bg-brand-500 rounded-full transition-all" style={{ width: `${((reviewIndex + 1) / reviewCards.length) * 100}%` }} />
                  </div>

                  {/* Card */}
                  <motion.div key={reviewIndex + String(showAnswer)} initial={{ opacity: 0, rotateY: -5 }} animate={{ opacity: 1, rotateY: 0 }}
                    className="glass rounded-2xl p-8 min-h-[240px] flex flex-col">
                    <div className="flex-1">
                      <div className="text-xs text-white/30 uppercase tracking-wider mb-4">Question</div>
                      <p className="text-white text-lg leading-relaxed">{current?.question}</p>
                    </div>

                    <AnimatePresence>
                      {showAnswer && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          className="border-t border-white/10 mt-6 pt-6">
                          <div className="text-xs text-brand-400 uppercase tracking-wider mb-3">Answer</div>
                          <p className="text-white/70 leading-relaxed">{current?.answer}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Controls */}
                  <div className="flex gap-3 mt-4">
                    <button onClick={() => { setReviewIndex(Math.max(0, reviewIndex - 1)); setShowAnswer(false); }}
                      disabled={reviewIndex === 0}
                      className="flex-1 py-3 rounded-xl glass text-white/50 disabled:opacity-30 hover:text-white transition-all text-sm">
                      ← Prev
                    </button>
                    {!showAnswer ? (
                      <button onClick={() => setShowAnswer(true)}
                        className="flex-[2] py-3 rounded-xl bg-brand-600/20 border border-brand-500/30 text-brand-400 hover:bg-brand-600/30 transition-all text-sm font-medium">
                        💡 Reveal Answer
                      </button>
                    ) : (
                      <button onClick={() => { setReviewIndex(Math.min(reviewCards.length - 1, reviewIndex + 1)); setShowAnswer(false); }}
                        disabled={reviewIndex === reviewCards.length - 1}
                        className="flex-[2] py-3 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white transition-all text-sm font-medium">
                        Next →
                      </button>
                    )}
                    <button onClick={() => { setReviewIndex(Math.min(reviewCards.length - 1, reviewIndex + 1)); setShowAnswer(false); }}
                      disabled={reviewIndex === reviewCards.length - 1 || !showAnswer}
                      className="flex-1 py-3 rounded-xl glass text-white/50 disabled:opacity-30 hover:text-white transition-all text-sm">
                      Next →
                    </button>
                  </div>

                  {reviewIndex === reviewCards.length - 1 && showAnswer && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="mt-4 p-4 rounded-xl bg-brand-600/10 border border-brand-500/20 text-center text-brand-400 text-sm">
                      🎉 You've reviewed all cards in this set!
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
