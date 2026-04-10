export function esc(text: string): string {
  return String(text).replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, "\\$&");
}

export const msgs = {
  welcome: (name: string) =>
    `👋 Hey, *${esc(name)}*\\! Welcome to your personal study command center\\.\n\nI'm built to help you *focus*, learn fast, and actually get things done — no fluff\\.\n\n🧠 *Focus* — timed sessions \\+ Pomodoro\n🃏 *Flashcards* — spaced repetition that works\n📝 *Quiz* — test yourself honestly\n📅 *Planner* — tasks with deadlines\n📂 *Files* — materials by module\n🎵 *Music* — study vibes\n📊 *Stats* — track your progress\n\nReady when you are\\.`,

  mainMenu: "What are we working on today\\?",

  focusMenu: "🧠 *Focus Mode*\n\nPick a session length or go custom\\.",
  focusStarted: (min: number) =>
    `🚀 *Session started\\!* You've got *${esc(String(min))} minutes* — make them count\\.`,
  focusStopped: (min: number, sec: number) =>
    `✅ *Session complete\\!*\n\nYou studied for *${esc(String(min))}m ${esc(String(sec))}s*\\. That's real progress\\.`,
  focusAlreadyRunning: "⚠️ You already have an active session\\. Stop it first\\.",
  focusNotRunning: "No active session found\\. Start one first\\!",
  focusStatus: (elapsed: string, remaining: string) =>
    `⏱ *Session in progress*\n\n• Elapsed: *${esc(elapsed)}*\n• Remaining: *${esc(remaining)}*`,
  focusCustomPrompt: "⏱ How many minutes do you want to focus? Send a number \\(1–480\\)\\.",
  focusEnded: (min: number) =>
    `⏰ *Time's up\\!* Your *${esc(String(min))}\\-minute* session is done\\. Take a breath — you've earned it\\.`,
  pomodoroStart: (round: number) =>
    `🍅 *Pomodoro — Round ${esc(String(round))}*\n\n25 minutes\\. Let's go\\.`,
  pomodoroBreak: (long: boolean) =>
    long
      ? `🛋 *Long break\\!* 15 minutes — you've earned it\\.`
      : `☕ *Short break\\!* 5 minutes\\. Breathe\\.`,

  fcMenu: "🃏 *Flashcards*\n\nBuild your deck and review it the smart way\\.",
  fcAddPromptQ: "📝 Send me your *question*:",
  fcAddPromptA: "💡 Now send me the *answer*:",
  fcAddPromptModule: "📦 Which module is this for\\? \\(or type `skip`\\)",
  fcAdded: (q: string) => `✅ Card added\\!\n\n*Q:* ${esc(q)}`,
  fcEmpty: "No flashcards yet\\. Add your first one to get started\\!",
  fcModuleEmpty: "No flashcards found for that module\\.",
  fcQuestion: (q: string, i: number, total: number) =>
    `🃏 *Card ${esc(String(i + 1))} of ${esc(String(total))}*\n\n*Question:*\n${esc(q)}`,
  fcAnswer: (a: string) => `💡 *Answer:*\n\n${esc(a)}`,
  fcReviewDone: "🎉 You've reviewed all your cards\\. Solid work\\.",
  fcDeleted: "🗑 Card deleted\\.",

  quizMenu: "📝 *Quiz Mode*\n\nLet's see what you actually know\\.",
  quizQuestion: (q: string, i: number, total: number) =>
    `🎯 *Question ${esc(String(i + 1))} of ${esc(String(total))}*\n\n${esc(q)}\n\n_Was your answer correct\\?_`,
  quizResult: (score: number, total: number, pct: number) => {
    const e = pct >= 80 ? "🏆" : pct >= 60 ? "📈" : "💪";
    const t =
      pct >= 80
        ? "Excellent\\! You're on fire\\."
        : pct >= 60
        ? "Solid\\. Keep building on this\\."
        : "Every attempt counts\\. You'll get there\\.";
    return `${e} *Quiz Complete\\!*\n\nScore: *${esc(String(score))}/${esc(String(total))}* \\(${esc(String(pct))}%\\)\n\n${t}`;
  },
  quizEmpty: "You need at least one flashcard to start a quiz\\.",

  plannerMenu: "📅 *Planner*\n\nYour tasks, your terms\\.",
  planAddPrompt: "📝 What's the task? Send me a title:",
  planAdded: (title: string) =>
    `✅ Task added: *${esc(title)}*\n\nI'll keep track of it\\.`,
  planEmpty: "No tasks yet — you're either very organized or just getting started\\.",
  planTodayEmpty: "Nothing due today\\. Use the time wisely\\.",
  planMarkDonePrompt: "Send the task number you want to mark done:",
  planMarkedDone: (title: string) =>
    `✅ *${esc(title)}* — done\\! Keep the momentum going\\.`,
  planInvalidNum: "That number doesn't match any task\\. Try again\\.",

  filesMenu: "📂 *Files*\n\nYour study materials, organized by module\\.",
  filesEmpty: "No files uploaded yet\\. Send me a file with a caption like:\n`module: Linguistics`",
  filesModuleEmpty: "No files in that module\\.",
  filesSaved: (name: string, mod: string) =>
    `📎 *${esc(name)}* saved to module *${esc(mod)}*\\.`,

  musicMenu: "🎵 *Music*\n\nFuel your focus with the right vibe\\.",
  musicEmpty:
    "No tracks yet\\. Send me audio files with a caption like:\n`music: Lo-Fi Chill`",
  musicNowPlaying: (title: string, artist?: string | null) =>
    `🎵 *Now Playing*\n\n${esc(title)}${artist ? `\nby ${esc(artist)}` : ""}`,
  musicStopped: "⏹ Music stopped\\. Silence is also a vibe\\.",
  musicShuffled: "🔀 Playlist shuffled\\!",
  musicSaved: (title: string) => `🎵 *${esc(title)}* added to playlist\\.`,
  musicNoNext: "That was the last track\\.",
  musicNothingPlaying: "Nothing is playing right now\\.",

  statsOverview: (
    sessions: number,
    totalTime: string,
    cards: number,
    quizzes: number,
    tasks: number
  ) =>
    `📊 *Your Stats*\n\n🧠 Sessions: *${esc(String(sessions))}*\n⏱ Total Study Time: *${esc(totalTime)}*\n🃏 Flashcards: *${esc(String(cards))}*\n🎯 Quizzes Taken: *${esc(String(quizzes))}*\n✅ Tasks Done: *${esc(String(tasks))}*`,

  remindersMenu: "⏰ *Reminders*\n\nSet it and forget it — I'll ping you on time\\.",
  remindAddPrompt: "📝 What should I remind you about\\? Send the message:",
  remindTimePrompt:
    "🕐 When? Send a date and time like:\n`2024\\-12\\-25 09:00`\nFormat: `YYYY\\-MM\\-DD HH:MM`",
  remindSet: (msg: string, time: string) =>
    `⏰ *Reminder set\\!*\n\n📝 ${esc(msg)}\n🕐 ${esc(time)}`,
  remindFired: (msg: string) => `⏰ *Reminder\\!*\n\n${esc(msg)}`,
  remindEmpty: "No upcoming reminders\\. You're living in the moment\\.",
  remindInvalidTime: "That time format didn't work\\. Try: `2024\\-12\\-25 09:00`",

  historyEmpty: "No study sessions recorded yet\\. Start your first one\\!",

  errorNotAdmin: "🔒 This bot is private\\.",
  errorInvalidInput: "Hmm, that didn't look right\\. Try again\\?",
  errorUnknown:
    "Something went sideways\\. Try again — I promise I'm usually more reliable than this\\.",
};
