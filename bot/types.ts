import { Context } from "telegraf";

export interface SessionData {
  // Focus
  focusState?: "idle" | "running";
  focusStart?: number;
  focusDuration?: number;
  focusSessionId?: string;
  pomodoroRound?: number;

  // Flashcard review
  reviewCardIds?: string[];
  reviewIndex?: number;
  reviewShowAnswer?: boolean;

  // Quiz
  quizCardIds?: string[];
  quizIndex?: number;
  quizScore?: number;
  quizResultId?: string;
  quizModule?: string;

  // Music
  playlistIds?: string[];
  currentTrackIndex?: number;
  musicPlaying?: boolean;

  // Multi-step flows
  awaitingInput?: string;
  reminderMessage?: string;
  taskTitle?: string;
  fcQuestion?: string;
  fcModule?: string;
  addFileModule?: string;

  // Pagination
  page?: number;
  pageSection?: string;
}

export interface BotContext extends Context {
  session: SessionData;
}
