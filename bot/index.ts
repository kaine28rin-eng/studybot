import "dotenv/config";
import { Telegraf, session } from "telegraf";
import { BotContext, SessionData } from "./types";
import { adminGuard } from "./utils/adminGuard";
import { registerStart } from "./handlers/start";
import { registerFocus } from "./handlers/focus";
import { registerFlashcards } from "./handlers/flashcards";
import { registerQuiz } from "./handlers/quiz";
import { registerPlanner } from "./handlers/planner";
import { registerFiles } from "./handlers/files";
import { registerMusic } from "./handlers/music";
import { registerStats } from "./handlers/stats";
import { registerReminders } from "./handlers/reminders";
import { registerHistory } from "./handlers/history";
import { registerTextInput } from "./handlers/textInput";
import { startReminderCron } from "./reminderCron";

const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) throw new Error("BOT_TOKEN is not set in .env");
if (!process.env.ADMIN_TELEGRAM_ID) throw new Error("ADMIN_TELEGRAM_ID is not set in .env");

const bot = new Telegraf<BotContext>(BOT_TOKEN);

// ── Session middleware (in-memory, replace with a store for production) ──────
bot.use(
  session({
    defaultSession: (): SessionData => ({}),
  })
);

// ── Admin guard — runs on every update ───────────────────────────────────────
bot.use(adminGuard);

// ── Register all handlers ────────────────────────────────────────────────────
registerStart(bot);
registerFocus(bot);
registerFlashcards(bot);
registerQuiz(bot);
registerPlanner(bot);
registerFiles(bot);
registerMusic(bot);
registerStats(bot);
registerReminders(bot);
registerHistory(bot);
registerTextInput(bot); // must be last — handles unmatched text

// ── Global error handler ─────────────────────────────────────────────────────
bot.catch((err, ctx) => {
  console.error(`Bot error for update ${ctx.update.update_id}:`, err);
  ctx.reply("Something went sideways\\. Try again — I promise I'm usually more reliable\\.", {
    parse_mode: "MarkdownV2",
  }).catch(() => {});
});

// ── Start ────────────────────────────────────────────────────────────────────
async function main() {
  startReminderCron(bot.telegram);

  await bot.launch({
    allowedUpdates: ["message", "callback_query"],
  });

  console.log("🤖 StudyBot is running in polling mode");
  console.log(`👤 Admin ID: ${process.env.ADMIN_TELEGRAM_ID}`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});

// Graceful shutdown
process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
