import {
  evaluateStepSafety,
  type RecipeStep,
  type SafetyDecision,
  type UserProfile,
} from "@sweet-romi/shared";

export type SafetyConfig = UserProfile["safetyConfig"];

export interface GateEvaluation {
  requireAdultGate: boolean;
  isHazardous: boolean;
  isVoicePaused: boolean;
  decision: SafetyDecision;
}

export function isStepHazardous(step: RecipeStep, safetyConfig: SafetyConfig): boolean {
  return (
    Boolean(step.adultRequired) ||
    (step.hazardType !== "none" &&
      safetyConfig.requireAdultForHazardTypes.includes(step.hazardType))
  );
}

export function isParentConfirmationValid(
  adultConfirmedAtMs: number | null,
  parentModeUntilMs: number | null,
  nowMs: number = Date.now(),
): boolean {
  if (adultConfirmedAtMs === null) return false;
  if (parentModeUntilMs !== null && nowMs >= parentModeUntilMs) return false;
  return true;
}

/**
 * Single source of truth for hazardous-step gating and voice pause (HANDOFF §8).
 * Voice stays paused for the ENTIRE hazardous step even after PIN confirmation.
 */
export function evaluateCookingGate({
  step,
  safetyConfig,
  adultConfirmedAtMs,
  parentModeUntilMs,
  nowMs = Date.now(),
}: {
  step: RecipeStep;
  safetyConfig: SafetyConfig;
  adultConfirmedAtMs: number | null;
  parentModeUntilMs: number | null;
  nowMs?: number;
}): GateEvaluation {
  const isHazardous = isStepHazardous(step, safetyConfig);
  const confirmed = isParentConfirmationValid(adultConfirmedAtMs, parentModeUntilMs, nowMs);
  const decision = evaluateStepSafety({
    step,
    safetyConfig,
    adultConfirmedByParent: confirmed,
  });

  const requireAdultGate = Boolean(decision.requireAdultGate);
  // Non-negotiable: voice is paused for the entire hazardous step, even after PIN unlock
  const isVoicePaused = isHazardous || requireAdultGate;

  return {
    requireAdultGate,
    isHazardous,
    isVoicePaused,
    decision,
  };
}

export type StepTransitionSource = "next" | "prev" | "voice_next" | "deep_link";

/**
 * Guards every path into a step: manual next/prev, voice commands, and deep links.
 * Voice command "הבא" during a gate does nothing.
 */
export function guardStepTransition({
  currentIndex,
  targetIndex,
  steps,
  safetyConfig,
  adultConfirmedAtMs,
  parentModeUntilMs,
  nowMs = Date.now(),
  source,
}: {
  currentIndex: number;
  targetIndex: number;
  steps: RecipeStep[];
  safetyConfig: SafetyConfig;
  adultConfirmedAtMs: number | null;
  parentModeUntilMs: number | null;
  nowMs?: number;
  source: StepTransitionSource;
}): {
  nextStepIndex: number;
  gate: GateEvaluation;
  blockedByVoiceGate: boolean;
  clearExpiredConfirmation: boolean;
} {
  const clampedCurrent = Math.max(0, Math.min(steps.length - 1, currentIndex));
  const currentStep = steps[clampedCurrent]!;
  const currentGate = evaluateCookingGate({
    step: currentStep,
    safetyConfig,
    adultConfirmedAtMs,
    parentModeUntilMs,
    nowMs,
  });

  // Voice commands are completely ignored while on an unconfirmed gate
  if (source === "voice_next" && currentGate.requireAdultGate) {
    return {
      nextStepIndex: clampedCurrent,
      gate: currentGate,
      blockedByVoiceGate: true,
      clearExpiredConfirmation: false,
    };
  }

  const clampedTarget = Math.max(0, Math.min(steps.length - 1, targetIndex));
  const targetStep = steps[clampedTarget]!;
  const confirmationExpired =
    adultConfirmedAtMs !== null &&
    parentModeUntilMs !== null &&
    nowMs >= parentModeUntilMs;

  const targetGate = evaluateCookingGate({
    step: targetStep,
    safetyConfig,
    adultConfirmedAtMs: confirmationExpired ? null : adultConfirmedAtMs,
    parentModeUntilMs: confirmationExpired ? null : parentModeUntilMs,
    nowMs,
  });

  return {
    nextStepIndex: clampedTarget,
    gate: targetGate,
    blockedByVoiceGate: false,
    clearExpiredConfirmation: confirmationExpired,
  };
}

/**
 * Ensures reload/persisted state cannot bypass an unconfirmed or expired Adult Gate.
 */
export function sanitizePersistedGateState({
  stepIndex,
  adultConfirmedAtMs,
  parentModeUntilMs,
  steps,
  safetyConfig,
  nowMs = Date.now(),
}: {
  stepIndex: number;
  adultConfirmedAtMs: number | null;
  parentModeUntilMs: number | null;
  steps: RecipeStep[];
  safetyConfig: SafetyConfig;
  nowMs?: number;
}): {
  stepIndex: number;
  adultConfirmedAtMs: number | null;
  parentModeUntilMs: number | null;
} {
  const clamped = Math.max(0, Math.min(steps.length - 1, stepIndex));
  const step = steps[clamped]!;
  if (!isStepHazardous(step, safetyConfig)) {
    return { stepIndex: clamped, adultConfirmedAtMs, parentModeUntilMs };
  }
  const valid = isParentConfirmationValid(adultConfirmedAtMs, parentModeUntilMs, nowMs);
  if (!valid) {
    return { stepIndex: clamped, adultConfirmedAtMs: null, parentModeUntilMs: null };
  }
  return { stepIndex: clamped, adultConfirmedAtMs, parentModeUntilMs };
}

export interface VoiceTeardownTargets {
  micSession: { stop: () => void } | null;
  stopTts?: () => void;
  closeVoiceWs?: () => void;
}

/**
 * Tears down all active voice I/O immediately upon entering a hazardous step / gate.
 */
export function teardownVoiceForGate(targets: VoiceTeardownTargets): void {
  if (targets.micSession) {
    targets.micSession.stop();
  }
  targets.stopTts?.();
  targets.closeVoiceWs?.();
}

export function canSendVoiceTurn(gate: Pick<GateEvaluation, "isVoicePaused" | "requireAdultGate">): boolean {
  return !gate.isVoicePaused && !gate.requireAdultGate;
}

export interface PinVerificationResult {
  ok: boolean;
  lockedOut: boolean;
  reason?: string;
  parentModeUntilMs?: number;
}

/**
 * Verifies a 4–8 digit parent PIN against the server (/api/parent/verify-pin).
 * Never hard-codes or stores the PIN on the client.
 */
export async function verifyParentPinWithServer(
  pin: string,
  fetchFn: typeof fetch = fetch,
): Promise<PinVerificationResult> {
  try {
    const res = await fetchFn("/api/parent/verify-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      reason?: string;
      lockedUntilMs?: number;
      parentModeUntilMs?: number;
    };

    if (res.status === 429 || Boolean(data.lockedUntilMs)) {
      return {
        ok: false,
        lockedOut: true,
        reason: data.reason ?? "יותר מדי ניסיונות שגויים. הקוד ננעל זמנית.",
      };
    }

    if (!data.ok) {
      return {
        ok: false,
        lockedOut: false,
        reason: data.reason ?? "הקוד לא נכון. נסו שוב.",
      };
    }

    return {
      ok: true,
      lockedOut: false,
      parentModeUntilMs: data.parentModeUntilMs ?? Date.now() + 15 * 60_000,
    };
  } catch {
    return {
      ok: false,
      lockedOut: false,
      reason: "לא ניתן להתחבר לשרת לאימות הקוד כרגע.",
    };
  }
}

export function formatConfirmedTime(timestampMs: number): string {
  return new Intl.DateTimeFormat("he-IL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(timestampMs));
}
