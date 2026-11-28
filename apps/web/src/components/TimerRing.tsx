import React, { useEffect, useId, useRef } from "react";
import { Num } from "./primitives";
import { computeTimerProgress, formatTimerClock } from "../screens/cooking-helpers";

const RING_RADIUS = 96;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS; // ~603.19

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  } catch {
    // AudioContext may be blocked before user gesture; ignore silently
  }
}

/**
 * Kitchen Timer Ring (HANDOFF §6.4, §7.3, 03a-cooking-mode.png):
 * 176px ring, track #F6E3EA 18px, progress stroke --gradient-timer, round caps;
 * Fredoka 50px tabular clock; two 60px berry-soft circle buttons (play/pause, +1 min).
 */
export function TimerRing({
  label,
  remainingSec,
  totalSec,
  isRunning,
  onTogglePlayPause,
  onAddMinute,
}: {
  label: string;
  remainingSec: number;
  totalSec: number;
  isRunning: boolean;
  onTogglePlayPause: () => void;
  onAddMinute: () => void;
}) {
  const gradId = useId();
  const prevRemainingRef = useRef<number>(remainingSec);
  const justFinished = prevRemainingRef.current > 0 && remainingSec === 0 && totalSec > 0;

  useEffect(() => {
    if (prevRemainingRef.current > 0 && remainingSec === 0 && totalSec > 0) {
      playGentleChime();
    }
    prevRemainingRef.current = remainingSec;
  }, [remainingSec, totalSec]);

  const progress = computeTimerProgress(remainingSec, totalSec);
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);
  const clockText = formatTimerClock(remainingSec);

  return (
    <section className="glass cooking-timer-card">
      <span className="cooking-timer-card__label">{label || "זמן עבודה"}</span>

      <div className="cooking-timer-ring">
        <svg
          width="176"
          height="176"
          viewBox="0 0 216 216"
          aria-hidden="true"
          className="cooking-timer-ring__svg"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F27AA3" />
              <stop offset="1" stopColor="#9A2B52" />
            </linearGradient>
          </defs>
          <circle
            cx="108"
            cy="108"
            r={RING_RADIUS}
            fill="none"
            stroke="#F6E3EA"
            strokeWidth="18"
          />
          <circle
            cx="108"
            cy="108"
            r={RING_RADIUS}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <div className="cooking-timer-ring__value">
          <Num>
            <span className="cooking-timer-ring__clock">{clockText}</span>
          </Num>
        </div>
      </div>

      <div className="cooking-timer-card__actions">
        <button
          type="button"
          className="cooking-timer-card__btn"
          aria-label={isRunning ? "השהיה" : "הפעלת טיימר"}
          onClick={onTogglePlayPause}
        >
          {isRunning ? (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5v14M15 5v14" />
            </svg>
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l10.5-6.5L8 5.5z" />
            </svg>
          )}
        </button>

        <button
          type="button"
          className="cooking-timer-card__btn"
          aria-label="עוד דקה"
          onClick={onAddMinute}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      <span className="sr-only" aria-live="polite">
        {justFinished ? "הטיימר הסתיים!" : ""}
      </span>
    </section>
  );
}
