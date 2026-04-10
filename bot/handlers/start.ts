import { Telegraf } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs } from "../utils/messages";
import { mainMenu } from "../utils/keyboards";

export function registerStart(bot: Telegraf<BotContext>) {
  bot.start(async (ctx) => {
    await getOrCreateUser(ctx);
    const name = ctx.from.first_name || "there";
    await ctx.reply(msgs.welcome(name), { parse_mode: "MarkdownV2", ...mainMenu() });
  });

  bot.command("menu", async (ctx) => {
    await ctx.reply(msgs.mainMenu, { parse_mode: "MarkdownV2", ...mainMenu() });
  });

  bot.command("help", async (ctx) => {
    await ctx.reply(
      "Use /start to open the main menu\\. Everything is just a button away\\.",
      { parse_mode: "MarkdownV2", ...mainMenu() }
    );
  });

  bot.action("menu:main", async (ctx) => {
    await ctx.answerCbQuery();
    try {
      await ctx.editMessageText(msgs.mainMenu, { parse_mode: "MarkdownV2", ...mainMenu() });
    } catch {
      await ctx.reply(msgs.mainMenu, { parse_mode: "MarkdownV2", ...mainMenu() });
    }
  });
}
