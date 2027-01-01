import { describe, expect, it } from "vitest";
import { createParentPinSecret, verifyParentPin } from "./pin-guard.js";
import { checkVoiceUsageLimit } from "../billing/usage-guard.js";

describe("Parent PIN Progressive Lockout", () => {
  it("verifies valid PIN and issues 15-min parentModeUntilMs", () => {
    const secret = createParentPinSecret("2468");
    const now = 1_700_000_000_000;
    const res = verifyParentPin("2468", secret, now);
    expect(res.ok).toBe(true);
    expect(res.parentModeUntilMs).toBe(now + 15 * 60_000);
  });

  it("locks for 15 min after 5 failures and requires Google re-auth after 15", () => {
    let secret = createParentPinSecret("2468");
    let now = 1_700_000_000_000;

    for (let i = 0; i < 5; i++) {
      const r = verifyParentPin("0000", secret, now);
      expect(r.ok).toBe(false);
      secret = r.nextSecret;
    }
    expect(secret.lockedUntilMs).toBe(now + 15 * 60_000);

    // Still locked even with right PIN during lockout
    expect(verifyParentPin("2468", secret, now + 60_000).ok).toBe(false);

    // Advance past lockouts up to 15 failures
    for (let i = 5; i < 15; i++) {
      now += 2 * 60 * 60_000;
      const r = verifyParentPin("0000", secret, now);
      secret = r.nextSecret;
    }
    expect(secret.requiresGoogleReauth).toBe(true);
    expect(verifyParentPin("2468", secret, now + 999_999_999).ok).toBe(false);
  });
});

describe("Real-Time Usage Guard", () => {
  it("hands off gracefully to manual mode when daily or monthly cap is reached", () => {
    const ok = checkVoiceUsageLimit({
      usedMinutesToday: 45,
      usedMinutesThisMonth: 300,
      maxMinutesPerDay: 120,
      maxHoursPerMonth: 25,
      aiVoicePaused: false,
    });
    expect(ok.allowNewSession).toBe(true);

    const capped = checkVoiceUsageLimit({
      usedMinutesToday: 120,
      usedMinutesThisMonth: 300,
      maxMinutesPerDay: 120,
      maxHoursPerMonth: 25,
      aiVoicePaused: false,
    });
    expect(capped.allowNewSession).toBe(false);
    expect(capped.gracefulHandoffMessageHe).toContain("מצב ידני");
  });
});
