import React from "react";

export function GlassCard({
  children,
  className,
  style,
  as: Tag = "section",
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  as?: "section" | "div" | "article" | "aside";
}) {
  return (
    <Tag
      className={`glass ${className ?? ""}`.trim()}
      style={{ padding: "22px 24px", ...style }}
    >
      {children}
    </Tag>
  );
}

export type ButtonSize = "md" | "lg" | "xl";

export function PillButton({
  children,
  size = "md",
  tone = "berry",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: ButtonSize;
  tone?: "berry" | "amber";
}) {
  return (
    <button
      type={props.type ?? "button"}
      {...props}
      className={`btn-pill btn-pill--${size} ${tone === "amber" ? "btn-pill--amber" : ""} ${className ?? ""}`.trim()}
    >
      {children}
    </button>
  );
}

export function GlassButton({
  children,
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: ButtonSize;
}) {
  return (
    <button
      type={props.type ?? "button"}
      {...props}
      className={`btn-glass btn-glass--${size} ${className ?? ""}`.trim()}
    >
      {children}
    </button>
  );
}

export type ChipVariant =
  | "white"
  | "berry"
  | "sage"
  | "amber"
  | "lilac"
  | "peach"
  | "dark";

export function Chip({
  children,
  variant = "berry",
  compact = false,
  icon,
  className,
  style,
}: {
  children: React.ReactNode;
  variant?: ChipVariant;
  compact?: boolean;
  icon?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={`chip chip--${variant} ${compact ? "chip--compact" : ""} ${className ?? ""}`.trim()}
      style={style}
    >
      {icon}
      {children}
    </span>
  );
}
