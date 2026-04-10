import { Telegraf, Markup } from "telegraf";
import { BotContext } from "../types";
import { getOrCreateUser } from "../utils/user";
import { msgs, esc } from "../utils/messages";
import { musicMenu, back, pagination } from "../utils/keyboards";
import { prisma } from "../../lib/prisma";
import { paginate, shuffle } from "../../utils/helpers";

export function registerMusic(bot: Telegraf<BotContext>) {
  bot.command("music", showMusicMenu);
  bot.action("menu:music", async (ctx) => { await ctx.answerCbQuery(); await showMusicMenu(ctx); });

  async function showMusicMenu(ctx: BotContext) {
    const playing = ctx.session.musicPlaying ?? false;
    try { await ctx.editMessageText(msgs.musicMenu, { parse_mode: "MarkdownV2", ...musicMenu(playing) }); }
    catch { await ctx.reply(msgs.musicMenu, { parse_mode: "MarkdownV2", ...musicMenu(playing) }); }
  }

  // Play all (in order)
  bot.action("music:play", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const tracks = await prisma.musicTrack.findMany({ where: { userId: user.id }, orderBy: { trackOrder: "asc" } });
    if (!tracks.length) {
      await ctx.editMessageText(msgs.musicEmpty, { parse_mode: "MarkdownV2", ...back("menu:music") });
      return;
    }
    ctx.session.playlistIds = tracks.map((t) => t.id);
    ctx.session.currentTrackIndex = 0;
    ctx.session.musicPlaying = true;
    await sendCurrentTrack(ctx);
  });

  // Shuffle play
  bot.action("music:shuffleplay", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getOrCreateUser(ctx);
    const tracks = await prisma.musicTrack.findMany({ where: { userId: user.id } });
    if (!tracks.length) {
      await ctx.editMessageText(msgs.musicEmpty, { parse_mode: "MarkdownV2", ...back("menu:music") });
      return;
    }
    ctx.session.playlistIds = shuffle(tracks.map((t) => t.id));
    ctx.session.currentTrackIndex = 0;
    ctx.session.musicPlaying = true;
    await ctx.editMessageText(msgs.musicShuffled, { parse_mode: "MarkdownV2", ...musicMenu(true) });
    await sendCurrentTrack(ctx);
  });

  // Shuffle (re-shuffle current playlist)
  bot.action("music:shuffle", async (ctx) => {
    await ctx.answerCbQuery();
    const ids = ctx.session.playlistIds ?? [];
    if (!ids.length) { await ctx.answerCbQuery("Nothing in playlist.", { show_alert: true }); return; }
    ctx.session.playlistIds = shuffle(ids);
    ctx.session.currentTrackIndex = 0;
    await ctx.editMessageText(msgs.musicShuffled, { parse_mode: "MarkdownV2", ...musicMenu(true) });
    await sendCurrentTrack(ctx);
  });

  // Next track
  bot.action("music:next", async (ctx) => {
    await ctx.answerCbQuery();
    const ids = ctx.session.playlistIds ?? [];
    const idx = (ctx.session.currentTrackIndex ?? 0) + 1;
    if (idx >= ids.length) {
      await ctx.editMessageText(msgs.musicNoNext, { parse_mode: "MarkdownV2", ...musicMenu(false) });
      ctx.session.musicPlaying = false;
      return;
    }
    ctx.session.currentTrackIndex = idx;
    await sendCurrentTrack(ctx);
  });

  // Stop
  bot.action("music:stop", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.musicPlaying = false;
    await ctx.editMessageText(msgs.musicStopped, { parse_mode: "MarkdownV2", ...musicMenu(false) });
  });

  // Now playing
  bot.action("music:now", async (ctx) => {
    await ctx.answerCbQuery();
    const ids = ctx.session.playlistIds ?? [];
    const idx = ctx.session.currentTrackIndex ?? 0;
    if (!ids.length) { await ctx.answerCbQuery(msgs.musicNothingPlaying, { show_alert: true }); return; }
    const track = await prisma.musicTrack.findUnique({ where: { id: ids[idx] } });
    if (!track) return;
    await ctx.editMessageText(msgs.musicNowPlaying(track.title, track.artist), { parse_mode: "MarkdownV2", ...musicMenu(true) });
  });

  // Playlist view (paginated)
  bot.action(/^music:list:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const page = parseInt(ctx.match[1], 10);
    const user = await getOrCreateUser(ctx);
    const all = await prisma.musicTrack.findMany({ where: { userId: user.id }, orderBy: { trackOrder: "asc" } });
    if (!all.length) {
      await ctx.editMessageText(msgs.musicEmpty, { parse_mode: "MarkdownV2", ...back("menu:music") });
      return;
    }
    const { data, totalPages } = paginate(all, page);
    const text = `🎵 *Playlist* \\(${all.length} tracks\\)\n\n` +
      data.map((t, i) => `🎵 *${(page - 1) * 10 + i + 1}\\.* ${esc(t.title)}${t.artist ? ` — _${esc(t.artist)}_` : ""}`).join("\n");
    const kb = pagination("music:list", page, totalPages, "menu:music");
    try { await ctx.editMessageText(text, { parse_mode: "MarkdownV2", ...kb }); }
    catch { await ctx.reply(text, { parse_mode: "MarkdownV2", ...kb }); }
  });
}

async function sendCurrentTrack(ctx: BotContext) {
  const ids = ctx.session.playlistIds ?? [];
  const idx = ctx.session.currentTrackIndex ?? 0;
  if (!ids[idx]) return;
  const track = await prisma.musicTrack.findUnique({ where: { id: ids[idx] } });
  if (!track) return;
  await ctx.replyWithAudio(track.telegramFileId, {
    caption: msgs.musicNowPlaying(track.title, track.artist),
    parse_mode: "MarkdownV2",
    ...musicMenu(true),
  });
}
