import { Telegraf, Markup } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { quizMenu, quizAnswer, back } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { shuffle } from "../../utils/helpers";

export function registerQuiz(bot: Telegraf<BotContext>) {
  bot.command("quiz", showQuizMenu);
  bot.action("menu:quiz", async (ctx) => { await ctx.answerCbQuery(); await showQuizMenu(ctx); });

  async function showQuizMenu(ctx: BotContext) {
    try { await ctx.editMessageText(msgs.quizMenu, { parse_mode: "MarkdownV2", ...quizMenu() }); }
    catch { await ctx.reply(msgs.quizMenu, { parse_mode: "MarkdownV2", ...quizMenu() }); }
  }

  // Start quiz with all cards
  bot.action("quiz:start:all", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const cards = await prisma.flashcard.findMany({ where: { userId: user.id } });
    if (!cards.length) {
      await ctx.editMessageText(msgs.quizEmpty, { parse_mode: "MarkdownV2", ...back("menu:quiz") });
      return;
    }
    await startQuiz(ctx, shuffle(cards.map((c) => c.id)), undefined);
  });

  // By module selection
  bot.action("quiz:bymodule", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const modules = await prisma.flashcard.findMany({
      where: { userId: user.id, module: { not: null } },
      distinct: ["module"],
      select: { module: true },
    });
    if (!modules.length) {
      await ctx.editMessageText("No modules with flashcards found\\.", { parse_mode: "MarkdownV2", ...back("menu:quiz") });
      return;
    }
    const buttons = modules.map((m) => [Markup.button.callback(`📦 ${m.module}`, `quiz:startmod:${m.module}`)]);
    buttons.push([Markup.button.callback("← Back", "menu:quiz")]);
    await ctx.editMessageText("📦 *Pick a module to quiz:*", { parse_mode: "MarkdownV2", ...Markup.inlineKeyboard(buttons) });
  });

  bot.action(/^quiz:startmod:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const module = ctx.match[1];
    const user = await getOrCreateUser(ctx);
    const cards = await prisma.flashcard.findMany({ where: { userId: user.id, module } });
    if (!cards.length) {
      await ctx.editMessageText(msgs.quizEmpty, { parse_mode: "MarkdownV2", ...back("menu:quiz") });
      return;
    }
    await startQuiz(ctx, shuffle(cards.map((c) => c.id)), module);
  });

  async function startQuiz(ctx: BotContext, ids: string[], module: string | undefined) {
    const user = await getOrCreateUser(ctx);
    const result = await prisma.quizResult.create({
      data: { userId: user.id, score: 0, total: ids.length, percentage: 0, module },
    });
    ctx.session.quizCardIds = ids;
    ctx.session.quizIndex = 0;
    ctx.session.quizScore = 0;
    ctx.session.quizResultId = result.id;
    ctx.session.quizModule = module;
    await showQuizQuestion(ctx);
  }

  // Answer buttons
  bot.action(/^quiz:answer:(correct|wrong):(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const isCorrect = ctx.match[1] === "correct";
    const cardId = ctx.match[2];
    const resultId = ctx.session.quizResultId;
    if (!resultId) return;

    await prisma.quizItem.create({ data: { quizResultId: resultId, flashcardId: cardId, isCorrect } });
    if (isCorrect) ctx.session.quizScore = (ctx.session.quizScore ?? 0) + 1;

    ctx.session.quizIndex = (ctx.session.quizIndex ?? 0) + 1;
    const ids = ctx.session.quizCardIds ?? [];
    const index = ctx.session.quizIndex ?? 0;

    if (index >= ids.length) {
      // Quiz done
      const score = ctx.session.quizScore ?? 0;
      const total = ids.length;
      const pct = Math.round((score / total) * 100);
      await prisma.quizResult.update({ where: { id: resultId }, data: { score, percentage: pct } });
      ctx.session.quizCardIds = undefined;
      ctx.session.quizIndex = undefined;
      ctx.session.quizScore = undefined;
      ctx.session.quizResultId = undefined;
      await ctx.editMessageText(msgs.quizResult(score, total, pct), { parse_mode: "MarkdownV2", ...quizMenu() });
    } else {
      await showQuizQuestion(ctx);
    }
  });

  bot.action("quiz:noop", async (ctx) => { await ctx.answerCbQuery(); });
}

async function showQuizQuestion(ctx: BotContext) {
  const ids = ctx.session.quizCardIds ?? [];
  const index = ctx.session.quizIndex ?? 0;
  const card = await prisma.flashcard.findUnique({ where: { id: ids[index] } });
  if (!card) return;
  const text = msgs.quizQuestion(card.question, index, ids.length);
  try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...quizAnswer(card.id) }); }
  catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...quizAnswer(card.id) }); }
}
