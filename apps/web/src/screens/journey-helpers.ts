import type { Availability, DailyTask } from "@sweet-romi/shared";

export type DayCardVariant = "done" | "today" | "pending" | "blocked" | "free";

export type DayIllustrationKind =
  | "planning"
  | "bake-v1"
  | "glaze"
  | "bake-v2"
  | "blocked"
  | "free";

export interface JourneyDaySlot {
  isoDate: string;
  dayOfWeek: number;
  dayName: string;
  shortDate: string;
  isToday: boolean;
  variant: DayCardVariant;
  illustration: DayIllustrationKind;
  title: string;
  description: string;
  chipLabel: string;
  chipVariant: "sage" | "amber" | "white";
  task?: DailyTask;
  availability?: Availability;
}

const HEBREW_DAY_NAMES = [
  "ראשון",
  "שני",
  "שלישי",
  "רביעי",
  "חמישי",
  "שישי",
  "שבת",
] as const;

export function formatIsoDateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatShortDayMonth(d: Date): string {
  return `${d.getDate()}.${d.getMonth() + 1}`;
}

export function formatWeekRangeLabel(weekStartIso: string): string {
  const start = new Date(`${weekStartIso}T12:00:00`);
  const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  return `${formatShortDayMonth(start)} – ${formatShortDayMonth(end)}`;
}

function classifyTaskIllustration(task: DailyTask): DayIllustrationKind {
  if (task.title.includes("תכנון")) return "planning";
  if (task.title.includes("v2") || task.title.includes("משופרת")) return "bake-v2";
  if (task.title.includes("ציפוי") || task.title.includes("משוב")) return "glaze";
  return "bake-v1";
}

function shortCardTitle(task: DailyTask): string {
  if (task.title.includes("תכנון")) return "פגישת תכנון";
  if (task.title.includes("v1")) return "בצק, התפחה וטיגון";
  if (task.title.includes("ציפוי")) return "משובים וציפוי ורוד";
  if (task.title.includes("v2")) return "גרסה 2 עם ריבה";
  return task.title;
}

/**
 * Builds the 7-day RTL strip starting from `weekStartIso` (HANDOFF §7.2).
 */
export function buildWeekDaySlots({
  weekStartIso,
  tasks,
  availability,
  today = new Date(),
}: {
  weekStartIso: string;
  tasks: DailyTask[];
  availability: Availability[];
  today?: Date;
}): JourneyDaySlot[] {
  const start = new Date(`${weekStartIso}T12:00:00`);
  const todayIso = formatIsoDateLocal(today);
  const slots: JourneyDaySlot[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    const isoDate = formatIsoDateLocal(date);
    const dayOfWeek = date.getDay();
    const dayName = HEBREW_DAY_NAMES[dayOfWeek]!;
    const shortDate = formatShortDayMonth(date);
    const isToday = isoDate === todayIso;

    const avail = availability.find((a) => a.dayOfWeek === dayOfWeek);
    const task = tasks.find((t) => t.dayOfWeek === dayOfWeek);

    if (avail?.isBlockedByActivity) {
      slots.push({
        isoDate,
        dayOfWeek,
        dayName,
        shortDate,
        isToday,
        variant: "blocked",
        illustration: "blocked",
        title: avail.activityLabel ?? "חוגים",
        description: "יום חסום בגלל חוגים. התכנון השבועי כבר מתחשב בזה.",
        chipLabel: "חסום",
        chipVariant: "white",
        availability: avail,
      });
      continue;
    }

    if (!task) {
      slots.push({
        isoDate,
        dayOfWeek,
        dayName,
        shortDate,
        isToday,
        variant: "free",
        illustration: "free",
        title: "יום פנוי",
        description: "אפשר לנוח, לטעום שוב עם המשפחה או להוסיף סבב יצירתי לפי החשק.",
        chipLabel: "אופציונלי",
        chipVariant: "white",
        availability: avail,
      });
      continue;
    }

    const illustration = classifyTaskIllustration(task);
    const variant: DayCardVariant =
      isToday && task.status !== "done"
        ? "today"
        : task.status === "done"
          ? "done"
          : "pending";

    let chipLabel = task.startTime ?? "מתוכנן";
    let chipVariant: "sage" | "amber" | "white" = "white";
    if (task.status === "done") {
      chipLabel = "הושלם";
      chipVariant = "sage";
    } else if (task.adultRequired) {
      chipLabel = illustration === "bake-v2" ? "v2 · הורה" : "עם הורה";
      chipVariant = "amber";
    }

    slots.push({
      isoDate,
      dayOfWeek,
      dayName,
      shortDate,
      isToday,
      variant,
      illustration,
      title: shortCardTitle(task),
      description: task.description,
      chipLabel,
      chipVariant,
      task,
      availability: avail,
    });
  }

  return slots;
}
