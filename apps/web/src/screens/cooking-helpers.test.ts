import { describe, expect, it } from "vitest";
import { SEED_DONUT_VERSION_V1, scaleRecipeVersion } from "@sweet-romi/shared";
import {
  computeTimerProgress,
  formatTimerClock,
  getNextButtonLabel,
  resolveHighlightedTiles,
} from "./cooking-helpers";

describe("cooking-helpers", () => {
  it("formats timer seconds as MM:SS and clamps negatives", () => {
    expect(formatTimerClock(252)).toBe("04:12");
    expect(formatTimerClock(60)).toBe("01:00");
    expect(formatTimerClock(0)).toBe("00:00");
    expect(formatTimerClock(-5)).toBe("00:00");
  });

  it("computes clamped timer progress", () => {
    expect(computeTimerProgress(150, 300)).toBe(0.5);
    expect(computeTimerProgress(0, 300)).toBe(0);
    expect(computeTimerProgress(400, 300)).toBe(1);
    expect(computeTimerProgress(60, 0)).toBe(0);
  });

  it("returns סיימנו! on the last step and הבא otherwise", () => {
    expect(getNextButtonLabel(0, 5)).toBe("הבא");
    expect(getNextButtonLabel(3, 5)).toBe("הבא");
    expect(getNextButtonLabel(4, 5)).toBe("סיימנו!");
  });

  it("resolves scaled highlightedAmounts into at most 2 structured tiles", () => {
    const scaled8 = scaleRecipeVersion(SEED_DONUT_VERSION_V1, 8);
    const tiles = resolveHighlightedTiles(scaled8.steps[0]!);
    expect(tiles).toHaveLength(2);
    expect(tiles[0]).toMatchObject({
      ingredientId: "i1",
      amount: "333.3",
      unit: "גרם",
      label: "קמח לבן",
    });
    expect(tiles[1]).toMatchObject({
      ingredientId: "i2",
      unit: "גרם",
      label: "שמרים יבשים",
    });
  });
});
