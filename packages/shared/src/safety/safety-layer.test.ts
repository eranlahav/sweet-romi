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

  it("populates kicker and highlightedAmounts on all 5 donut seed steps (including step 5 temp & time)", () => {
    expect(SEED_DONUT_VERSION_V1.steps).toHaveLength(5);
    for (const step of SEED_DONUT_VERSION_V1.steps) {
      expect(step.kicker).toBeTruthy();
      expect(step.highlightedAmounts?.length).toBeGreaterThan(0);
    }
    const step5 = SEED_DONUT_VERSION_V1.steps[4]!;
    expect(step5.highlightedAmounts).toEqual([
      { ingredientId: "oil-temp", amount: 170, unit: "°C", label: "חום השמן" },
      { ingredientId: "fry-time", amount: 1.5, unit: "דקות", label: "מכל צד" },
    ]);
  });

  it("keeps step highlightedAmounts in sync with scaled ingredients across 4, 6, and 8 units (including non-linear yeast)", () => {
    for (const targetYield of [4, 6, 8]) {
      const scaled = scaleRecipeVersion(SEED_DONUT_VERSION_V1, targetYield);
      const ingredientsById = new Map(scaled.ingredients.map((i) => [i.id, i]));

      // Step 1: flour (linear) + yeast (non-linear)
      const step1 = scaled.steps[0]!;
      const flourHa = step1.highlightedAmounts?.find((h) => h.ingredientId === "i1");
      const yeastHa = step1.highlightedAmounts?.find((h) => h.ingredientId === "i2");
      expect(flourHa?.amount).toBe(ingredientsById.get("i1")?.amount);
      expect(yeastHa?.amount).toBe(ingredientsById.get("i2")?.amount);

      // Step 2: milk + butter
      const step2 = scaled.steps[1]!;
      expect(step2.highlightedAmounts?.find((h) => h.ingredientId === "i4")?.amount).toBe(
        ingredientsById.get("i4")?.amount,
      );
      expect(step2.highlightedAmounts?.find((h) => h.ingredientId === "i6")?.amount).toBe(
        ingredientsById.get("i6")?.amount,
      );

      // Step 4: yield updates to targetYield, proofing time stays fixed
      const step4 = scaled.steps[3]!;
      expect(step4.highlightedAmounts?.find((h) => h.ingredientId === "yield")?.amount).toBe(
        targetYield,
      );
      expect(step4.highlightedAmounts?.find((h) => h.ingredientId === "proof-2")?.amount).toBe(35);

      // Step 5: oil temp & fry time stay fixed regardless of yield
      const step5 = scaled.steps[4]!;
      expect(step5.highlightedAmounts?.find((h) => h.ingredientId === "oil-temp")?.amount).toBe(170);
      expect(step5.highlightedAmounts?.find((h) => h.ingredientId === "fry-time")?.amount).toBe(1.5);
    }

    // Explicitly verify non-linear yeast scaling for 4 & 8 vs linear ratio
    const scaled4 = scaleRecipeVersion(SEED_DONUT_VERSION_V1, 4);
    const scaled8 = scaleRecipeVersion(SEED_DONUT_VERSION_V1, 8);
    expect(scaled4.steps[0]?.highlightedAmounts?.[1]?.amount).toBe(2.8); // 4 * (4/6)^0.85 = 2.83 -> 2.8
    expect(scaled8.steps[0]?.highlightedAmounts?.[1]?.amount).toBe(5.2); // 4 * (8/6)^0.90 = 5.18 -> 5.2
  });
});
