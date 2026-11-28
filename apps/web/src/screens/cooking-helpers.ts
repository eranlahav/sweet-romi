import type { RecipeStep } from "@sweet-romi/shared";

export interface HighlightedTileItem {
  key: string;
  ingredientId?: string;
  amount: string;
  unit: string;
  label: string;
}

export function formatTimerClock(remainingSec: number): string {
  const safe = Math.max(0, Math.floor(remainingSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function computeTimerProgress(remainingSec: number, totalSec: number): number {
  if (totalSec <= 0) return 0;
  return Math.max(0, Math.min(1, remainingSec / totalSec));
}

export function getNextButtonLabel(stepIndex: number, totalSteps: number): string {
  return stepIndex >= totalSteps - 1 ? "סיימנו!" : "הבא";
}

/**
 * Resolves up to 2 quantity tiles for the Cooking Mode main card (HANDOFF §7.3).
 * Prefers structured `step.highlightedAmounts` (scaled by `scaleRecipeVersion`);
 * falls back to splitting legacy `step.highlightedAmount` on "·".
 */
export function resolveHighlightedTiles(step: RecipeStep): HighlightedTileItem[] {
  if (step.highlightedAmounts && step.highlightedAmounts.length > 0) {
    return step.highlightedAmounts.slice(0, 2).map((item) => ({
      key: item.ingredientId,
      ingredientId: item.ingredientId,
      amount: String(item.amount),
      unit: item.unit,
      label: item.label ?? "",
    }));
  }

  if (step.highlightedAmount) {
    return step.highlightedAmount
      .split("·")
      .map((part) => part.trim())
      .filter(Boolean)
      .slice(0, 2)
      .map((part, idx) => {
        const match = part.match(/^([\d.]+)\s*(°C|\S+)\s*(.*)$/);
        if (match) {
          return {
            key: `legacy-${idx}`,
            amount: match[1]!,
            unit: match[2]!,
            label: match[3]!.trim(),
          };
        }
        return {
          key: `legacy-${idx}`,
          amount: part,
          unit: "",
          label: "",
        };
      });
  }

  return [];
}
