# 📚 StudyBot — Personal Study Command Center

A full-stack study platform: **Telegram bot** + **Next.js web dashboard** + **PostgreSQL**.

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+
- Docker (for PostgreSQL) — or a running PostgreSQL instance
- A Telegram bot token from [@BotFather](https://t.me/BotFather)
- Your Telegram user ID (get it from [@userinfobot](https://t.me/userinfobot))

---

### 2. Clone & Install

```bash
git clone <your-repo-url> studybot
cd studybot
npm install
```

---

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://studybot:studybot123@localhost:5432/studybot"
BOT_TOKEN="your_telegram_bot_token_here"
ADMIN_TELEGRAM_ID="your_telegram_user_id_here"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

### 4. Start PostgreSQL

```bash
docker-compose up -d
```

Or use an existing PostgreSQL server — just update `DATABASE_URL`.

---

### 5. Set Up the Database

```bash
npm run db:generate   # Generate Prisma client
npm run db:push       # Push schema to database
```

To open the visual database editor:
```bash
npm run db:studio
```

---

### 6. Run the Bot

```bash
npm run bot:dev
```

You'll see:
```
🤖 StudyBot is running in polling mode
👤 Admin ID: 123456789
⏰ Reminder cron started
```

---

### 7. Run the Web App

In a **new terminal**:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🤖 Bot Commands

| Command | Description |
|---------|-------------|
| `/start` | Open main menu |
| `/focus` | Start a study session |
| `/flashcards` | Manage your flashcard deck |
| `/quiz` | Take a quiz from your cards |
| `/plan` | Open task planner |
| `/files` | Browse study files |
| `/music` | Open music player |
| `/stats` | View your stats & profile |
| `/reminders` | Set & view reminders |
| `/history` | Study session history |
| `/menu` | Show main menu again |

---

## 📂 File Upload (Bot)

Send any document to the bot with a caption:
```
module: Linguistics
```
It will be saved under that module and retrievable from the Files menu.

## 🎵 Music Upload (Bot)

Send any audio file with a caption:
```
music: Lo-Fi Chill
```
It will be added to your playlist.

---

## 🌐 Web App Pages

| URL | Description |
|-----|-------------|
| `/` | Landing page |
| `/dashboard` | Stats overview |
| `/study` | Focus timer |
| `/flashcards` | Card manager & review |
| `/planner` | Task manager |
| `/admin` | System info & stats |

---

## 🗂 Project Structure

```
studybot/
├── app/                    # Next.js App Router
│   ├── api/                # REST API routes
│   │   ├── flashcards/
│   │   ├── tasks/
│   │   ├── sessions/
│   │   ├── reminders/
│   │   └── stats/
│   ├── dashboard/          # Dashboard layout + page
│   ├── flashcards/         # Flashcard web UI
│   ├── planner/            # Task planner UI
│   ├── study/              # Focus timer UI
│   ├── admin/              # Admin panel
│   ├── layout.tsx
│   ├── page.tsx            # Landing page
│   └── globals.css
├── bot/                    # Telegram bot (Telegraf)
│   ├── handlers/           # One file per feature
│   │   ├── start.ts
│   │   ├── focus.ts
│   │   ├── flashcards.ts
│   │   ├── quiz.ts
│   │   ├── planner.ts
│   │   ├── files.ts
│   │   ├── music.ts
│   │   ├── stats.ts
│   │   ├── reminders.ts
│   │   ├── history.ts
│   │   └── textInput.ts    # Multi-step text flow router
│   ├── utils/
│   │   ├── adminGuard.ts   # Blocks non-admin + all groups
│   │   ├── keyboards.ts    # All inline keyboards
│   │   ├── messages.ts     # All bot copy
│   │   └── user.ts         # User upsert helper
│   ├── reminderCron.ts     # Cron job for reminders
│   ├── types.ts
│   └── index.ts            # Entry point
├── components/
│   ├── dashboard/
│   │   └── DashboardClient.tsx
│   └── three/
│       └── Globe3D.tsx     # 3D animated globe (React Three Fiber)
├── lib/
│   └── prisma.ts           # Prisma singleton
├── prisma/
│   └── schema.prisma       # All 8 models
├── utils/
│   └── helpers.ts
├── docker-compose.yml
├── tsconfig.json           # Next.js TypeScript config
├── tsconfig.bot.json       # Bot TypeScript config (Node/CommonJS)
├── tailwind.config.ts
└── .env.example
```

---

## 📦 Creating a ZIP

```bash
cd ..
zip -r studybot.zip studybot/ \
  --exclude "studybot/node_modules/*" \
  --exclude "studybot/.next/*" \
  --exclude "studybot/dist-bot/*"
```

---

## 🛠 Production Tips

- Use a **PostgreSQL-backed session store** for the bot (e.g. `@telegraf/session` with a DB adapter) to persist sessions across restarts
- Set up a **webhook** instead of polling for production deployments
- Use **PM2** or **systemd** to keep both processes running
- Add **rate limiting** to API routes for the web app

---

## 🔐 Security Notes

- Bot **ignores ALL group messages** — only responds in private chat
- Only the `ADMIN_TELEGRAM_ID` can interact with the bot
- All data is scoped to that single admin user
# studybot
