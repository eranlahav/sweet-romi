import type { Ingredient, RecipeVersion } from "@sweet-romi/shared";

export function computeVersionTimeTotals(version: RecipeVersion): {
  activeMinutes: number;
  passiveMinutes: number;
} {
  return version.steps.reduce(
    (acc, step) => ({
      activeMinutes: acc.activeMinutes + step.activeMinutes,
      passiveMinutes: acc.passiveMinutes + step.passiveMinutes,
    }),
    { activeMinutes: 0, passiveMinutes: 0 },
  );
}

export function hasAdultRequiredStep(version: RecipeVersion): boolean {
  return version.steps.some((step) => step.adultRequired);
}

export function getVersionDisplayStatus(version: RecipeVersion): {
  isLocked: boolean;
  labelHe: string;
} {
  if (version.status === "locked") {
    return { isLocked: true, labelHe: "נעולה" };
  }
  return { isLocked: false, labelHe: "טיוטה" };
}

export function getFlaggedIngredientAllergens(
  ingredient: Ingredient,
  userAllergies: string[],
): string[] {
  if (userAllergies.length === 0 || ingredient.allergens.length === 0) return [];
  const normalized = new Set(userAllergies.map((a) => a.trim().toLowerCase()));
  return ingredient.allergens.filter((a) => normalized.has(a.trim().toLowerCase()));
}
