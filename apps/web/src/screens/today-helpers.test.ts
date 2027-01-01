import { describe, expect, it } from "vitest";
import { SEED_DAILY_TASKS } from "@sweet-romi/shared";
import {
  deriveStepDotStatuses,
  getHebrewGreeting,
  getWeekDayIndex,
} from "./today-helpers";

describe("today-helpers", () => {
  it("returns morning, afternoon, and evening Hebrew greetings", () => {
    expect(getHebrewGreeting(8, "רומי")).toBe("בוקר טוב, רומי!");
    expect(getHebrewGreeting(14, "רומי")).toBe("צהריים טובים, רומי!");
    expect(getHebrewGreeting(20, "רומי")).toBe("ערב טוב, רומי!");
    expect(getHebrewGreeting(2, "רומי")).toBe("ערב טוב, רומי!");
  });

  it("clamps week day index between 1 and 7", () => {
    expect(getWeekDayIndex("2026-11-28", new Date("2026-11-27T12:00:00"))).toBe(1);
    expect(getWeekDayIndex("2026-11-28", new Date("2026-11-28T12:00:00"))).toBe(1);
    expect(getWeekDayIndex("2026-11-28", new Date("2026-11-29T12:00:00"))).toBe(2);
    expect(getWeekDayIndex("2026-11-28", new Date("2026-12-10T12:00:00"))).toBe(7);
  });

  it("derives StepDots statuses from daily tasks", () => {
    const statuses = deriveStepDotStatuses(SEED_DAILY_TASKS, 6);
    expect(statuses).toHaveLength(6);
    expect(statuses[0]).toBe("done");
    expect(statuses[1]).toBe("current");
    expect(statuses.slice(2)).toEqual(["future", "future", "future", "future"]);
  });
});
