import type { RecipeVersion } from "@sweet-romi/shared";

export interface TasterScoreMap {
  [tasterName: string]: number;
}

export function computeAverageScore(scores: TasterScoreMap): number | null {
  const vals = Object.values(scores).filter(
    (n) => typeof n === "number" && Number.isFinite(n) && n >= 1 && n <= 10,
  );
  if (vals.length === 0) return null;
  const avg = vals.reduce((sum, n) => sum + n, 0) / vals.length;
  return Math.round(avg * 10) / 10;
}

export function formatAverageScore(avg: number): string {
  return Number.isInteger(avg) ? String(avg) : avg.toFixed(1);
}

/**
 * Creates a new draft RecipeVersion (v2+) without mutating v1,
 * and enforces idempotency so double-tapping never creates duplicates (HANDOFF §8 #6).
 */
export function createNextDraftVersion({
  versions,
  baseVersionId,
  changeSummary,
  idempotencyKey,
  usedKeys,
}: {
  versions: RecipeVersion[];
  baseVersionId: string;
  changeSummary: string;
  idempotencyKey: string;
  usedKeys: Set<string>;
}): { versions: RecipeVersion[]; created: RecipeVersion | null } {
  if (usedKeys.has(idempotencyKey)) {
    return { versions, created: null };
  }

  const base = versions.find((v) => v.id === baseVersionId) ?? versions[0];
  if (!base) return { versions, created: null };

  const maxVersionNum = versions.reduce((m, v) => Math.max(m, v.versionNumber), 0);
  const nextNumber = maxVersionNum + 1;

  // Lock v1 (immutably via new object) and append draft v2 referencing parentVersionId
  const nextVersions = versions.map((v) =>
    v.id === base.id && v.versionNumber === 1
      ? { ...v, status: "locked" as const }
      : v,
  );

  const created: RecipeVersion = {
    ...base,
    id: `${base.recipeId}-v${nextNumber}`,
    versionNumber: nextNumber,
    parentVersionId: base.id,
    status: "draft",
    cookedAt: null,
    changeSummary: changeSummary.trim() || "גרסה משופרת לפי משוב הטועמים",
    ingredients: base.ingredients.map((i) => ({ ...i })),
    steps: base.steps.map((s) => ({ ...s })),
  };

  usedKeys.add(idempotencyKey);
  return { versions: [...nextVersions, created], created };
}
