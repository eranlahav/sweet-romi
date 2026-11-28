import { describe, expect, it } from "vitest";
import { generateSprinkles } from "./Sprinkles";

describe("Design v2 Foundations", () => {
  it("generateSprinkles is deterministic for a given seed and count", () => {
    const a = generateSprinkles(42, 12);
    const b = generateSprinkles(42, 12);
    expect(a).toHaveLength(12);
    expect(a).toEqual(b);
    for (const dot of a) {
      expect(dot.xPct).toBeGreaterThanOrEqual(8);
      expect(dot.xPct).toBeLessThanOrEqual(92);
      expect(dot.yPct).toBeGreaterThanOrEqual(8);
      expect(dot.yPct).toBeLessThanOrEqual(92);
    }
  });
});
