import { Telegraf } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { focusMenu, back } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { formatSeconds } from "../../utils/helpers";

async function startSession(ctx: BotContext, minutes: number, isPomodoro: boolean) {
  const user = await getOrCreateUser(ctx);
  const session = await prisma.studySession.create({
    data: { userId: user.id, startTime: new Date(), isPomodoro },
  });

  ctx.session.focusState = "running";
  ctx.session.focusStart = Date.now();
  ctx.session.focusDuration = minutes;
  ctx.session.focusSessionId = session.id;

  const text = msgs.focusStarted(minutes);
  try {
    await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...focusMenu(true) });
  } catch {
    await ctx.reply(text, { parse_mode: "MarkdownV2", ...focusMenu(true) });
  }

  // Auto-complete timer
  setTimeout(async () => {
    if (ctx.session.focusSessionId !== session.id) return;
    const duration = minutes * 60;
    await prisma.studySession.update({ where: { id: session.id }, data: { endTime: new Date(), duration } });
    ctx.session.focusState = "idle";
    ctx.session.focusSessionId = undefined;
    ctx.session.focusStart = undefined;
    await ctx.telegram.sendMessage(ctx.chat!.id, msgs.focusEnded(minutes), { parse_mode: "MarkdownV2" });
  }, minutes * 60 * 1000);
}

export function registerFocus(bot: Telegraf<BotContext>) {
  bot.command("focus", async (ctx) => {
    await ctx.reply(msgs.focusMenu, { parse_mode: "MarkdownV2", ...focusMenu(ctx.session.focusState === "running") });
  });

  bot.action("menu:focus", async (ctx) => {
    await ctx.answerCbQuery();
    try {
      await ctx.editMessageText(msgs.focusMenu, { parse_mode: "MarkdownV2", ...focusMenu(ctx.session.focusState === "running") });
    } catch {
      await ctx.reply(msgs.focusMenu, { parse_mode: "MarkdownV2", ...focusMenu(ctx.session.focusState === "running") });
    }
  });

  bot.action(/^focus:start:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    if (ctx.session.focusState === "running") {
      await ctx.answerCbQuery(esc("You already have an active session!"), { show_alert: true });
      return;
    }
    const min = parseInt(ctx.match[1], 10);
    await startSession(ctx, min, false);
  });

  bot.action("focus:start:custom", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.awaitingInput = "focus:duration";
    await ctx.editMessageText(msgs.focusCustomPrompt, { parse_mode: "MarkdownV2", ...back("menu:focus") });
  });

  bot.action("focus:pomodoro", async (ctx) => {
    await ctx.answerCbQuery();
    if (ctx.session.focusState === "running") {
      await ctx.answerCbQuery("Session already running!", { show_alert: true });
      return;
    }
    ctx.session.pomodoroRound = (ctx.session.pomodoroRound ?? 0) + 1;
    const round = ctx.session.pomodoroRound;
    await ctx.editMessageText(msgs.pomodoroStart(round), { parse_mode: "MarkdownV2", ...focusMenu(false) });
    await startSession(ctx, 25, true);
  });

  bot.action("focus:stop", async (ctx) => {
    await ctx.answerCbQuery();
    const { focusSessionId, focusStart } = ctx.session;
    if (!focusSessionId || !focusStart) {
      await ctx.editMessageText(msgs.focusNotRunning, { parse_mode: "MarkdownV2", ...focusMenu(false) });
      return;
    }
    const durSec = Math.floor((Date.now() - focusStart) / 1000);
    await prisma.studySession.update({ where: { id: focusSessionId }, data: { endTime: new Date(), duration: durSec } });
    ctx.session.focusState = "idle";
    ctx.session.focusSessionId = undefined;
    ctx.session.focusStart = undefined;
    await ctx.editMessageText(msgs.focusStopped(Math.floor(durSec / 60), durSec % 60), { parse_mode: "MarkdownV2", ...focusMenu(false) });
  });

  bot.action("focus:status", async (ctx) => {
    await ctx.answerCbQuery();
    const { focusStart, focusDuration } = ctx.session;
    if (!focusStart) { await ctx.answerCbQuery("No active session.", { show_alert: true }); return; }
    const elapsed = Math.floor((Date.now() - focusStart) / 1000);
    const rem = focusDuration ? focusDuration * 60 - elapsed : null;
    await ctx.editMessageText(msgs.focusStatus(formatSeconds(elapsed), rem && rem > 0 ? formatSeconds(rem) : "∞"), { parse_mode: "MarkdownV2", ...focusMenu(true) });
  });
}
