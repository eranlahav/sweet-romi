import React from "react";

export type AvatarState = "idle" | "listening" | "speaking";

export function MentorAvatar({
  state,
  rms = 0,
  size = 54,
}: {
  state: AvatarState;
  rms?: number;
  size?: number;
}) {
  const ringColor =
    state === "listening" ? "#D9384A" : state === "speaking" ? "#4F7A5B" : "#E6DCD0";
  const mouthHeight = state === "speaking" ? 6 + Math.round(rms * 8) : 3;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-label="אווטאר המנטורית שף נועה"
    >
      <circle cx="40" cy="40" r="37" fill="#FAF6F0" stroke={ringColor} strokeWidth="4" />
      {/* Chef toque hat */}
      <path
        d="M22 29 C18 18, 28 12, 34 16 C37 10, 45 10, 48 16 C54 12, 63 18, 58 29 Z"
        fill="#FFFFFF"
        stroke="#C95D78"
        strokeWidth="2"
      />
      <rect x="24" y="27" width="32" height="6" rx="2" fill="#C95D78" />
      {/* Face */}
      <circle cx="40" cy="48" r="16" fill="#F7D7C4" />
      {/* Eyes */}
      <circle cx="34" cy="46" r="2.2" fill="#2C1E18" />
      <circle cx="46" cy="46" r="2.2" fill="#2C1E18" />
      {/* Rosy cheeks */}
      <circle cx="30" cy="51" r="2.6" fill="#F1A7B8" opacity="0.7" />
      <circle cx="50" cy="51" r="2.6" fill="#F1A7B8" opacity="0.7" />
      {/* Smile / speaking mouth */}
      <rect
        x="35"
        y="53"
        width="10"
        height={mouthHeight}
        rx="4"
        fill="#8E3A4D"
      />
    </svg>
  );
}
