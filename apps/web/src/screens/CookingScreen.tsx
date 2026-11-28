import React, { useEffect } from "react";
import type { RecipeStep, RecipeVersion, SafetyDecision } from "@sweet-romi/shared";
import {
  Chip,
  GlassButton,
  Num,
  PillButton,
  Sprinkles,
} from "../components/primitives";
import {
  Donut,
  FlourBag,
  JamJar,
  Strawberry,
  SugarBag,
  YeastPacket,
} from "../components/illustrations";
import { MentorDock, type MentorDockProps } from "../components/MentorDock";
import { SegmentProgress } from "../components/SegmentProgress";
import { TimerRing } from "../components/TimerRing";
import { AdultGateView } from "../components/AdultGateView";
import { formatConfirmedTime } from "../safety/cooking-gate";
import { useMediaQuery } from "../navigation/useMediaQuery";
import {
  getNextButtonLabel,
  resolveHighlightedTiles,
  type HighlightedTileItem,
} from "./cooking-helpers";
import noaWhisk from "../assets/mentor/noa-whisk.webp";

function TileIllustration({ tile }: { tile: HighlightedTileItem }) {
  const id = tile.ingredientId ?? "";
  const label = tile.label;
  if (id.includes("flour") || label.includes("קמח")) return <FlourBag size={104} />;
  if (id.includes("yeast") || label.includes("שמרים")) return <YeastPacket size={104} />;
  if (id.includes("sugar") || label.includes("סוכר")) return <SugarBag size={104} />;
  if (id.includes("jam") || label.includes("ריב")) return <JamJar size={104} />;
  if (id.includes("straw") || label.includes("תות")) return <Strawberry size={92} />;
  return <Donut flavor="pink" size={96} />;
}

/**
 * מצב הכנה — Cooking Mode (HANDOFF §7.3, screenshots/03a-cooking-mode.png).
 * Full-screen layout with top bar, main step card + quantity tiles,
 * drift-free timer ring + Chef Noa tip card, and footer with MentorDock pill.
 */
export function CookingScreen({
  activeVersion,
  stepIndex,
  currentStep,
  stepSafety,
  adultConfirmedAtMs,
  remainingSec,
  timerTotalSec,
  timerRunning,
  timerLabel,
  pinInput,
  pinError,
  pinLockedOut,
  pinSubmitting,
  pinShakeKey,
  onPinDigit,
  onPinBackspace,
  onParentPinUnlock,
  onToggleTimerPlayPause,
  onAddTimerMinute,
  onPrevStep,
  onNextStep,
  onFinishCooking,
  onExit,
  dockProps,
}: {
  activeVersion: RecipeVersion;
  stepIndex: number;
  currentStep: RecipeStep;
  stepSafety: SafetyDecision;
  adultConfirmedAtMs: number | null;
  remainingSec: number;
  timerTotalSec: number;
  timerRunning: boolean;
  timerLabel: string;
  pinInput: string;
  pinError: string | null;
  pinLockedOut: boolean;
  pinSubmitting: boolean;
  pinShakeKey: number;
  onPinDigit: (digit: string) => void;
  onPinBackspace: () => void;
  onParentPinUnlock: () => void;
  onToggleTimerPlayPause: () => void;
  onAddTimerMinute: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onFinishCooking: () => void;
  onExit: () => void;
  dockProps: Omit<MentorDockProps, "layout">;
}) {
  // Keep screen awake while in Cooking Mode (HANDOFF §7.3)
  useEffect(() => {
    let sentinel: { release?: () => Promise<void> } | null = null;
    let cancelled = false;

    const acquire = async () => {
      if (cancelled || !("wakeLock" in navigator)) return;
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: "screen") => Promise<{ release?: () => Promise<void> }> };
        };
        sentinel = (await nav.wakeLock?.request("screen")) ?? null;
      } catch {
        // Wake Lock may be unavailable or rejected by battery saver
      }
    };

    void acquire();
    const onVisChange = () => {
      if (document.visibilityState === "visible") {
        void acquire();
      }
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisChange);
      void sentinel?.release?.();
    };
  }, []);

  const isPhone = useMediaQuery("(max-width: 720px)");
  const totalSteps = activeVersion.steps.length;
  const isLastStep = stepIndex >= totalSteps - 1;
  const nextLabel = getNextButtonLabel(stepIndex, totalSteps);
  const tiles = resolveHighlightedTiles(currentStep);
  const isHazardous =
    Boolean(stepSafety.requireAdultGate) ||
    currentStep.adultRequired ||
    currentStep.hazardType === "deep_fry" ||
    currentStep.hazardType === "hot_oil";

  const displayRemainingSec =
    remainingSec > 0 || timerRunning
      ? remainingSec
      : currentStep.timerSeconds ?? 0;
  const displayTotalSec =
    timerTotalSec > 0 ? timerTotalSec : currentStep.timerSeconds ?? 0;

  if (stepSafety.requireAdultGate) {
    return (
      <AdultGateView
        activeVersion={activeVersion}
        stepIndex={stepIndex}
        currentStep={currentStep}
        pinInput={pinInput}
        pinError={pinError}
        pinLockedOut={pinLockedOut}
        pinSubmitting={pinSubmitting}
        shakeKey={pinShakeKey}
        onPinDigit={onPinDigit}
        onPinBackspace={onPinBackspace}
        onSubmitPin={onParentPinUnlock}
        onPrevStep={onPrevStep}
        onExit={onExit}
        dockProps={dockProps}
      />
    );
  }

  return (
    <div className="cooking-screen">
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
            tone={isHazardous ? "amber" : "berry"}
          />
        </div>

        <span className="glass cooking-yield-chip">
          <Donut flavor="pink" size={40} />
          <span>
            <Num>{activeVersion.yieldCount}</Num> {activeVersion.yieldUnit}
          </span>
        </span>
      </header>

      {/* Main content row */}
      <div className="cooking-body">
        <section className="glass cooking-main-card">
          <Sprinkles seed={42} count={6} />

          <div className="cooking-main-card__header">
            <Chip
              variant={isHazardous ? "amber" : "berry"}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
                </svg>
              }
            >
              שלב <Num>{stepIndex + 1}</Num>
              {currentStep.kicker ? ` · ${currentStep.kicker}` : ""}
            </Chip>

            {isHazardous && adultConfirmedAtMs !== null && (
              <Chip
                variant="amber"
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                }
              >
                הורה אישר · <Num>{formatConfirmedTime(adultConfirmedAtMs)}</Num>
              </Chip>
            )}
          </div>

          <h1 className="cooking-main-card__title">{currentStep.title}</h1>
          <p className="cooking-main-card__instruction">{currentStep.instruction}</p>

          {tiles.length > 0 && (
            <div className="cooking-tiles">
              {tiles.map((tile) => (
                <div key={tile.key} className="cooking-tile">
                  <div className="cooking-tile__art">
                    <TileIllustration tile={tile} />
                  </div>
                  <div className="cooking-tile__text">
                    <div className="cooking-tile__amount-row">
                      <Num>
                        <span className="cooking-tile__number">{tile.amount}</span>
                      </Num>
                      {tile.unit && <span className="cooking-tile__unit">{tile.unit}</span>}
                    </div>
                    {tile.label && <span className="cooking-tile__label">{tile.label}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Aside (300px): Timer + Chef Noa Tip */}
        <aside className="cooking-aside">
          <TimerRing
            label={timerLabel || "זמן עבודה"}
            remainingSec={displayRemainingSec}
            totalSec={displayTotalSec}
            isRunning={timerRunning}
            onTogglePlayPause={onToggleTimerPlayPause}
            onAddMinute={onAddTimerMinute}
          />

          <section className="cooking-tip-card">
            <span className="cooking-tip-card__title">הטיפ של אמילי</span>
            <p className="cooking-tip-card__text">
              {currentStep.shortExplanation ||
                "לוקחים נשימה, עובדים בנחת ונהנים מהריח במטבח."}
            </p>
            <img
              src={noaWhisk}
              alt=""
              aria-hidden="true"
              width={160}
              height={190}
              loading="lazy"
              className="cooking-tip-card__art"
            />
          </section>
        </aside>
      </div>

      {/* Footer (104px) */}
      <footer className="cooking-footer">
        <GlassButton
          size="xl"
          className="cooking-nav-btn"
          disabled={stepIndex === 0}
          onClick={onPrevStep}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
          הקודם
        </GlassButton>

        <MentorDock {...dockProps} layout={isPhone ? "orb" : "pill"} mode="tap" />

        <PillButton
          size="xl"
          className="cooking-nav-btn"
          disabled={Boolean(stepSafety.requireAdultGate)}
          onClick={isLastStep ? onFinishCooking : onNextStep}
        >
          {nextLabel}
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </PillButton>
      </footer>
    </div>
  );
}
