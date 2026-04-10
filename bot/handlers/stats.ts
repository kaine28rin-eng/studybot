import { Telegraf } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { statsMenu, back, pagination } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { formatStudyTime, formatDateTime, paginate } from "../../utils/helpers";

export function registerStats(bot: Telegraf<BotContext>) {
  bot.command("stats", showStatsMenu);
  bot.command("profile", showStatsMenu);
  bot.action("menu:stats", async (ctx) => { await ctx.answerCbQuery(); await showStatsMenu(ctx); });

  async function showStatsMenu(ctx: BotContext) {
    try { await ctx.editMessageText("📊 *Stats*\n\nWhat would you like to see\\?", { parse_mode: "MarkdownV2", ...statsMenu() }); }
    catch { await ctx.reply("📊 *Stats*\n\nWhat would you like to see\\?", { parse_mode: "MarkdownV2", ...statsMenu() }); }
  }

  // Overview
  bot.action("stats:overview", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);

    const [sessions, cards, quizzes, tasksDone] = await Promise.all([
      prisma.studySession.findMany({ where: { userId: user.id, duration: { not: null } } }),
      prisma.flashcard.count({ where: { userId: user.id } }),
      prisma.quizResult.count({ where: { userId: user.id } }),
      prisma.task.count({ where: { userId: user.id, isDone: true } }),
    ]);

    const totalSec = sessions.reduce((s, r) => s + (r.duration ?? 0), 0);
    const text = msgs.statsOverview(sessions.length, formatStudyTime(totalSec), cards, quizzes, tasksDone);
    await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...statsMenu() });
  });

  // Sessions list (paginated)
  bot.action(/^stats:sessions:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const page = parseInt(ctx.match[1], 10);
    const user = await getOrCreateUser(ctx);
    const all = await prisma.studySession.findMany({ where: { userId: user.id, duration: { not: null } }, orderBy: { startTime: "desc" } });
    if (!all.length) {
      await ctx.editMessageText(msgs.historyEmpty, { parse_mode: "MarkdownV2", ...back("menu:stats") });
      return;
    }
    const { data, totalPages } = paginate(all, page);
    const text = `📈 *Study Sessions* \\(${all.length} total\\)\n\n` +
      data.map((s, i) => {
        const dur = s.duration ? formatStudyTime(s.duration) : "?";
        const date = formatDateTime(s.startTime);
        const pomo = s.isPomodoro ? " 🍅" : "";
        return `*${(page - 1) * 10 + i + 1}\\.* ${esc(date)} — *${esc(dur)}*${pomo}`;
      }).join("\n");
    const kb = pagination("stats:sessions", page, totalPages, "menu:stats");
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...kb }); }
    catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...kb }); }
  });

  // Flashcard stats
  bot.action("stats:cards", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const total = await prisma.flashcard.count({ where: { userId: user.id } });
    const byModule = await prisma.flashcard.groupBy({ by: ["module"], where: { userId: user.id }, _count: true });
    let text = `🃏 *Flashcard Stats*\n\nTotal Cards: *${esc(String(total))}*\n\n`;
    if (byModule.length) {
      text += "*By Module:*\n" + byModule.map((m) => `• ${esc(m.module ?? "Untagged")}: *${m._count}*`).join("\n");
    }
    await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...back("menu:stats") });
  });

  // Quiz results (paginated)
  bot.action(/^stats:quizzes:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const page = parseInt(ctx.match[1], 10);
    const user = await getOrCreateUser(ctx);
    const all = await prisma.quizResult.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    if (!all.length) {
      await ctx.editMessageText("No quiz results yet\\. Take your first quiz\\!", { parse_mode: "MarkdownV2", ...back("menu:stats") });
      return;
    }
    const { data, totalPages } = paginate(all, page);
    const avgPct = Math.round(all.reduce((s, r) => s + r.percentage, 0) / all.length);
    const text = `🎯 *Quiz Results* \\(avg: ${esc(String(avgPct))}%\\)\n\n` +
      data.map((q, i) => {
        const emoji = q.percentage >= 80 ? "🏆" : q.percentage >= 60 ? "📈" : "💪";
        return `${emoji} *${(page - 1) * 10 + i + 1}\\.* ${esc(String(q.score))}/${esc(String(q.total))} \\(${esc(String(Math.round(q.percentage)))}%\\)${q.module ? ` _${esc(q.module)}_` : ""}`;
      }).join("\n");
    const kb = pagination("stats:quizzes", page, totalPages, "menu:stats");
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...kb }); }
    catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...kb }); }
  });
}
