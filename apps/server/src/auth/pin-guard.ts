import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export interface ParentAuthSecret {
  pinHash: string;
  pinSalt: string;
  failedAttempts: number;
  lockedUntilMs: number | null;
  requiresGoogleReauth: boolean;
}

export function createParentPinSecret(pin: string): ParentAuthSecret {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, salt, 32).toString("hex");
  return {
    pinHash: hash,
    pinSalt: salt,
    failedAttempts: 0,
    lockedUntilMs: null,
    requiresGoogleReauth: false,
  };
}

export interface PinVerifyResult {
  ok: boolean;
  parentModeUntilMs?: number;
  reason?: string;
  nextSecret: ParentAuthSecret;
}

/**
 * Progressive PIN lockout (v4.0 plan §4):
 * - 5 failed attempts  -> 15 min lockout
 * - 10 failed attempts -> 60 min lockout
 * - 15 failed attempts -> hard lock until parent resets via Google Sign-In re-auth
 */
export function verifyParentPin(
  pin: string,
  secret: ParentAuthSecret,
  nowMs: number = Date.now(),
): PinVerifyResult {
  if (secret.requiresGoogleReauth) {
    return {
      ok: false,
      reason: "קוד ההורה ננעל לאחר ניסיונות שגויים רבים. יש לאפס דרך כניסת Google של ההורה.",
      nextSecret: secret,
    };
  }

  if (secret.lockedUntilMs !== null && nowMs < secret.lockedUntilMs) {
    const remainingMin = Math.ceil((secret.lockedUntilMs - nowMs) / 60_000);
    return {
      ok: false,
      reason: `יותר מדי ניסיונות שגויים. נסו שוב בעוד ${remainingMin} דקות.`,
      nextSecret: secret,
    };
  }

  const candidate = scryptSync(pin, secret.pinSalt, 32);
  const expected = Buffer.from(secret.pinHash, "hex");
  const matched =
    candidate.length === expected.length && timingSafeEqual(candidate, expected);

  if (matched) {
    return {
      ok: true,
      parentModeUntilMs: nowMs + 15 * 60_000, // 15-minute temporary Parent Mode claim
      nextSecret: {
        ...secret,
        failedAttempts: 0,
        lockedUntilMs: null,
        requiresGoogleReauth: false,
      },
    };
  }

  const nextAttempts = secret.failedAttempts + 1;
  let lockedUntilMs: number | null = null;
  let requiresGoogleReauth = false;

  if (nextAttempts >= 15) {
    requiresGoogleReauth = true;
  } else if (nextAttempts >= 10) {
    lockedUntilMs = nowMs + 60 * 60_000;
  } else if (nextAttempts >= 5) {
    lockedUntilMs = nowMs + 15 * 60_000;
  }

  return {
    ok: false,
    reason: requiresGoogleReauth
      ? "קוד ההורה ננעל לאחר 15 ניסיונות שגויים. יש לאפס באימות Google."
      : lockedUntilMs
        ? "קוד שגוי — הגישה ננעלה זמנית."
        : "קוד הורה שגוי.",
    nextSecret: {
      ...secret,
      failedAttempts: nextAttempts,
      lockedUntilMs,
      requiresGoogleReauth,
    },
  };
}
