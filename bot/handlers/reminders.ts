import { Telegraf } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { remindersMenu, back, pagination } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { paginate, formatDateTime } from "../../utils/helpers";
import { parse, isValid, isAfter } from "date-fns";

export function registerReminders(bot: Telegraf<BotContext>) {
  bot.command("reminders", showMenu);
  bot.action("menu:reminders", async (ctx) => { await ctx.answerCbQuery(); await showMenu(ctx); });

  async function showMenu(ctx: BotContext) {
    try { await ctx.editMessageText(msgs.remindersMenu, { parse_mode: "MarkdownV2", ...remindersMenu() }); }
    catch { await ctx.reply(msgs.remindersMenu, { parse_mode: "MarkdownV2", ...remindersMenu() }); }
  }

  // Step 1: ask for message
  bot.action("remind:add", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.awaitingInput = "remind:message";
    await ctx.editMessageText(msgs.remindAddPrompt, { parse_mode: "MarkdownV2", ...back("menu:reminders") });
  });

  // List reminders
  bot.action(/^remind:list:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const page = parseInt(ctx.match[1], 10);
    const user = await getOrCreateUser(ctx);
    const all = await prisma.reminder.findMany({
      where: { userId: user.id, isSent: false, triggerAt: { gte: new Date() } },
      orderBy: { triggerAt: "asc" },
    });
    if (!all.length) {
      await ctx.editMessageText(msgs.remindEmpty, { parse_mode: "MarkdownV2", ...back("menu:reminders") });
      return;
    }
    const { data, totalPages } = paginate(all, page);
    const text = `⏰ *Upcoming Reminders* \\(${all.length}\\)\n\n` +
      data.map((r, i) => `*${(page - 1) * 10 + i + 1}\\.* ${esc(r.message)}\n   🕐 _${esc(formatDateTime(r.triggerAt))}_`).join("\n\n");
    const kb = pagination("remind:list", page, totalPages, "menu:reminders");
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...kb }); }
    catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...kb }); }
  });
}

// Parse "2024-12-25 09:00" format
export function parseReminderTime(input: string): Date | null {
  const formats = ["yyyy-MM-dd HH:mm", "yyyy-MM-dd HH:mm:ss", "dd/MM/yyyy HH:mm"];
  for (const fmt of formats) {
    const d = parse(input.trim(), fmt, new Date());
    if (isValid(d) && isAfter(d, new Date())) return d;
  }
  return null;
}
