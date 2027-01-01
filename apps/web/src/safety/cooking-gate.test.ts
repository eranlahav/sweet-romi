import { describe, expect, it, vi } from "vitest";
import { SEED_DONUT_VERSION_V1, SEED_USER_PROFILE } from "@sweet-romi/shared";
import {
  canSendVoiceTurn,
  evaluateCookingGate,
  guardStepTransition,
  sanitizePersistedGateState,
  teardownVoiceForGate,
  verifyParentPinWithServer,
} from "./cooking-gate";

const steps = SEED_DONUT_VERSION_V1.steps;
const safetyConfig = SEED_USER_PROFILE.safetyConfig;
const STEP_5_INDEX = 4; // Deep-fry hazardous step

describe("cooking-gate (HANDOFF §8 non-negotiable safety)", () => {
  it("next() into step 5 without confirmation lands on Adult Gate, not active step 5", () => {
    const result = guardStepTransition({
      currentIndex: 3,
      targetIndex: STEP_5_INDEX,
      steps,
      safetyConfig,
      adultConfirmedAtMs: null,
      parentModeUntilMs: null,
      nowMs: 1_000_000,
      source: "next",
    });

    expect(result.nextStepIndex).toBe(STEP_5_INDEX);
    expect(result.gate.requireAdultGate).toBe(true);
    expect(result.gate.isHazardous).toBe(true);
    expect(result.gate.isVoicePaused).toBe(true);
  });

  it('voice command "הבא" during the gate does nothing; mic track.stop() is called and WS sends nothing', () => {
    const voiceResult = guardStepTransition({
      currentIndex: STEP_5_INDEX,
      targetIndex: STEP_5_INDEX,
      steps,
      safetyConfig,
      adultConfirmedAtMs: null,
      parentModeUntilMs: null,
      nowMs: 1_000_000,
      source: "voice_next",
    });

    expect(voiceResult.blockedByVoiceGate).toBe(true);
    expect(voiceResult.gate.requireAdultGate).toBe(true);
    expect(canSendVoiceTurn(voiceResult.gate)).toBe(false);

    const trackStop = vi.fn();
    const stopTts = vi.fn();
    const closeVoiceWs = vi.fn();

    teardownVoiceForGate({
      micSession: { stop: () => trackStop() },
      stopTts,
      closeVoiceWs,
    });

    expect(trackStop).toHaveBeenCalledTimes(1);
    expect(stopTts).toHaveBeenCalledTimes(1);
    expect(closeVoiceWs).toHaveBeenCalledTimes(1);
  });

  it("reload on the gate stays on the gate (cannot restore past unconfirmed or expired gate)", () => {
    const unconfirmed = sanitizePersistedGateState({
      stepIndex: STEP_5_INDEX,
      adultConfirmedAtMs: null,
      parentModeUntilMs: null,
      steps,
      safetyConfig,
      nowMs: 2_000_000,
    });
    expect(unconfirmed.adultConfirmedAtMs).toBeNull();

    const gateAfterReload = evaluateCookingGate({
      step: steps[unconfirmed.stepIndex]!,
      safetyConfig,
      adultConfirmedAtMs: unconfirmed.adultConfirmedAtMs,
      parentModeUntilMs: unconfirmed.parentModeUntilMs,
      nowMs: 2_000_000,
    });
    expect(gateAfterReload.requireAdultGate).toBe(true);

    const expired = sanitizePersistedGateState({
      stepIndex: STEP_5_INDEX,
      adultConfirmedAtMs: 1_000_000,
      parentModeUntilMs: 1_500_000,
      steps,
      safetyConfig,
      nowMs: 2_000_000,
    });
    expect(expired.adultConfirmedAtMs).toBeNull();
  });

  it("handles wrong PIN, server lock-out, and correct PIN unlock while keeping voice paused", async () => {
    const wrongFetch = vi.fn().mockResolvedValue({
      status: 401,
      json: async () => ({ ok: false, reason: "הקוד לא נכון. נסו שוב." }),
    }) as unknown as typeof fetch;
    const wrong = await verifyParentPinWithServer("0000", wrongFetch);
    expect(wrong.ok).toBe(false);
    expect(wrong.lockedOut).toBe(false);
    expect(wrong.reason).toContain("לא נכון");

    const lockoutFetch = vi.fn().mockResolvedValue({
      status: 429,
      json: async () => ({
        ok: false,
        lockedUntilMs: Date.now() + 900_000,
        reason: "ננעל ל-15 דקות לאחר 5 ניסיונות שגויים.",
      }),
    }) as unknown as typeof fetch;
    const locked = await verifyParentPinWithServer("0000", lockoutFetch);
    expect(locked.ok).toBe(false);
    expect(locked.lockedOut).toBe(true);
    expect(locked.reason).toContain("15 דקות");

    const okFetch = vi.fn().mockResolvedValue({
      status: 200,
      json: async () => ({ ok: true, parentModeUntilMs: 5_000_000 }),
    }) as unknown as typeof fetch;
    const success = await verifyParentPinWithServer("2468", okFetch);
    expect(success.ok).toBe(true);
    expect(success.parentModeUntilMs).toBe(5_000_000);

    // After PIN confirmation: gate opens, BUT voice MUST STAY PAUSED on step 5!
    const unlockedGate = evaluateCookingGate({
      step: steps[STEP_5_INDEX]!,
      safetyConfig,
      adultConfirmedAtMs: 4_000_000,
      parentModeUntilMs: success.parentModeUntilMs!,
      nowMs: 4_100_000,
    });
    expect(unlockedGate.requireAdultGate).toBe(false);
    expect(unlockedGate.isHazardous).toBe(true);
    expect(unlockedGate.isVoicePaused).toBe(true);
    expect(canSendVoiceTurn(unlockedGate)).toBe(false);
  });

  it("leaving step 5 to a non-hazardous step re-enables voice; returning after expiry re-gates", () => {
    const leaving = guardStepTransition({
      currentIndex: STEP_5_INDEX,
      targetIndex: 3,
      steps,
      safetyConfig,
      adultConfirmedAtMs: 4_000_000,
      parentModeUntilMs: 5_000_000,
      nowMs: 4_200_000,
      source: "prev",
    });
    expect(leaving.gate.requireAdultGate).toBe(false);
    expect(leaving.gate.isVoicePaused).toBe(false);
    expect(canSendVoiceTurn(leaving.gate)).toBe(true);

    // Return to step 5 AFTER parentModeUntilMs has expired
    const returningExpired = guardStepTransition({
      currentIndex: 3,
      targetIndex: STEP_5_INDEX,
      steps,
      safetyConfig,
      adultConfirmedAtMs: 4_000_000,
      parentModeUntilMs: 5_000_000,
      nowMs: 5_100_000,
      source: "next",
    });
    expect(returningExpired.clearExpiredConfirmation).toBe(true);
    expect(returningExpired.gate.requireAdultGate).toBe(true);
    expect(returningExpired.gate.isVoicePaused).toBe(true);
  });
});
