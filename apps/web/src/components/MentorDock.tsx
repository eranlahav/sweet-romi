import React, { useRef, useState } from "react";
import type { DockLayout, DockState } from "./dock-state";
import noaIdle from "../assets/mentor/noa-idle-wink.webp";
import noaListening from "../assets/mentor/noa-listening-think.webp";
import noaSpeaking from "../assets/mentor/noa-speaking-point.webp";
import noaPaused from "../assets/mentor/noa-paused-calm.webp";

export interface MentorDockProps {
  state: DockState;
  layout: DockLayout;
  /** Normal screens: push-to-talk (press & hold). Cooking mode: tap toggles continuous session. */
  mode?: "push-to-talk" | "tap";
  onPressStart?: () => void;
  onPressEnd?: () => void;
  onTap?: () => void;
  /** Optional live RMS (0..1) to drive equalizer bar heights while speaking. */
  rms?: number;
  className?: string;
  style?: React.CSSProperties;
}

const STATE_META: Record<
  DockState,
  { img: string; sub: string; label: string; subColor: string; labelColor: string }
> = {
  idle: {
    img: noaIdle,
    sub: "שף אמילי",
    label: "לחצי לדבר",
    subColor: "#7A5A4E",
    labelColor: "#3B2219",
  },
  listening: {
    img: noaListening,
    sub: "מאזינה עכשיו",
    label: "לחצי לעצור",
    subColor: "#B91C1C",
    labelColor: "#991B1B",
  },
  speaking: {
    img: noaSpeaking,
    sub: "אמילי עונה",
    label: "לחצי לעצור",
    subColor: "#15803D",
    labelColor: "#166534",
  },
  paused: {
    img: noaPaused,
    sub: "המיקרופון כבוי",
    label: "מושהה לבטיחות",
    subColor: "#4B5563",
    labelColor: "#374151",
  },
};

const AVATAR_SIZE: Record<DockLayout, number> = {
  pill: 88,
  stack: 96,
  orb: 84,
};

/**
 * Chef Noa MentorDock — 4 states x 3 layouts matching previews/08-mentor-dock-states.html
 * and HANDOFF.md §6.1 & §8.
 */
export function MentorDock({
  state,
  layout,
  mode = "tap",
  onPressStart,
  onPressEnd,
  onTap,
  rms,
  className,
  style,
}: MentorDockProps) {
  const meta = STATE_META[state];
  const avatarSize = AVATAR_SIZE[layout];
  const [pausedAnnouncement, setPausedAnnouncement] = useState("");
  const holdingRef = useRef(false);

  const announcePaused = () => {
    setPausedAnnouncement("");
    requestAnimationFrame(() => {
      setPausedAnnouncement("המיקרופון מושהה עד אישור הורה");
    });
  };

  const handlePointerDown: React.PointerEventHandler<HTMLButtonElement> = (e) => {
    if (state === "paused") {
      announcePaused();
      return;
    }
    if (mode === "push-to-talk") {
      holdingRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // synthetic events in tests may not support pointer capture
      }
      onPressStart?.();
    }
  };

  const handlePointerUp: React.PointerEventHandler<HTMLButtonElement> = (e) => {
    if (mode === "push-to-talk" && holdingRef.current) {
      holdingRef.current = false;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      onPressEnd?.();
    }
  };

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = () => {
    if (state === "paused") {
      announcePaused();
      return;
    }
    if (mode === "tap" || layout === "orb") {
      onTap?.();
    }
  };

  const eqHeights =
    typeof rms === "number" && rms > 0.02
      ? [
          Math.max(6, Math.round(6 + rms * 10)),
          Math.max(6, Math.round(8 + rms * 12)),
          Math.max(6, Math.round(10 + rms * 8)),
          Math.max(6, Math.round(7 + rms * 11)),
          Math.max(6, Math.round(6 + rms * 9)),
        ]
      : null;

  return (
    <>
      <button
        type="button"
        className={`mentor-dock-v2 mentor-dock-v2--${state} mentor-dock-v2--${layout} ${className ?? ""}`.trim()}
        data-state={state}
        data-layout={layout}
        aria-label={`שף אמילי: ${meta.label}`}
        aria-pressed={state === "listening" || state === "speaking"}
        aria-disabled={state === "paused" ? true : undefined}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={handleClick}
        style={style}
      >
        <span
          className="mentor-dock-v2__avatar"
          style={{ width: avatarSize, height: avatarSize }}
        >
          <img
            src={meta.img}
            alt=""
            width={avatarSize}
            height={avatarSize}
            className="mentor-dock-v2__img"
          />
          <svg
            viewBox="0 0 112 112"
            aria-hidden="true"
            className="mentor-dock-v2__ring"
          >
            {state === "idle" && (
              <>
                <circle cx="56" cy="56" r="52" fill="none" stroke="#FFFFFF" strokeWidth="5" />
                <circle cx="56" cy="56" r="52" fill="none" stroke="#EAD3DC" strokeWidth="1.5" />
              </>
            )}

            {state === "listening" && (
              <>
                <circle
                  cx="56"
                  cy="56"
                  r="52"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.5"
                  className="mentor-dock-v2__pulse mentor-dock-v2__pulse--1"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="52"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.5"
                  className="mentor-dock-v2__pulse mentor-dock-v2__pulse--2"
                />
                <circle cx="56" cy="56" r="52" fill="none" stroke="#DC2626" strokeWidth="8" />
                <circle cx="94" cy="94" r="17" fill="#DC2626" stroke="#fff" strokeWidth="3" />
                <g
                  transform="translate(94 94)"
                  stroke="#fff"
                  strokeWidth="2.6"
                  fill="none"
                  strokeLinecap="round"
                >
                  <rect x="-4" y="-10" width="8" height="13" rx="4" fill="#fff" />
                  <path d="M-8 -2a8 8 0 0 0 16 0M0 6v4" />
                </g>
              </>
            )}

            {state === "speaking" && (
              <>
                <circle cx="56" cy="56" r="52" fill="none" stroke="#16A34A" strokeWidth="7" />
                <circle cx="94" cy="94" r="16" fill="#16A34A" stroke="#fff" strokeWidth="3" />
                <g
                  transform="translate(94 94)"
                  stroke="#fff"
                  strokeWidth="2.4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M-9 -3h4l6-5v16l-6-5h-4z" fill="#fff" />
                  <path d="M5 -4a5 5 0 0 1 0 8" />
                </g>
              </>
            )}

            {state === "paused" && (
              <>
                <circle
                  cx="56"
                  cy="56"
                  r="52"
                  fill="none"
                  stroke="#9CA3AF"
                  strokeWidth="7"
                  strokeDasharray="14 8"
                />
                <circle cx="94" cy="94" r="17" fill="#9CA3AF" stroke="#fff" strokeWidth="3" />
                <g
                  transform="translate(94 94)"
                  stroke="#FFFFFF"
                  strokeWidth="2.6"
                  fill="none"
                  strokeLinecap="round"
                >
                  <rect x="-4" y="-10" width="8" height="13" rx="4" />
                  <path d="M-8 -2a8 8 0 0 0 16 0M-10 -11L10 11" />
                </g>
              </>
            )}
          </svg>
        </span>

        {layout !== "orb" && (
          <span
            className="mentor-dock-v2__text"
            style={{ alignItems: layout === "stack" ? "center" : "flex-start" }}
          >
            <span className="mentor-dock-v2__sub" style={{ color: meta.subColor }}>
              {meta.sub}
            </span>
            <span className="mentor-dock-v2__label" style={{ color: meta.labelColor }}>
              {meta.label}
            </span>
            {state === "speaking" && (
              <svg
                width="60"
                height="20"
                viewBox="0 0 60 20"
                aria-hidden="true"
                className="mentor-dock-v2__eq"
              >
                {[2, 14, 26, 38, 50].map((x, idx) => {
                  const h = eqHeights ? eqHeights[idx] ?? 10 : [8, 16, 10, 14, 8][idx]!;
                  const y = Math.round((20 - h) / 2);
                  return (
                    <rect
                      key={x}
                      x={x}
                      y={y}
                      width="6"
                      height={h}
                      rx="3"
                      fill="#16A34A"
                      className={
                        eqHeights ? undefined : `mentor-dock-v2__eq-bar mentor-dock-v2__eq-bar--${idx + 1}`
                      }
                    />
                  );
                })}
              </svg>
            )}
          </span>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {pausedAnnouncement}
      </span>
    </>
  );
}
