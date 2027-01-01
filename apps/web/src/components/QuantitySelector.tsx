import React from "react";
import { Num } from "./primitives";

export type QuantityVariant = "circle" | "pill" | "flex";

/**
 * Accessible 4/6/8 QuantitySelector radiogroup (HANDOFF §6.4, §10).
 * Circles 56x56 on Home, pills 72x56 on Recipe Book, flex:1 x 56 on Phone.
 */
export function QuantitySelector({
  value,
  onChange,
  options = [4, 6, 8],
  variant = "circle",
  ariaLabel = "כמות יחידות",
}: {
  value: number;
  onChange: (qty: number) => void;
  options?: number[];
  variant?: QuantityVariant;
  ariaLabel?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`qty-selector qty-selector--${variant}`}
    >
      {options.map((qty) => {
        const selected = value === qty;
        return (
          <button
            key={qty}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`qty-selector__btn qty-selector__btn--${variant} ${selected ? "qty-selector__btn--selected" : ""}`}
            onClick={() => onChange(qty)}
          >
            <Num>{qty}</Num>
          </button>
        );
      })}
    </div>
  );
}
