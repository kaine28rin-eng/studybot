import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyBot — Your Personal Study Command Center",
  description: "Focus sessions, flashcards, quizzes, planning, and more — all in Telegram.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-surface text-white antialiased">
        {children}
      </body>
    </html>
  );
}
