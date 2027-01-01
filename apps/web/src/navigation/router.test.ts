import { describe, expect, it } from "vitest";
import { parseScreenFromHash } from "./router";

describe("PWA Hash Router (Task 4)", () => {
  it("parses valid production screen hashes", () => {
    expect(parseScreenFromHash("#today", false)).toBe("today");
    expect(parseScreenFromHash("#journey", false)).toBe("journey");
    expect(parseScreenFromHash("#cooking", false)).toBe("cooking");
    expect(parseScreenFromHash("#recipes", false)).toBe("recipes");
    expect(parseScreenFromHash("#lab", false)).toBe("lab");
  });

  it("hides spike route in production builds and allows it in DEV", () => {
    expect(parseScreenFromHash("#spike", false)).toBe("today");
    expect(parseScreenFromHash("#spike", true)).toBe("spike");
  });

  it("falls back to today on unknown or empty hash", () => {
    expect(parseScreenFromHash("", true)).toBe("today");
    expect(parseScreenFromHash("#unknown", true)).toBe("today");
  });
});
