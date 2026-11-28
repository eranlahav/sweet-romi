import type { DailyTask } from "@sweet-romi/shared";
import type { StepDotStatus } from "../components/StepDots";

export function getHebrewGreeting(hour: number, displayName: string): string {
  if (hour >= 5 && hour < 12) return `בוקר טוב, ${displayName}!`;
  if (hour >= 12 && hour < 17) return `צהריים טובים, ${displayName}!`;
  return `ערב טוב, ${displayName}!`;
}

export function formatHebrewLongDate(date: Date): string {
  const weekday = new Intl.DateTimeFormat("he-IL", { weekday: "long" }).format(date);
  const dayMonth = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long" }).format(date);
  return `${weekday} · ${dayMonth}`;
}

export function getWeekDayIndex(weekStartIso: string, today: Date): number {
  const start = new Date(`${weekStartIso}T00:00:00`);
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)) + 1;
  return Math.max(1, Math.min(7, diffDays));
}

export function deriveStepDotStatuses(tasks: DailyTask[], totalDots: number = 6): StepDotStatus[] {
  const statuses: StepDotStatus[] = [];
  let foundCurrent = false;

  for (let i = 0; i < totalDots; i++) {
    const task = tasks[i];
    if (task?.status === "done") {
      statuses.push("done");
    } else if (!foundCurrent) {
      statuses.push("current");
      foundCurrent = true;
    } else {
      statuses.push("future");
    }
  }
  return statuses;
}
