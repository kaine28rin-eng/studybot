import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSeconds(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export function formatStudyTime(s: number): string {
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.round(s / 60)}min`;
  return `${(s / 3600).toFixed(1)}h`;
}

export function formatDate(d: Date | string) {
  return format(new Date(d), "MMM d, yyyy");
}

export function formatDateTime(d: Date | string) {
  return format(new Date(d), "MMM d, yyyy HH:mm");
}

export function paginate<T>(items: T[], page: number, perPage = 10) {
  const total = items.length;
  const totalPages = Math.ceil(total / perPage);
  const data = items.slice((page - 1) * perPage, page * perPage);
  return { data, total, totalPages, page, perPage };
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
