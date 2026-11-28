import { describe, expect, it } from "vitest";
import { SEED_DONUT_VERSION_V1, scaleRecipeVersion } from "@sweet-romi/shared";
import {
  computeVersionTimeTotals,
  getFlaggedIngredientAllergens,
  getVersionDisplayStatus,
  hasAdultRequiredStep,
} from "./recipe-helpers";

describe("recipe-helpers (HANDOFF §7.5 & §8)", () => {
  it("sums active and passive minutes from steps", () => {
    const totals = computeVersionTimeTotals(SEED_DONUT_VERSION_V1);
    expect(totals.activeMinutes).toBeGreaterThan(0);
    expect(totals.passiveMinutes).toBeGreaterThan(0);
  });

  it("detects adult-required steps and locked vs draft status", () => {
    expect(hasAdultRequiredStep(SEED_DONUT_VERSION_V1)).toBe(true);
    expect(getVersionDisplayStatus({ ...SEED_DONUT_VERSION_V1, status: "locked" })).toEqual({
      isLocked: true,
      labelHe: "נעולה",
    });
    expect(getVersionDisplayStatus({ ...SEED_DONUT_VERSION_V1, status: "draft" })).toEqual({
      isLocked: false,
      labelHe: "טיוטה",
    });
  });

  it("flags matching ingredient allergens and preserves scaling", () => {
    const flour = SEED_DONUT_VERSION_V1.ingredients[0]!;
    expect(getFlaggedIngredientAllergens(flour, ["גלוטן"])).toEqual(["גלוטן"]);
    expect(getFlaggedIngredientAllergens(flour, [])).toEqual([]);

    const scaled4 = scaleRecipeVersion(SEED_DONUT_VERSION_V1, 4);
    expect(scaled4.yieldCount).toBe(4);
    expect(scaled4.ingredients[0]!.amount).toBeLessThan(flour.amount);
  });
});
