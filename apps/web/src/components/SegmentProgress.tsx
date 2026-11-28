import React from "react";

/**
 * Cooking top-bar segmented progress indicator (HANDOFF §6.4):
 * 5 bars 14px tall; current 72px wide (berry gradient, or amber on adult steps),
 * done 44px sage, future 44px translucent white.
 */
export function SegmentProgress({
  total,
  currentIndex,
  tone = "berry",
}: {
  total: number;
  currentIndex: number;
  tone?: "berry" | "amber";
}) {
  return (
    <div
      className="segment-progress"
      role="img"
      aria-label={`שלב ${currentIndex + 1} מתוך ${total}`}
    >
      {Array.from({ length: total }).map((_, idx) => {
        const state =
          idx < currentIndex ? "done" : idx === currentIndex ? "current" : "future";
        return (
          <span
            key={idx}
            aria-hidden="true"
            className={`segment-progress__bar segment-progress__bar--${state} ${
              state === "current" && tone === "amber" ? "segment-progress__bar--amber" : ""
            }`}
          />
        );
      })}
    </div>
  );
}
