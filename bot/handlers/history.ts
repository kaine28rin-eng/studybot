import { Telegraf } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { back, pagination } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { paginate, formatStudyTime, formatDateTime } from "../../utils/helpers";

export function registerHistory(bot: Telegraf<BotContext>) {
  bot.command("history", showHistory);
  bot.action("menu:history", async (ctx) => { await ctx.answerCbQuery(); await showHistory(ctx); });
  bot.action(/^history:(\d+)$/, async (ctx) => { await ctx.answerCbQuery(); await showHistory(ctx, parseInt(ctx.match[1], 10)); });

  async function showHistory(ctx: BotContext, page = 1) {
    const user = await getOrCreateUser(ctx);
    const all = await prisma.studySession.findMany({
      where: { userId: user.id, duration: { not: null } },
      orderBy: { startTime: "desc" },
    });
    if (!all.length) {
      try { await ctx.editMessageText(msgs.historyEmpty, { parse_mode: "MarkdownV2", ...back("menu:main") }); }
      catch { await ctx.reply(msgs.historyEmpty, { parse_mode: "MarkdownV2", ...back("menu:main") }); }
      return;
    }
    const totalSec = all.reduce((s, r) => s + (r.duration ?? 0), 0);
    const { data, totalPages } = paginate(all, page);
    const text = `📖 *Study History* \\(${all.length} sessions • ${esc(formatStudyTime(totalSec))} total\\)\n\n` +
      data.map((s, i) => {
        const num = (page - 1) * 10 + i + 1;
        const date = formatDateTime(s.startTime);
        const dur = s.duration ? formatStudyTime(s.duration) : "incomplete";
        const pomo = s.isPomodoro ? " 🍅" : "";
        return `*${num}\\.* ${esc(date)}\n   ⏱ _${esc(dur)}_${pomo}`;
      }).join("\n\n");
    const kb = pagination("history", page, totalPages, "menu:main");
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...kb }); }
    catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...kb }); }
  }
}
