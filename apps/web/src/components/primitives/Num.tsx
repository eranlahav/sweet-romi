import React from "react";

/**
 * Mandatory LTR-isolated tabular number wrapper inside RTL Hebrew copy (HANDOFF §4.3).
 */
export function Num({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <bdi className={`num ${className ?? ""}`.trim()}>{children}</bdi>;
}
