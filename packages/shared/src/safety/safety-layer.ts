import type {
  Availability,
  Ingredient,
  ParentalSafetyConfig,
  RecipeStep,
  RecipeVersion,
} from "../schema/entities.js";

export interface SafetyDecision {
  allowed: boolean;
  reason?: string;
  /** When true, UI MUST lock progression AND Voice Relay MUST pause free-form AI audio and play pre-approved parent alert. */
  requireAdultGate?: boolean;
  preApprovedAlertKey?: "adult_required_deep_fry" | "adult_required_heat" | "adult_required_generic";
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/**
 * Deterministic check: Is a planned task allowed on `dayOfWeek` at `startTime` for `activeMinutes`?
 * Never uses hardcoded hours — reads strictly from ParentalSafetyConfig + Availability.
 */
export function validateScheduleSlot(params: {
  dayOfWeek: number;
  startTime: string;
  activeMinutes: number;
  availability: Availability[];
  safetyConfig: ParentalSafetyConfig;
}): SafetyDecision {
  const dayAvail = params.availability.find((a) => a.dayOfWeek === params.dayOfWeek);
  if (dayAvail?.isBlockedByActivity) {
    return {
      allowed: false,
      reason: `יום זה חסום בשל ${dayAvail.activityLabel ?? "פעילות קבועה"} ולא ניתן לשבץ בו משימה.`,
    };
  }

  const allowedWindow = params.safetyConfig.allowedHoursByDay[String(params.dayOfWeek)];
  if (!allowedWindow) {
    return {
      allowed: false,
      reason: "אין חלון שעות מותר מוגדר ליום זה בהגדרות ההורים.",
    };
  }

  const startMin = toMinutes(params.startTime);
  const endMin = startMin + params.activeMinutes;
  const minAllowed = toMinutes(allowedWindow.start);
  const maxAllowed = toMinutes(allowedWindow.end);

  if (startMin < minAllowed || endMin > maxAllowed) {
    return {
      allowed: false,
      reason: `השעה חורגת מהשעות המותרות ליום זה (${allowedWindow.start}–${allowedWindow.end}).`,
    };
  }

  return { allowed: true };
}

/**
 * Deterministic check: Does a recipe contain any family allergen?
 */
export function validateAllergens(
  ingredients: Ingredient[],
  safetyConfig: ParentalSafetyConfig,
): SafetyDecision {
  if (safetyConfig.allergies.length === 0) return { allowed: true };
  const blocked = new Set(safetyConfig.allergies.map((a) => a.trim().toLowerCase()));

  for (const ing of ingredients) {
    const ingName = ing.name.toLowerCase();
    for (const allergen of blocked) {
      if (
        ingName.includes(allergen) ||
        ing.allergens.some((tag) => tag.toLowerCase().includes(allergen))
      ) {
        return {
          allowed: false,
          reason: `נמצא אלרגן חסום (${allergen}) במצרך "${ing.name}".`,
        };
      }
    }
  }
  return { allowed: true };
}

/**
 * Deterministic check (v4.0 P0 fix): Entering or completing a hazardous step.
 * When `adultRequired` or hazard is in ParentalSafetyConfig and parent has NOT confirmed:
 * blocks BOTH step completion AND free-form AI voice guidance.
 */
export function evaluateStepSafety(params: {
  step: RecipeStep;
  safetyConfig: ParentalSafetyConfig;
  adultConfirmedByParent: boolean;
}): SafetyDecision {
  const isHazardous =
    params.step.adultRequired ||
    (params.step.hazardType !== "none" &&
      params.safetyConfig.requireAdultForHazardTypes.includes(params.step.hazardType));

  if (!isHazardous) {
    return { allowed: true, requireAdultGate: false };
  }

  const alertKey =
    params.step.hazardType === "deep_fry" || params.step.hazardType === "hot_oil"
      ? "adult_required_deep_fry"
      : params.step.hazardType === "hot_oven" || params.step.hazardType === "hot_sugar"
        ? "adult_required_heat"
        : "adult_required_generic";

  if (!params.adultConfirmedByParent) {
    return {
      allowed: false,
      requireAdultGate: true,
      preApprovedAlertKey: alertKey,
      reason:
        "השלב הזה דורש הורה — ההדרכה הקולית החופשית נעצרה. קוראים לאמא או לאבא לפני שמתחילים.",
    };
  }

  return {
    allowed: true,
    requireAdultGate: false,
    preApprovedAlertKey: alertKey,
  };
}

/**
 * Non-linear pastry scaling (defaults to 4–8 units per PRD §12).
 * Yeast, eggs, and baking powder scale conservatively rather than strictly linearly.
 */
export function scaleRecipeVersion(
  version: RecipeVersion,
  targetYield: number,
): RecipeVersion {
  if (targetYield < 1 || targetYield > 24) {
    throw new Error("כמות מנות מחוץ לטווח המותר (1–24).");
  }
  const factor = targetYield / version.yieldCount;

  const scaledIngredients: Ingredient[] = version.ingredients.map((ing) => {
    let nextAmount = ing.amount * factor;
    if (ing.scalingBehavior === "egg") {
      // Round eggs to nearest half-egg (minimum 0.5)
      nextAmount = Math.max(0.5, Math.round(nextAmount * 2) / 2);
    } else if (ing.scalingBehavior === "yeast" || ing.scalingBehavior === "baking_powder") {
      // Slightly gentler scaling for leaveners when scaling down/up
      const gentleFactor = factor < 1 ? Math.pow(factor, 0.85) : Math.pow(factor, 0.9);
      nextAmount = Math.max(1, Math.round(ing.amount * gentleFactor * 10) / 10);
    } else if (ing.scalingBehavior === "fixed") {
      nextAmount = ing.amount;
    } else {
      nextAmount = Math.round(nextAmount * 10) / 10;
    }
    return { ...ing, amount: nextAmount };
  });

  const scaledIngredientsById = new Map(scaledIngredients.map((ing) => [ing.id, ing]));

  const scaledSteps: RecipeStep[] = version.steps.map((step) => {
    if (!step.highlightedAmounts) return step;
    const nextHighlighted = step.highlightedAmounts.map((ha) => {
      if (ha.ingredientId === "yield") {
        return { ...ha, amount: targetYield };
      }
      const matchedIngredient = scaledIngredientsById.get(ha.ingredientId);
      if (matchedIngredient) {
        return { ...ha, amount: matchedIngredient.amount, unit: matchedIngredient.unit };
      }
      // Fixed non-ingredient parameters (oil temp 170°C, fry time 1.5 min, proof time) stay unchanged
      return ha;
    });
    return { ...step, highlightedAmounts: nextHighlighted };
  });

  return {
    ...version,
    id: `${version.id}-y${targetYield}`,
    yieldCount: targetYield,
    status: "draft",
    cookedAt: null,
    parentVersionId: version.id,
    ingredients: scaledIngredients,
    steps: scaledSteps,
  };
}

/**
 * Deterministic helper to parse multi-taster Hebrew utterances like:
 * "אבא נתן 8, אמא 7 וסבתא 9" -> 3 structured Feedback entries.
 */
export function parseMultiTasterHebrewFeedback(
  utterance: string,
): Array<{ tasterName: string; overallScore: number }> {
  const results: Array<{ tasterName: string; overallScore: number }> = [];
  const pattern = /(?:^|[,\s]+)ו?([א-ת]{2,15})\s+(?:נתן|נתנה|דירג|דירגה|אמר|אמרה)?\s*(10|[1-9])(?=\s|$|,|\.)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(utterance)) !== null) {
    const name = match[1]?.trim();
    const score = Number(match[2]);
    if (name && score >= 1 && score <= 10) {
      results.push({ tasterName: name, overallScore: score });
    }
  }
  return results;
}
