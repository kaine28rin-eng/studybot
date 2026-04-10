import { BotContext } from "../types";
import { msgs } from "./messages";

export async function adminGuard(ctx: BotContext, next: () => Promise<void>): Promise<void> {
  // Silently ignore all group/channel messages
  if (ctx.chat?.type !== "private") return;

  const userId = String(ctx.from?.id);
  const adminId = process.env.ADMIN_TELEGRAM_ID;

  if (!adminId || userId !== adminId) {
    await ctx.reply(msgs.errorNotAdmin, { parse_mode: "MarkdownV2" });
    return;
  }

  return next();
}
