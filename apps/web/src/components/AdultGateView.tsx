import React, { useState } from "react";
import type { RecipeStep, RecipeVersion } from "@sweet-romi/shared";
import { Chip, GlassButton, Num } from "./primitives";
import { Donut } from "./illustrations";
import { MentorDock, type MentorDockProps } from "./MentorDock";
import { SegmentProgress } from "./SegmentProgress";
import { resolveHighlightedTiles } from "../screens/cooking-helpers";
import { useMediaQuery } from "../navigation/useMediaQuery";
import noaPausedCalm from "../assets/mentor/noa-paused-calm.webp";

const KEYPAD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/**
 * שלב הורה — Adult Gate Screen (HANDOFF §7.4, §8, screenshots/03b-adult-gate.png).
 * Shown whenever `evaluateStepSafety` returns `requireAdultGate: true`.
 * Warm world background, amber SegmentProgress, 4–8 digit PIN keypad, and dock forced to `paused`.
 */
export function AdultGateView({
  activeVersion,
  stepIndex,
  currentStep,
  pinInput,
  pinError,
  pinLockedOut,
  pinSubmitting,
  shakeKey,
  onPinDigit,
  onPinBackspace,
  onSubmitPin,
  onPrevStep,
  onExit,
  dockProps,
}: {
  activeVersion: RecipeVersion;
  stepIndex: number;
  currentStep: RecipeStep;
  pinInput: string;
  pinError: string | null;
  pinLockedOut: boolean;
  pinSubmitting: boolean;
  shakeKey: number;
  onPinDigit: (digit: string) => void;
  onPinBackspace: () => void;
  onSubmitPin: () => void;
  onPrevStep: () => void;
  onExit: () => void;
  dockProps: Omit<MentorDockProps, "layout">;
}) {
  const [focusHint] = useState(false);
  const isPhone = useMediaQuery("(max-width: 720px)");
  const totalSteps = activeVersion.steps.length;
  const facts = resolveHighlightedTiles(currentStep);
  const dotCount = Math.max(4, Math.min(8, pinInput.length));

  const hazardSentence =
    currentStep.hazardType === "deep_fry" || currentStep.hazardType === "hot_oil"
      ? "טיגון עמוק בשמן חם."
      : `${currentStep.title}.`;

  return (
    <div className="cooking-screen adult-gate-screen" data-focus-hint={focusHint}>
      {/* Top bar (64px) */}
      <header className="cooking-topbar">
        <GlassButton size="md" className="cooking-exit-btn" onClick={onExit}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
          יציאה
        </GlassButton>

        <div className="cooking-progress-group">
          <span className="cooking-progress-group__label">
            שלב <Num>{stepIndex + 1}</Num> מתוך <Num>{totalSteps}</Num>
          </span>
          <SegmentProgress
            total={totalSteps}
            currentIndex={stepIndex}
            tone="amber"
          />
        </div>

        <span className="glass cooking-yield-chip">
          <Donut flavor="pink" size={40} />
          <span>
            <Num>{activeVersion.yieldCount}</Num> {activeVersion.yieldUnit}
          </span>
        </span>
      </header>

      {/* Main row: Gate Card + PIN Panel */}
      <div className="cooking-body adult-gate-body">
        <section className="adult-gate-card" role="alert">
          <div>
            <Chip
              variant="amber"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              }
            >
              שלב <Num>{stepIndex + 1}</Num> · עם הורה בלבד
            </Chip>
          </div>

          <h1 className="adult-gate-card__title">
            עוצרים רגע. עכשיו תורו של מבוגר.
          </h1>

          <p className="adult-gate-card__desc">
            {hazardSentence} ההדרכה הקולית נעצרה והמיקרופון כבוי עד שההורה מאשר.
          </p>

          {facts.length > 0 && (
            <div className="adult-gate-facts">
              {facts.map((fact, idx) => (
                <div key={fact.key} className="adult-gate-fact">
                  <span className="adult-gate-fact__icon" aria-hidden="true">
                    {idx === 0 ? (
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z" />
                      </svg>
                    ) : (
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                    )}
                  </span>
                  <div className="adult-gate-fact__text">
                    <div className="adult-gate-fact__value-row">
                      <Num>
                        <span className="adult-gate-fact__number">
                          {fact.unit === "°C" ? `${fact.amount}°C` : fact.amount}
                        </span>
                      </Num>
                      {fact.unit && fact.unit !== "°C" && (
                        <span className="adult-gate-fact__unit">{fact.unit}</span>
                      )}
                    </div>
                    <span className="adult-gate-fact__label">
                      {fact.label || (idx === 0 ? "חום השמן" : "מכל צד")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <ol className="adult-gate-steps">
            <li className="adult-gate-steps__item">
              <span className="adult-gate-steps__num" aria-hidden="true">1</span>
              <span>קוראים לאבא או לאמא</span>
            </li>
            <li className="adult-gate-steps__item">
              <span className="adult-gate-steps__num" aria-hidden="true">2</span>
              <span>ההורה מקליד את הקוד</span>
            </li>
            <li className="adult-gate-steps__item">
              <span className="adult-gate-steps__num" aria-hidden="true">3</span>
              <span>מטגנים יחד, ההורה ליד הסיר</span>
            </li>
          </ol>

          <span className="adult-gate-card__bubble" aria-hidden="true">
            אני מחכה כאן איתך
          </span>
          <img
            src={noaPausedCalm}
            alt="שף אמילי מחכה"
            width={200}
            height={230}
            loading="lazy"
            className="adult-gate-card__art"
          />
        </section>

        {/* PIN panel (360px) */}
        <section className="glass adult-pin-panel" aria-label="קוד הורה">
          <h2 className="adult-pin-panel__title">קוד הורה</h2>

          <div
            key={shakeKey}
            dir="ltr"
            className={`adult-pin-dots ${shakeKey > 0 ? "adult-pin-dots--shake" : ""}`}
            aria-label={`הוקלדו ${pinInput.length} ספרות`}
          >
            {Array.from({ length: dotCount }).map((_, idx) => (
              <span
                key={idx}
                className={`adult-pin-dot ${idx < pinInput.length ? "adult-pin-dot--filled" : ""}`}
              />
            ))}
          </div>

          <div dir="ltr" className="adult-pin-keypad">
            {KEYPAD_KEYS.map((digit) => (
              <button
                key={digit}
                type="button"
                className="adult-pin-key"
                aria-label={digit}
                disabled={pinLockedOut || pinSubmitting || pinInput.length >= 8}
                onClick={() => onPinDigit(digit)}
              >
                {digit}
              </button>
            ))}
            <span aria-hidden="true" />
            <button
              type="button"
              className="adult-pin-key"
              aria-label="0"
              disabled={pinLockedOut || pinSubmitting || pinInput.length >= 8}
              onClick={() => onPinDigit("0")}
            >
              0
            </button>
            <button
              type="button"
              className="adult-pin-key"
              aria-label="מחיקה"
              disabled={pinLockedOut || pinSubmitting || pinInput.length === 0}
              onClick={onPinBackspace}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
          </div>

          {pinError && (
            <p className="adult-pin-panel__error" role="alert">
              {pinError}
            </p>
          )}

          <button
            type="button"
            className="adult-pin-submit"
            disabled={pinLockedOut || pinSubmitting || pinInput.length < 4}
            onClick={onSubmitPin}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3B2219" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="5" y="11" width="14" height="9" rx="3" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            {pinLockedOut ? "נעול זמנית" : "אישור הורה"}
          </button>
        </section>
      </div>

      {/* Footer (104px) */}
      <footer className="cooking-footer">
        <GlassButton
          size="xl"
          className="cooking-nav-btn adult-gate-back-btn"
          disabled={stepIndex === 0}
          onClick={onPrevStep}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
          חזרה לשלב <Num>{Math.max(1, stepIndex)}</Num>
        </GlassButton>

        <MentorDock
          {...dockProps}
          state="paused"
          layout={isPhone ? "orb" : "pill"}
          mode="tap"
        />

        <button type="button" disabled className="adult-gate-locked-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="5" y="11" width="14" height="9" rx="3" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          נפתח אחרי אישור
        </button>
      </footer>
    </div>
  );
}
