import React from "react";
import {
  SEED_DONUT_RECIPE,
  type RecipeStep,
  type RecipeVersion,
  type SafetyDecision,
} from "@sweet-romi/shared";
import { Chip, GlassButton, GlassCard, Num, PillButton } from "../components/primitives";
import { MentorDock, type MentorDockProps } from "../components/MentorDock";

export function CookingScreen({
  activeVersion,
  stepIndex,
  currentStep,
  stepSafety,
  remainingSec,
  timerLabel,
  pinInput,
  pinError,
  onPinInputChange,
  onParentPinUnlock,
  onStartTimer,
  onStopTimer,
  onPrevStep,
  onNextStep,
  onExit,
  dockProps,
}: {
  activeVersion: RecipeVersion;
  stepIndex: number;
  currentStep: RecipeStep;
  stepSafety: SafetyDecision;
  remainingSec: number;
  timerLabel: string;
  pinInput: string;
  pinError: string | null;
  onPinInputChange: (val: string) => void;
  onParentPinUnlock: () => void;
  onStartTimer: (label: string, sec: number) => void;
  onStopTimer: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onExit: () => void;
  dockProps: Omit<MentorDockProps, "layout">;
}) {
  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div style={{ maxWidth: 1120, marginInline: "auto", display: "flex", flexDirection: "column", gap: 18 }}>
      <header className="row" style={{ justifyContent: "space-between" }}>
        <GlassButton size="md" onClick={onExit}>
          → יציאה
        </GlassButton>
        <Chip variant="berry">
          {SEED_DONUT_RECIPE.title} · שלב <Num>{stepIndex + 1}/{activeVersion.steps.length}</Num>
        </Chip>
        <Chip variant="white">
          <Num>{activeVersion.yieldCount}</Num> {activeVersion.yieldUnit}
        </Chip>
      </header>

      <GlassCard>
        <h1 className="kitchen-step-title">{currentStep.title}</h1>
        {currentStep.highlightedAmounts && currentStep.highlightedAmounts.length > 0 ? (
          <div className="kitchen-amount" style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
            {currentStep.highlightedAmounts.map((ha) => (
              <span key={ha.ingredientId}>
                <Num>
                  {ha.amount}
                  {ha.unit === "°C" ? "°C" : ` ${ha.unit}`}
                </Num>
                {ha.label ? ` ${ha.label}` : ""}
              </span>
            ))}
          </div>
        ) : (
          currentStep.highlightedAmount && (
            <div className="kitchen-amount">
              <Num>{currentStep.highlightedAmount}</Num>
            </div>
          )
        )}

        <p className="kitchen-instruction">{currentStep.instruction}</p>

        {currentStep.shortExplanation && (
          <p style={{ color: "var(--color-sage-ink)", fontWeight: 600 }}>
            טיפ קונדיטוריה: {currentStep.shortExplanation}
          </p>
        )}

        {stepSafety.requireAdultGate && (
          <div className="hazard-gate" role="alert">
            <h2 style={{ margin: "0 0 8px", color: "var(--color-amber-ink)" }}>
              עצירה לבטיחות — השלב הזה מחייב הורה!
            </h2>
            <p style={{ margin: "0 0 12px" }}>
              ההדרכה הקולית החופשית נעצרה והושמעה הודעה מאושרת מראש. פעולות כמו טיגון עמוק
              מבוצעות ע&quot;י ההורה או בנוכחותו הצמודה (קוד PIN לבדו אינו מוכיח נוכחות מתמשכת).
            </p>
            <div className="row">
              <input
                type="password"
                inputMode="numeric"
                className="input"
                style={{ maxWidth: 220 }}
                placeholder="קוד הורה"
                aria-label="קוד הורה"
                value={pinInput}
                onChange={(e) => onPinInputChange(e.target.value)}
              />
              <PillButton size="md" tone="amber" onClick={onParentPinUnlock}>
                אישור נוכחות הורה
              </PillButton>
            </div>
            {pinError && <p style={{ color: "var(--color-amber-ink)", fontWeight: 700, marginTop: 8 }}>{pinError}</p>}
          </div>
        )}

        <div className="card" style={{ background: "var(--color-cream)", marginTop: 14 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <strong>טיימר (שורד רענון): </strong>
              <Num>
                <span style={{ fontSize: "1.6rem", fontWeight: 800 }}>
                  {remainingSec > 0 ? formatSec(remainingSec) : "00:00"}
                </span>
              </Num>
              {timerLabel && <span> · {timerLabel}</span>}
            </div>
            <div className="row">
              {currentStep.timerSeconds && (
                <GlassButton
                  size="md"
                  onClick={() => onStartTimer(currentStep.title, currentStep.timerSeconds ?? 60)}
                >
                  הפעל טיימר (<Num>{Math.round(currentStep.timerSeconds / 60)}</Num> דק׳)
                </GlassButton>
              )}
              {remainingSec > 0 && (
                <GlassButton size="md" onClick={onStopTimer}>
                  עצור טיימר
                </GlassButton>
              )}
            </div>
          </div>
        </div>
      </GlassCard>

      <footer className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <GlassButton size="xl" disabled={stepIndex === 0} onClick={onPrevStep}>
          → הקודם
        </GlassButton>
        <MentorDock {...dockProps} layout="pill" mode="tap" />
        <PillButton
          size="xl"
          disabled={stepIndex >= activeVersion.steps.length - 1 || Boolean(stepSafety.requireAdultGate)}
          onClick={onNextStep}
        >
          הבא ←
        </PillButton>
      </footer>
    </div>
  );
}
