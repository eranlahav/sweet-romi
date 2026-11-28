import React from "react";

/**
 * Decorative glossy 3D-feel sphere (HANDOFF §5.3). Always aria-hidden; heroes/empty space only.
 */
export function Sphere({
  size = 64,
  color = "#B9A3F0",
  style,
  className,
}: {
  size?: number;
  color?: string;
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle at 32% 28%, #FFFFFF 0%, ${color} 42%, ${color} 70%, rgba(60, 20, 60, 0.35) 130%)`,
        boxShadow: `0 ${Math.round(size * 0.16)}px ${Math.round(size * 0.32)}px rgba(125, 31, 66, 0.18)`,
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
