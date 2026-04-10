import { Telegraf, Markup } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { plannerMenu, back, pagination } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { paginate, formatDate } from "../../utils/helpers";
import { startOfDay, endOfDay } from "date-fns";

export function registerPlanner(bot: Telegraf<BotContext>) {
  bot.command("plan", showPlannerMenu);
  bot.action("menu:planner", async (ctx) => { await ctx.answerCbQuery(); await showPlannerMenu(ctx); });

  async function showPlannerMenu(ctx: BotContext) {
    try { await ctx.editMessageText(msgs.plannerMenu, { parse_mode: "MarkdownV2", ...plannerMenu() }); }
    catch { await ctx.reply(msgs.plannerMenu, { parse_mode: "MarkdownV2", ...plannerMenu() }); }
  }

  // Add task
  bot.action("plan:add", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.awaitingInput = "plan:title";
    await ctx.editMessageText(msgs.planAddPrompt, { parse_mode: "MarkdownV2", ...back("menu:planner") });
  });

  // Today's tasks
  bot.action("plan:today", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const now = new Date();
    const tasks = await prisma.task.findMany({
      where: { userId: user.id, OR: [{ dueDate: null }, { dueDate: { gte: startOfDay(now), lte: endOfDay(now) } }] },
      orderBy: [{ isDone: "asc" }, { priority: "desc" }, { createdAt: "asc" }],
    });
    if (!tasks.length) {
      await ctx.editMessageText(msgs.planTodayEmpty, { parse_mode: "MarkdownV2", ...back("menu:planner") });
      return;
    }
    const text = `📋 *Today's Tasks*\n\n` + tasks.map((t, i) =>
      `${t.isDone ? "✅" : priorityEmoji(t.priority)} *${i + 1}\\.* ${esc(t.title)}`
    ).join("\n");
    await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...back("menu:planner") });
  });

  // All tasks paginated
  bot.action(/^plan:all:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const page = parseInt(ctx.match[1], 10);
    const user = await getOrCreateUser(ctx);
    const all = await prisma.task.findMany({ where: { userId: user.id }, orderBy: [{ isDone: "asc" }, { createdAt: "desc" }] });
    if (!all.length) {
      await ctx.editMessageText(msgs.planEmpty, { parse_mode: "MarkdownV2", ...back("menu:planner") });
      return;
    }
    const { data, totalPages } = paginate(all, page);
    const text = `📅 *All Tasks* \\(${all.length} total\\)\n\n` +
      data.map((t, i) => `${t.isDone ? "✅" : priorityEmoji(t.priority)} *${(page - 1) * 10 + i + 1}\\.* ${esc(t.title)}${t.dueDate ? ` _— ${esc(formatDate(t.dueDate))}_` : ""}`).join("\n");
    const kb = pagination("plan:all", page, totalPages, "menu:planner");
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...kb }); }
    catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...kb }); }
  });

  // Mark done — show list then await number
  bot.action("plan:markdone", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const tasks = await prisma.task.findMany({ where: { userId: user.id, isDone: false }, orderBy: { createdAt: "asc" } });
    if (!tasks.length) {
      await ctx.editMessageText("All tasks are already done\\! 🎉", { parse_mode: "MarkdownV2", ...back("menu:planner") });
      return;
    }
    const text = `✅ *Mark a task done*\n\nSend the number:\n\n` +
      tasks.map((t, i) => `*${i + 1}\\.* ${esc(t.title)}`).join("\n");
    ctx.session.awaitingInput = "plan:markdone";
    // Store IDs order in session via a simple JSON trick
    ctx.session.taskTitle = JSON.stringify(tasks.map((t) => t.id));
    await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...back("menu:planner") });
  });
}

function priorityEmoji(p: string) {
  return p === "HIGH" ? "🔴" : p === "MEDIUM" ? "🟡" : "⚪";
}
