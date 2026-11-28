import { describe, expect, it } from "vitest";
import { SEED_DONUT_VERSION_V1 } from "@sweet-romi/shared";
import {
  computeAverageScore,
  createNextDraftVersion,
  formatAverageScore,
} from "./lab-helpers";

describe("lab-helpers (HANDOFF §7.6 & §8 #6)", () => {
  it("computes and formats taster average score cleanly", () => {
    expect(computeAverageScore({})).toBeNull();
    expect(computeAverageScore({ אבא: 8, אמא: 7, סבתא: 9 })).toBe(8);
    expect(formatAverageScore(8)).toBe("8");
    expect(computeAverageScore({ אבא: 8, אמא: 7 })).toBe(7.5);
    expect(formatAverageScore(7.5)).toBe("7.5");
  });

  it("creates v2 draft without mutating v1 and enforces idempotency", () => {
    const usedKeys = new Set<string>();
    const originalV1 = { ...SEED_DONUT_VERSION_V1 };

    const first = createNextDraftVersion({
      versions: [originalV1],
      baseVersionId: originalV1.id,
      changeSummary: "יותר ריבת תותים וציפוי ורוד",
      idempotencyKey: "create-v2-donut-week-1",
      usedKeys,
    });

    expect(first.created).not.toBeNull();
    expect(first.created?.versionNumber).toBe(2);
    expect(first.created?.status).toBe("draft");
    expect(first.created?.parentVersionId).toBe(originalV1.id);
    expect(first.versions).toHaveLength(2);
    expect(first.versions[0]?.status).toBe("locked");
    // Original object reference was not mutated
    expect(originalV1.status).toBe("draft");

    // Second call with same idempotencyKey does NOT create a duplicate
    const second = createNextDraftVersion({
      versions: first.versions,
      baseVersionId: originalV1.id,
      changeSummary: "יותר ריבת תותים וציפוי ורוד",
      idempotencyKey: "create-v2-donut-week-1",
      usedKeys,
    });
    expect(second.created).toBeNull();
    expect(second.versions).toHaveLength(2);
  });
});
