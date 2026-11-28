import { useMemo } from "react";

export type DockState = "idle" | "listening" | "speaking" | "paused";
export type DockLayout = "pill" | "stack" | "orb";

export interface DockStateInputs {
  /** Safety gate or server voice pause flag — ALWAYS overrides every other state (HANDOFF §6.1, §8). */
  voicePaused: boolean;
  /** True ONLY after getUserMedia succeeded and live audio frames are actively flowing. */
  isActuallyCapturing: boolean;
  /** True while mentor TTS / voice audio is playing. */
  isPlaying: boolean;
}

/**
 * Pure, deterministic state derivation for MentorDock.
 * Non-negotiable precedence: paused > listening > speaking > idle.
 */
export function deriveDockState(inputs: DockStateInputs): DockState {
  if (inputs.voicePaused) return "paused";
  if (inputs.isActuallyCapturing) return "listening";
  if (inputs.isPlaying) return "speaking";
  return "idle";
}

export function useDockState(inputs: DockStateInputs): DockState {
  return useMemo(
    () => deriveDockState(inputs),
    [inputs.voicePaused, inputs.isActuallyCapturing, inputs.isPlaying],
  );
}

/**
 * Safe mic-start helper that never flips into listening if getUserMedia rejects
 * or if voicePaused is active.
 */
export async function attemptStartMicCapture<T>(params: {
  voicePaused: boolean;
  startCapture: () => Promise<T>;
}): Promise<{ ok: true; session: T } | { ok: false; toastHe: string }> {
  if (params.voicePaused) {
    return { ok: false, toastHe: "המיקרופון מושהה עד אישור הורה" };
  }
  try {
    const session = await params.startCapture();
    return { ok: true, session };
  } catch {
    return { ok: false, toastHe: "אין גישה למיקרופון" };
  }
}
