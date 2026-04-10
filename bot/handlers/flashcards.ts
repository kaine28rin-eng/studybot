import { Telegraf } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { flashcardsMenu, reviewNav, back, pagination } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { paginate } from "../../utils/helpers";

export function registerFlashcards(bot: Telegraf<BotContext>) {
  // ── Menu ──────────────────────────────────────────────────────────────────
  bot.command("flashcards", showFcMenu);
  bot.action("menu:flashcards", async (ctx) => { await ctx.answerCbQuery(); await showFcMenu(ctx); });

  async function showFcMenu(ctx: BotContext) {
    try { await ctx.editMessageText(msgs.fcMenu, { parse_mode: "MarkdownV2", ...flashcardsMenu() }); }
    catch { await ctx.reply(msgs.fcMenu, { parse_mode: "MarkdownV2", ...flashcardsMenu() }); }
  }

  // ── Add card — step 1: question ───────────────────────────────────────────
  bot.action("fc:add", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.awaitingInput = "fc:question";
    await ctx.editMessageText(msgs.fcAddPromptQ, { parse_mode: "MarkdownV2", ...back("menu:flashcards") });
  });

  // ── List all cards (paginated) ─────────────────────────────────────────────
  bot.action(/^fc:list:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const page = parseInt(ctx.match[1], 10);
    const user = await getOrCreateUser(ctx);
    const all = await prisma.flashcard.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    if (!all.length) {
      try { await ctx.editMessageText(msgs.fcEmpty, { parse_mode: "MarkdownV2", ...back("menu:flashcards") }); } catch { await ctx.reply(msgs.fcEmpty, { parse_mode: "MarkdownV2", ...back("menu:flashcards") }); }
      return;
    }
    const { data, totalPages } = paginate(all, page);
    const text = `🃏 *Your Flashcards* \\(${all.length} total\\)\n\n` +
      data.map((c, i) => `*${(page - 1) * 10 + i + 1}\\.* ${escapeForList(c.question)}${c.module ? ` _\\[${escapeForList(c.module)}\\]_` : ""}`).join("\n");
    const kb = pagination("fc:list", page, totalPages, "menu:flashcards");
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...kb }); } catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...kb }); }
  });

  // ── Review all ────────────────────────────────────────────────────────────
  bot.action("fc:review", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const cards = await prisma.flashcard.findMany({ where: { userId: user.id } });
    if (!cards.length) {
      await ctx.editMessageText(msgs.fcEmpty, { parse_mode: "MarkdownV2", ...back("menu:flashcards") });
      return;
    }
    ctx.session.reviewCardIds = cards.map((c) => c.id);
    ctx.session.reviewIndex = 0;
    ctx.session.reviewShowAnswer = false;
    await showCard(ctx);
  });

  // ── By module ─────────────────────────────────────────────────────────────
  bot.action("fc:bymodule", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const modules = await prisma.flashcard.findMany({
      where: { userId: user.id, module: { not: null } },
      distinct: ["module"],
      select: { module: true },
    });
    if (!modules.length) {
      await ctx.editMessageText("No modules found\\. Add cards with a module tag first\\.", { parse_mode: "MarkdownV2", ...back("menu:flashcards") });
      return;
    }
    const { Markup } = await import("telegraf");
    const buttons = modules.map((m) => [Markup.button.callback(`📦 ${m.module}`, `fc:reviewmod:${m.module}`)]);
    buttons.push([Markup.button.callback("← Back", "menu:flashcards")]);
    try { await ctx.editMessageText("📦 *Select a module to review:*", { parse_mode: "MarkdownV2", ...Markup.inlineKeyboard(buttons) }); }
    catch { await ctx.reply("📦 *Select a module to review:*", { parse_mode: "MarkdownV2", ...Markup.inlineKeyboard(buttons) }); }
  });

  bot.action(/^fc:reviewmod:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const module = ctx.match[1];
    const user = await getOrCreateUser(ctx);
    const cards = await prisma.flashcard.findMany({ where: { userId: user.id, module } });
    if (!cards.length) {
      await ctx.editMessageText(msgs.fcModuleEmpty, { parse_mode: "MarkdownV2", ...back("fc:bymodule") });
      return;
    }
    ctx.session.reviewCardIds = cards.map((c) => c.id);
    ctx.session.reviewIndex = 0;
    ctx.session.reviewShowAnswer = false;
    await showCard(ctx);
  });

  // ── Navigation inside review ───────────────────────────────────────────────
  bot.action("fc:reveal", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.reviewShowAnswer = true;
    await showCard(ctx);
  });

  bot.action("fc:next", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.reviewIndex = (ctx.session.reviewIndex ?? 0) + 1;
    ctx.session.reviewShowAnswer = false;
    await showCard(ctx);
  });

  bot.action("fc:prev", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.reviewIndex = Math.max(0, (ctx.session.reviewIndex ?? 0) - 1);
    ctx.session.reviewShowAnswer = false;
    await showCard(ctx);
  });

  bot.action("fc:done", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.reviewCardIds = undefined;
    ctx.session.reviewIndex = undefined;
    ctx.session.reviewShowAnswer = false;
    await ctx.editMessageText(msgs.fcReviewDone, { parse_mode: "MarkdownV2", ...flashcardsMenu() });
  });

  bot.action("fc:noop", async (ctx) => { await ctx.answerCbQuery(); });
  bot.action("noop", async (ctx) => { await ctx.answerCbQuery(); });
}

async function showCard(ctx: BotContext) {
  const ids = ctx.session.reviewCardIds ?? [];
  const index = ctx.session.reviewIndex ?? 0;
  const showAnswer = ctx.session.reviewShowAnswer ?? false;
  const total = ids.length;

  if (index >= total) {
    await ctx.editMessageText(msgs.fcReviewDone, { parse_mode: "MarkdownV2" });
    return;
  }

  const card = await prisma.flashcard.findUnique({ where: { id: ids[index] } });
  if (!card) return;

  const text = showAnswer
    ? msgs.fcQuestion(card.question, index, total) + "\n\n" + msgs.fcAnswer(card.answer)
    : msgs.fcQuestion(card.question, index, total);

  const kb = reviewNav(index, total, showAnswer);
  try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...kb }); }
  catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...kb }); }
}

function escapeForList(t: string) {
  return t.replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, "\\$&").substring(0, 60);
}
