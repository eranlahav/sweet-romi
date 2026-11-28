import { describe, expect, it } from "vitest";
import {
  evaluateStepSafety,
  parseMultiTasterHebrewFeedback,
  scaleRecipeVersion,
  SEED_AVAILABILITY,
  SEED_DONUT_VERSION_V1,
  SEED_USER_PROFILE,
  validateAllergens,
  validateScheduleSlot,
} from "../index.js";

describe("Deterministic Safety Layer", () => {
  it("blocks scheduling on extracurricular days (Monday/Thursday)", () => {
    const res = validateScheduleSlot({
      dayOfWeek: 1,
      startTime: "16:00",
      activeMinutes: 30,
      availability: SEED_AVAILABILITY,
      safetyConfig: SEED_USER_PROFILE.safetyConfig,
    });
    expect(res.allowed).toBe(false);
    expect(res.reason).toContain("חוגים");
  });

  it("blocks scheduling outside parent allowed hours", () => {
    const res = validateScheduleSlot({
      dayOfWeek: 0,
      startTime: "20:15",
      activeMinutes: 30,
      availability: SEED_AVAILABILITY,
      safetyConfig: SEED_USER_PROFILE.safetyConfig,
    });
    expect(res.allowed).toBe(false);
  });

  it("allows scheduling within valid Sunday window", () => {
    const res = validateScheduleSlot({
      dayOfWeek: 0,
      startTime: "16:00",
      activeMinutes: 45,
      availability: SEED_AVAILABILITY,
      safetyConfig: SEED_USER_PROFILE.safetyConfig,
    });
    expect(res.allowed).toBe(true);
  });

  it("blocks allergens deterministically", () => {
    const res = validateAllergens(SEED_DONUT_VERSION_V1.ingredients, {
      ...SEED_USER_PROFILE.safetyConfig,
      allergies: ["חלב"],
    });
    expect(res.allowed).toBe(false);
    expect(res.reason).toContain("חלב");
  });

  it("triggers hard adult gate + pre-approved audio alert on deep_fry step", () => {
    const fryStep = SEED_DONUT_VERSION_V1.steps.find((s) => s.hazardType === "deep_fry")!;
    const blocked = evaluateStepSafety({
      step: fryStep,
      safetyConfig: SEED_USER_PROFILE.safetyConfig,
      adultConfirmedByParent: false,
    });
    expect(blocked.allowed).toBe(false);
    expect(blocked.requireAdultGate).toBe(true);
    expect(blocked.preApprovedAlertKey).toBe("adult_required_deep_fry");

    const allowed = evaluateStepSafety({
      step: fryStep,
      safetyConfig: SEED_USER_PROFILE.safetyConfig,
      adultConfirmedByParent: true,
    });
    expect(allowed.allowed).toBe(true);
  });

  it("scales recipe non-linearly for eggs and yeast without mutating v1", () => {
    const scaled = scaleRecipeVersion(SEED_DONUT_VERSION_V1, 4);
    expect(scaled.yieldCount).toBe(4);
    expect(scaled.parentVersionId).toBe(SEED_DONUT_VERSION_V1.id);
    expect(SEED_DONUT_VERSION_V1.yieldCount).toBe(6);
    const flour = scaled.ingredients.find((i) => i.name === "קמח לבן")!;
    expect(flour.amount).toBeCloseTo(166.7, 1);
    const egg = scaled.ingredients.find((i) => i.name === "ביצה L")!;
    expect(egg.amount).toBe(0.5);
  });

  it("parses multi-taster Hebrew feedback from one sentence", () => {
    const parsed = parseMultiTasterHebrewFeedback("אבא נתן 8, אמא 7 וסבתא 9");
    expect(parsed).toEqual([
      { tasterName: "אבא", overallScore: 8 },
      { tasterName: "אמא", overallScore: 7 },
      { tasterName: "סבתא", overallScore: 9 },
    ]);
  });
});
