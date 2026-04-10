import cron from "node-cron";
import { Telegram } from "telegraf";
import { prisma } from "../lib/prisma";
import { msgs } from "./utils/messages";

export function startReminderCron(telegram: Telegram) {
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();
      const due = await prisma.reminder.findMany({
        where: { isSent: false, triggerAt: { lte: now } },
        include: { user: true },
      });
      for (const reminder of due) {
        try {
          await telegram.sendMessage(reminder.user.telegramId, msgs.remindFired(reminder.message), { parse_mode: "MarkdownV2" });
          await prisma.reminder.update({ where: { id: reminder.id }, data: { isSent: true } });
        } catch (err) {
          console.error(`Failed to send reminder ${reminder.id}:`, err);
        }
      }
    } catch (err) {
      console.error("Reminder cron error:", err);
    }
  });
  console.log("⏰ Reminder cron started");
}
