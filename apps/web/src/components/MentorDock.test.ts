import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { attemptStartMicCapture, deriveDockState } from "./dock-state";

describe("useDockState / deriveDockState precedence (HANDOFF §6.1 & §8)", () => {
  it("always prioritizes paused over listening and speaking", () => {
    expect(
      deriveDockState({ voicePaused: true, isActuallyCapturing: true, isPlaying: true }),
    ).toBe("paused");
    expect(
      deriveDockState({ voicePaused: true, isActuallyCapturing: true, isPlaying: false }),
    ).toBe("paused");
    expect(
      deriveDockState({ voicePaused: true, isActuallyCapturing: false, isPlaying: true }),
    ).toBe("paused");
  });

  it("returns listening only when mic is actually capturing and not paused", () => {
    expect(
      deriveDockState({ voicePaused: false, isActuallyCapturing: true, isPlaying: true }),
    ).toBe("listening");
    expect(
      deriveDockState({ voicePaused: false, isActuallyCapturing: true, isPlaying: false }),
    ).toBe("listening");
  });

  it("returns speaking when playing and not paused/capturing, else idle", () => {
    expect(
      deriveDockState({ voicePaused: false, isActuallyCapturing: false, isPlaying: true }),
    ).toBe("speaking");
    expect(
      deriveDockState({ voicePaused: false, isActuallyCapturing: false, isPlaying: false }),
    ).toBe("idle");
  });

  it("never enters listening when getUserMedia rejects (permission denied)", async () => {
    const startCapture = vi.fn().mockRejectedValue(new Error("NotAllowedError"));
    let isActuallyCapturing = false;

    const result = await attemptStartMicCapture({ voicePaused: false, startCapture });
    if (result.ok) {
      isActuallyCapturing = true;
    }

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.toastHe).toBe("אין גישה למיקרופון");
    }
    expect(
      deriveDockState({ voicePaused: false, isActuallyCapturing, isPlaying: false }),
    ).toBe("idle");
  });

  it("blocks mic capture immediately when voicePaused is true", async () => {
    const startCapture = vi.fn();
    const result = await attemptStartMicCapture({ voicePaused: true, startCapture });
    expect(startCapture).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.toastHe).toContain("מושהה עד אישור הורה");
    }
  });

  it("disables both pulse and equalizer animations under prefers-reduced-motion", () => {
    const css = readFileSync(resolve(__dirname, "../styles/tokens.css"), "utf-8");
    const reducedBlock = css.slice(css.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reducedBlock).toContain(".mentor-dock-v2__pulse");
    expect(reducedBlock).toContain(".mentor-dock-v2__eq-bar");
    expect(reducedBlock).toContain("animation: none");
  });
});
