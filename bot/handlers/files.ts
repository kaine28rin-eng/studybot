import { Telegraf, Markup } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { filesMenu, back } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { paginate } from "../../utils/helpers";

export function registerFiles(bot: Telegraf<BotContext>) {
  bot.command("files", showFilesMenu);
  bot.action("menu:files", async (ctx) => { await ctx.answerCbQuery(); await showFilesMenu(ctx); });

  async function showFilesMenu(ctx: BotContext) {
    try { await ctx.editMessageText(msgs.filesMenu, { parse_mode: "MarkdownV2", ...filesMenu() }); }
    catch { await ctx.reply(msgs.filesMenu, { parse_mode: "MarkdownV2", ...filesMenu() }); }
  }

  // Browse modules
  bot.action("files:modules", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const modules = await prisma.file.findMany({
      where: { userId: user.id },
      distinct: ["module"],
      select: { module: true },
      orderBy: { module: "asc" },
    });
    if (!modules.length) {
      await ctx.editMessageText(msgs.filesEmpty, { parse_mode: "MarkdownV2", ...back("menu:files") });
      return;
    }
    const buttons = modules.map((m) => [Markup.button.callback(`📦 ${m.module}`, `files:mod:${m.module}:1`)]);
    buttons.push([Markup.button.callback("← Back", "menu:files")]);
    await ctx.editMessageText("📦 *Select a module:*", { parse_mode: "MarkdownV2", ...Markup.inlineKeyboard(buttons) });
  });

  // Files in module (paginated)
  bot.action(/^files:mod:(.+):(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const module = ctx.match[1];
    const page = parseInt(ctx.match[2], 10);
    const user = await getOrCreateUser(ctx);
    const all = await prisma.file.findMany({ where: { userId: user.id, module }, orderBy: { name: "asc" } });
    if (!all.length) {
      await ctx.editMessageText(msgs.filesModuleEmpty, { parse_mode: "MarkdownV2", ...back("files:modules") });
      return;
    }
    const { data, totalPages } = paginate(all, page);
    const text = `📂 *${esc(module)}* \\(${all.length} files\\)\n\nTap a file to download:`;
    const fileButtons = data.map((f) => [Markup.button.callback(`📄 ${f.name.substring(0, 40)}`, `files:send:${f.id}`)]);
    const navRow: ReturnType<typeof Markup.button.callback>[] = [];
    if (page > 1) navRow.push(Markup.button.callback("← Prev", `files:mod:${module}:${page - 1}`));
    navRow.push(Markup.button.callback(`${page}/${totalPages}`, "noop"));
    if (page < totalPages) navRow.push(Markup.button.callback("Next →", `files:mod:${module}:${page + 1}`));
    fileButtons.push(navRow);
    fileButtons.push([Markup.button.callback("← Back", "files:modules")]);
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...Markup.inlineKeyboard(fileButtons) }); }
    catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...Markup.inlineKeyboard(fileButtons) }); }
  });

  // All files paginated
  bot.action(/^files:all:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const page = parseInt(ctx.match[1], 10);
    const user = await getOrCreateUser(ctx);
    const all = await prisma.file.findMany({ where: { userId: user.id }, orderBy: [{ module: "asc" }, { name: "asc" }] });
    if (!all.length) {
      await ctx.editMessageText(msgs.filesEmpty, { parse_mode: "MarkdownV2", ...back("menu:files") });
      return;
    }
    const { data, totalPages } = paginate(all, page);
    const text = `📂 *All Files* \\(${all.length} total\\)\n\nTap a file to download:`;
    const fileButtons = data.map((f) => [Markup.button.callback(`📄 ${f.name.substring(0, 35)} \\[${esc(f.module)}\\]`, `files:send:${f.id}`)]);
    const navRow: ReturnType<typeof Markup.button.callback>[] = [];
    if (page > 1) navRow.push(Markup.button.callback("← Prev", `files:all:${page - 1}`));
    navRow.push(Markup.button.callback(`${page}/${totalPages}`, "noop"));
    if (page < totalPages) navRow.push(Markup.button.callback("Next →", `files:all:${page + 1}`));
    fileButtons.push(navRow);
    fileButtons.push([Markup.button.callback("← Back", "menu:files")]);
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...Markup.inlineKeyboard(fileButtons) }); }
    catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...Markup.inlineKeyboard(fileButtons) }); }
  });

  // Send file
  bot.action(/^files:send:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery("Sending file…");
    const fileId = ctx.match[1];
    const file = await prisma.file.findUnique({ where: { id: fileId } });
    if (!file) { await ctx.answerCbQuery("File not found.", { show_alert: true }); return; }
    await ctx.replyWithDocument(file.telegramFileId, { caption: `📄 *${esc(file.name)}*\n📦 Module: ${esc(file.module)}`, parse_mode: "MarkdownV2" });
  });
}
