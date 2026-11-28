import { describe, expect, it } from "vitest";
import {
  SEED_AVAILABILITY,
  SEED_DAILY_TASKS,
  SEED_WEEKLY_PROJECT,
} from "@sweet-romi/shared";
import { buildWeekDaySlots, formatWeekRangeLabel } from "./journey-helpers";

describe("journey-helpers (HANDOFF §7.2)", () => {
  it("builds 7 day slots starting from weekStartIso with blocked Monday/Thursday", () => {
    const slots = buildWeekDaySlots({
      weekStartIso: SEED_WEEKLY_PROJECT.weekStartIso,
      tasks: SEED_DAILY_TASKS,
      availability: SEED_AVAILABILITY,
      today: new Date("2026-11-29T12:00:00"),
    });

    expect(slots).toHaveLength(7);
    expect(slots[0]).toMatchObject({ dayName: "שבת", variant: "done", shortDate: "28.11" });
    expect(slots[1]).toMatchObject({
      dayName: "ראשון",
      variant: "today",
      isToday: true,
      shortDate: "29.11",
    });
    expect(slots[2]).toMatchObject({ dayName: "שני", variant: "blocked", title: "חוגים" });
    expect(slots[3]).toMatchObject({ dayName: "שלישי", variant: "pending" });
    expect(slots[4]).toMatchObject({ dayName: "רביעי", variant: "pending", chipVariant: "amber" });
    expect(slots[5]).toMatchObject({ dayName: "חמישי", variant: "blocked", title: "חוגים" });
    expect(slots[6]).toMatchObject({ dayName: "שישי", variant: "free", title: "יום פנוי" });
  });

  it("formats week range label cleanly", () => {
    expect(formatWeekRangeLabel("2026-11-28")).toBe("28.11 – 4.12");
  });
});
