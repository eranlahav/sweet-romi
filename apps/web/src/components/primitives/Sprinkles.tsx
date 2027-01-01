import React, { useMemo } from "react";

const SPRINKLE_COLORS = [
  "#FFFFFF",
  "#F9DD86",
  "#B9A3F0",
  "#F27AA3",
  "#7FD1B9",
  "#F8CBA8",
];

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

export interface SprinkleDot {
  xPct: number;
  yPct: number;
  rotate: number;
  color: string;
}

export function generateSprinkles(seed: number, count: number): SprinkleDot[] {
  const rand = seededRandom(seed);
  const items: SprinkleDot[] = [];
  for (let i = 0; i < count; i++) {
    items.push({
      xPct: Math.round((8 + rand() * 84) * 10) / 10,
      yPct: Math.round((8 + rand() * 84) * 10) / 10,
      rotate: Math.round(rand() * 180),
      color: SPRINKLE_COLORS[Math.floor(rand() * SPRINKLE_COLORS.length)] ?? "#FFFFFF",
    });
  }
  return items;
}

/**
 * Deterministic decorative sprinkles confined to heroes/stages (HANDOFF §5.3).
 * Rounded 16x5.5px bars in 6 brand colors, always aria-hidden.
 */
export function Sprinkles({
  seed = 42,
  count = 14,
  className,
}: {
  seed?: number;
  count?: number;
  className?: string;
}) {
  const dots = useMemo(() => generateSprinkles(seed, count), [seed, count]);

  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {dots.map((d, idx) => (
        <span
          key={idx}
          style={{
            position: "absolute",
            left: `${d.xPct}%`,
            top: `${d.yPct}%`,
            width: 16,
            height: 5.5,
            borderRadius: 999,
            background: d.color,
            transform: `rotate(${d.rotate}deg)`,
            opacity: 0.9,
          }}
        />
      ))}
    </span>
  );
}
