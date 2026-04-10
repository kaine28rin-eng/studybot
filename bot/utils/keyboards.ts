import { Markup } from "telegraf";

export const mainMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback("🧠 Focus", "menu:focus"), Markup.button.callback("🃏 Flashcards", "menu:flashcards")],
    [Markup.button.callback("📝 Quiz", "menu:quiz"), Markup.button.callback("📅 Planner", "menu:planner")],
    [Markup.button.callback("📂 Files", "menu:files"), Markup.button.callback("🎵 Music", "menu:music")],
    [Markup.button.callback("📊 Stats", "menu:stats"), Markup.button.callback("⏰ Reminders", "menu:reminders")],
    [Markup.button.callback("📖 History", "menu:history")],
  ]);

export const back = (target = "menu:main") =>
  Markup.inlineKeyboard([[Markup.button.callback("← Back", target)]]);

export const backAndHome = (backTarget: string) =>
  Markup.inlineKeyboard([
    [Markup.button.callback("← Back", backTarget), Markup.button.callback("🏠 Home", "menu:main")],
  ]);

export const focusMenu = (running: boolean) =>
  running
    ? Markup.inlineKeyboard([
        [Markup.button.callback("⏹ Stop Session", "focus:stop"), Markup.button.callback("📊 Status", "focus:status")],
        [Markup.button.callback("← Back", "menu:main")],
      ])
    : Markup.inlineKeyboard([
        [Markup.button.callback("▶ 25 min", "focus:start:25"), Markup.button.callback("▶ 50 min", "focus:start:50")],
        [Markup.button.callback("⏱ Custom", "focus:start:custom"), Markup.button.callback("🍅 Pomodoro", "focus:pomodoro")],
        [Markup.button.callback("← Back", "menu:main")],
      ]);

export const flashcardsMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback("➕ Add Card", "fc:add"), Markup.button.callback("📚 Review All", "fc:review")],
    [Markup.button.callback("🗂 By Module", "fc:bymodule"), Markup.button.callback("📋 List Cards", "fc:list:1")],
    [Markup.button.callback("← Back", "menu:main")],
  ]);

export const reviewNav = (index: number, total: number, showAnswer: boolean) => {
  const rows = [];
  if (!showAnswer) rows.push([Markup.button.callback("💡 Reveal Answer", "fc:reveal")]);
  const navRow = [];
  if (index > 0) navRow.push(Markup.button.callback("← Prev", "fc:prev"));
  navRow.push(Markup.button.callback(`${index + 1}/${total}`, "fc:noop"));
  if (index < total - 1) navRow.push(Markup.button.callback("Next →", "fc:next"));
  rows.push(navRow);
  rows.push([Markup.button.callback("✅ Finish", "fc:done"), Markup.button.callback("🏠 Home", "menu:main")]);
  return Markup.inlineKeyboard(rows);
};

export const quizMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback("🎯 Quiz All", "quiz:start:all"), Markup.button.callback("📦 By Module", "quiz:bymodule")],
    [Markup.button.callback("← Back", "menu:main")],
  ]);

export const quizAnswer = (cardId: string) =>
  Markup.inlineKeyboard([
    [Markup.button.callback("✅ Got it!", `quiz:answer:correct:${cardId}`), Markup.button.callback("❌ Missed it", `quiz:answer:wrong:${cardId}`)],
  ]);

export const plannerMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback("➕ Add Task", "plan:add"), Markup.button.callback("📋 Today", "plan:today")],
    [Markup.button.callback("📅 All Tasks", "plan:all:1"), Markup.button.callback("✅ Mark Done", "plan:markdone")],
    [Markup.button.callback("← Back", "menu:main")],
  ]);

export const filesMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback("📦 Browse Modules", "files:modules"), Markup.button.callback("📋 All Files", "files:all:1")],
    [Markup.button.callback("← Back", "menu:main")],
  ]);

export const musicMenu = (playing: boolean) =>
  playing
    ? Markup.inlineKeyboard([
        [Markup.button.callback("⏭ Next", "music:next"), Markup.button.callback("⏹ Stop", "music:stop")],
        [Markup.button.callback("🔀 Shuffle", "music:shuffle"), Markup.button.callback("🎵 Now Playing", "music:now")],
        [Markup.button.callback("← Back", "menu:main")],
      ])
    : Markup.inlineKeyboard([
        [Markup.button.callback("▶ Play All", "music:play"), Markup.button.callback("🔀 Shuffle Play", "music:shuffleplay")],
        [Markup.button.callback("📃 Playlist", "music:list:1"), Markup.button.callback("← Back", "menu:main")],
      ]);

export const statsMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback("📊 Overview", "stats:overview"), Markup.button.callback("📈 Sessions", "stats:sessions:1")],
    [Markup.button.callback("🃏 Cards", "stats:cards"), Markup.button.callback("🎯 Quizzes", "stats:quizzes:1")],
    [Markup.button.callback("← Back", "menu:main")],
  ]);

export const remindersMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback("➕ Set Reminder", "remind:add"), Markup.button.callback("📋 My Reminders", "remind:list:1")],
    [Markup.button.callback("← Back", "menu:main")],
  ]);

export const pagination = (section: string, page: number, totalPages: number, backTarget = "menu:main") => {
  const nav: ReturnType<typeof Markup.button.callback>[] = [];
  if (page > 1) nav.push(Markup.button.callback("← Prev", `${section}:${page - 1}`));
  nav.push(Markup.button.callback(`${page}/${totalPages}`, "noop"));
  if (page < totalPages) nav.push(Markup.button.callback("Next →", `${section}:${page + 1}`));
  return Markup.inlineKeyboard([nav, [Markup.button.callback("← Back", backTarget)]]);
};
