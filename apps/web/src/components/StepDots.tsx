import React from "react";

export type StepDotStatus = "done" | "current" | "future";

/**
 * Home hero progress dots (HANDOFF §6.4):
 * 30px circles joined by 18x3px connectors.
 * Done = sage + white check; current = white with 5px berry ring; future = 70% white.
 */
export function StepDots({
  statuses,
  ariaLabel,
}: {
  statuses: StepDotStatus[];
  ariaLabel?: string;
}) {
  return (
    <div
      className="step-dots"
      role="list"
      aria-label={ariaLabel ?? "התקדמות השבוע"}
    >
      {statuses.map((st, idx) => (
        <React.Fragment key={idx}>
          <span
            role="listitem"
            aria-label={
              st === "done"
                ? `שלב ${idx + 1}: הושלם`
                : st === "current"
                  ? `שלב ${idx + 1}: נוכחי`
                  : `שלב ${idx + 1}: בהמשך`
            }
            aria-current={st === "current" ? "step" : undefined}
            className={`step-dots__circle step-dots__circle--${st}`}
          >
            {st === "done" && (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 13l4 4L19 7" />
              </svg>
            )}
          </span>
          {idx < statuses.length - 1 && (
            <span className="step-dots__connector" aria-hidden="true" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
