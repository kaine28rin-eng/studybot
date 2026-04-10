"use client";

import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen overflow-auto relative">
        {/* Ambient bg */}
        <div className="fixed inset-0 ml-64 bg-hero-mesh pointer-events-none opacity-40" />
        <div className="relative z-10">{children}</div>
      </main>
    </div>
  );
}
