import { prisma } from "../../lib/prisma";
import { BotContext } from "../types";

export async function getOrCreateUser(ctx: BotContext) {
  const tg = ctx.from!;
  return prisma.user.upsert({
    where: { telegramId: String(tg.id) },
    update: { username: tg.username, firstName: tg.first_name, lastName: tg.last_name },
    create: { telegramId: String(tg.id), username: tg.username, firstName: tg.first_name, lastName: tg.last_name },
  });
}
