import React from "react";

export type WorldVariant = "blush" | "warm";

/**
 * Full-page "world" background with 3 radial-gradient blobs (HANDOFF §5.3, §11).
 * Uses radial gradients with contain: strict (no blur filters on blobs).
 */
export function WorldBackground({
  variant = "blush",
  className,
  children,
}: {
  variant?: WorldVariant;
  className?: string;
  children: React.ReactNode;
}) {
  const blobs =
    variant === "warm"
      ? [
          { left: "-120px", top: "-160px", size: 620, color: "#FFE2C4" },
          { left: "760px", top: "620px", size: 620, color: "#FFD9B8" },
          { left: "531px", top: "-220px", size: 520, color: "#FFEAD6" },
        ]
      : [
          { left: "-120px", top: "-160px", size: 620, color: "#E9DDFB" },
          { left: "760px", top: "620px", size: 620, color: "#FFD9E4" },
          { left: "531px", top: "-220px", size: 520, color: "#FFE6D3" },
        ];

  return (
    <div
      className={`world-bg ${variant === "warm" ? "world-bg--warm" : ""} ${className ?? ""}`.trim()}
    >
      <div className="world-bg__blobs" aria-hidden="true">
        {blobs.map((b, i) => (
          <span
            key={i}
            className="world-bg__blob"
            style={{
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              background: `radial-gradient(circle, ${b.color} 0%, rgba(255, 255, 255, 0) 68%)`,
            }}
          />
        ))}
      </div>
      <div className="world-bg__content">{children}</div>
    </div>
  );
}
