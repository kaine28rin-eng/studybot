import { Telegraf } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs } from "../utils/messages";
import { flashcardsMenu, plannerMenu, remindersMenu } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { parseReminderTime } from "./reminders";
import { formatDateTime } from "../../utils/helpers";

export function registerTextInput(bot: Telegraf<BotContext>) {
  bot.on("text", async (ctx, next) => {
    const awaiting = ctx.session.awaitingInput;
    if (!awaiting) return next();

    const text = ctx.message.text.trim();

    // ── Focus custom duration ──────────────────────────────────────────────
    if (awaiting === "focus:duration") {
      ctx.session.awaitingInput = undefined;
      const min = parseInt(text, 10);
      if (isNaN(min) || min < 1 || min > 480) {
        await ctx.reply("Please send a number between 1 and 480\\.", { parse_mode: "MarkdownV2" });
        return;
      }
      // Trigger the focus start via action simulation
      ctx.session.focusDuration = min;
      // Import and call directly
      const { prisma: db } = await import("../../lib/prisma");
      const user = await getOrCreateUser(ctx);
      const session = await db.studySession.create({ data: { userId: user.id, startTime: new Date(), isPomodoro: false } });
      ctx.session.focusState = "running";
      ctx.session.focusStart = Date.now();
      ctx.session.focusSessionId = session.id;
      await ctx.reply(msgs.focusStarted(min), { parse_mode: "MarkdownV2" });
      setTimeout(async () => {
        if (ctx.session.focusSessionId !== session.id) return;
        await db.studySession.update({ where: { id: session.id }, data: { endTime: new Date(), duration: min * 60 } });
        ctx.session.focusState = "idle";
        ctx.session.focusSessionId = undefined;
        ctx.session.focusStart = undefined;
        await ctx.telegram.sendMessage(ctx.chat.id, msgs.focusEnded(min), { parse_mode: "MarkdownV2" });
      }, min * 60 * 1000);
      return;
    }

    // ── Flashcard question ─────────────────────────────────────────────────
    if (awaiting === "fc:question") {
      ctx.session.fcQuestion = text;
      ctx.session.awaitingInput = "fc:answer";
      await ctx.reply(msgs.fcAddPromptA, { parse_mode: "MarkdownV2" });
      return;
    }

    // ── Flashcard answer ───────────────────────────────────────────────────
    if (awaiting === "fc:answer") {
      ctx.session.awaitingInput = "fc:module";
      ctx.session.taskTitle = text; // reuse field for answer temp storage
      await ctx.reply(msgs.fcAddPromptModule, { parse_mode: "MarkdownV2" });
      return;
    }

    // ── Flashcard module ───────────────────────────────────────────────────
    if (awaiting === "fc:module") {
      ctx.session.awaitingInput = undefined;
      const user = await getOrCreateUser(ctx);
      const q = ctx.session.fcQuestion ?? "";
      const a = ctx.session.taskTitle ?? "";
      const mod = text.toLowerCase() === "skip" ? null : text;
      await prisma.flashcard.create({ data: { userId: user.id, question: q, answer: a, module: mod } });
      ctx.session.fcQuestion = undefined;
      ctx.session.taskTitle = undefined;
      await ctx.reply(msgs.fcAdded(q), { parse_mode: "MarkdownV2", ...flashcardsMenu() });
      return;
    }

    // ── Task title ─────────────────────────────────────────────────────────
    if (awaiting === "plan:title") {
      ctx.session.awaitingInput = undefined;
      const user = await getOrCreateUser(ctx);
      await prisma.task.create({ data: { userId: user.id, title: text } });
      await ctx.reply(msgs.planAdded(text), { parse_mode: "MarkdownV2", ...plannerMenu() });
      return;
    }

    // ── Mark task done ─────────────────────────────────────────────────────
    if (awaiting === "plan:markdone") {
      ctx.session.awaitingInput = undefined;
      const ids = JSON.parse(ctx.session.taskTitle ?? "[]") as string[];
      const num = parseInt(text, 10);
      if (isNaN(num) || num < 1 || num > ids.length) {
        await ctx.reply(msgs.planInvalidNum, { parse_mode: "MarkdownV2" });
        return;
      }
      const task = await prisma.task.update({ where: { id: ids[num - 1] }, data: { isDone: true } });
      ctx.session.taskTitle = undefined;
      await ctx.reply(msgs.planMarkedDone(task.title), { parse_mode: "MarkdownV2", ...plannerMenu() });
      return;
    }

    // ── Reminder message ───────────────────────────────────────────────────
    if (awaiting === "remind:message") {
      ctx.session.reminderMessage = text;
      ctx.session.awaitingInput = "remind:time";
      await ctx.reply(msgs.remindTimePrompt, { parse_mode: "MarkdownV2" });
      return;
    }

    // ── Reminder time ──────────────────────────────────────────────────────
    if (awaiting === "remind:time") {
      ctx.session.awaitingInput = undefined;
      const date = parseReminderTime(text);
      if (!date) {
        await ctx.reply(msgs.remindInvalidTime, { parse_mode: "MarkdownV2" });
        return;
      }
      const user = await getOrCreateUser(ctx);
      const message = ctx.session.reminderMessage ?? "";
      await prisma.reminder.create({ data: { userId: user.id, message, triggerAt: date } });
      ctx.session.reminderMessage = undefined;
      await ctx.reply(msgs.remindSet(message, formatDateTime(date)), { parse_mode: "MarkdownV2", ...remindersMenu() });
      return;
    }

    return next();
  });

  // Handle document uploads (save as file)
  bot.on("document", async (ctx) => {
    const doc = ctx.message.document;
    const caption = ctx.message.caption ?? "";
    const moduleMatch = caption.match(/module[:\s]+(.+)/i);
    const module = moduleMatch ? moduleMatch[1].trim() : "General";
    const user = await getOrCreateUser(ctx);
    await prisma.file.create({
      data: { userId: user.id, name: doc.file_name ?? "Untitled", module, telegramFileId: doc.file_id, mimeType: doc.mime_type, size: doc.file_size },
    });
    await ctx.reply(msgs.filesSaved(doc.file_name ?? "Untitled", module), { parse_mode: "MarkdownV2" });
  });

  // Handle audio uploads (save as music track)
  bot.on("audio", async (ctx) => {
    const audio = ctx.message.audio;
    const caption = ctx.message.caption ?? "";
    const musicMatch = caption.match(/music[:\s]+(.+)/i);
    const title = audio.title ?? (musicMatch ? musicMatch[1].trim() : audio.file_name ?? "Unknown Track");
    const artist = audio.performer ?? undefined;
    const user = await getOrCreateUser(ctx);
    const count = await prisma.musicTrack.count({ where: { userId: user.id } });
    await prisma.musicTrack.create({
      data: { userId: user.id, title, artist, telegramFileId: audio.file_id, duration: audio.duration, trackOrder: count },
    });
    await ctx.reply(msgs.musicSaved(title), { parse_mode: "MarkdownV2" });
  });
}
