import React, { useId } from "react";

interface IconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function FlourBag({ size = 96, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" className={className} style={style}>
      <ellipse cx="48" cy="90" rx="30" ry="4" fill="#7D1F42" opacity="0.12" />
      <path d="M22 28c0-6 4-10 8-12l4 6 6-8 6 8 6-8 6 8 4-6c4 2 8 6 8 12l2 50a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z" fill="#FFF3E2" />
      <path d="M22 28c0-6 4-10 8-12l4 6 6-8 6 8 6-8 6 8 4-6c4 2 8 6 8 12" fill="none" stroke="#E9CFAE" strokeWidth="2" />
      <rect x="30" y="44" width="36" height="28" rx="10" fill="#F9DD86" />
      <path d="M48 66V50M48 54c-4-1-6-4-6-6 3 0 6 2 6 6zm0 0c4-1 6-4 6-6-3 0-6 2-6 6zm0 6c-4-1-6-4-6-6 3 0 6 2 6 6zm0 0c4-1 6-4 6-6-3 0-6 2-6 6z" stroke="#B37A12" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M26 34c2 10 2 30 0 44" stroke="#fff" strokeWidth="4" opacity="0.6" strokeLinecap="round" />
    </svg>
  );
}

export function YeastPacket({ size = 96, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" className={className} style={style}>
      <ellipse cx="48" cy="88" rx="26" ry="4" fill="#7D1F42" opacity="0.12" />
      <path d="M24 18l4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4v58a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6z" fill="#B9A3F0" />
      <rect x="32" y="38" width="32" height="30" rx="15" fill="#FFF8F1" />
      <circle cx="42" cy="50" r="4" fill="#F9DD86" />
      <circle cx="53" cy="47" r="3" fill="#F9DD86" />
      <circle cx="52" cy="58" r="5" fill="#F9DD86" />
      <circle cx="42" cy="60" r="2.5" fill="#F9DD86" />
      <path d="M28 24v52" stroke="#fff" strokeWidth="4" opacity="0.45" strokeLinecap="round" />
    </svg>
  );
}

export function JamJar({ size = 64, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" className={className} style={style}>
      <rect x="12" y="8" width="32" height="9" rx="3" fill="#A8325A" />
      <path d="M14 10h4v5h-4zM22 10h4v5h-4zM30 10h4v5h-4zM38 10h4v5h-4z" fill="#fff" opacity="0.55" />
      <path d="M11 18h34v26a8 8 0 0 1-8 8H19a8 8 0 0 1-8-8z" fill="#D9426E" />
      <rect x="14" y="20" width="5" height="24" rx="2.5" fill="#fff" opacity="0.35" />
      <circle cx="31" cy="34" r="9" fill="#FFF8F1" />
      <path d="M31 39c-4-2-6-5-5-8 1-2 3-2 5-2s4 0 5 2c1 3-1 6-5 8z" fill="#E04768" />
      <path d="M28 29c1-2 5-2 6 0" stroke="#5FA463" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SugarBag({ size = 64, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" className={className} style={style}>
      <path d="M14 14l4-6h20l4 6v32a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#FFFFFF" stroke="#EAD9CB" strokeWidth="1.5" />
      <path d="M18 8l3 6M38 8l-3 6" stroke="#EAD9CB" strokeWidth="1.5" />
      <rect x="18" y="24" width="20" height="16" rx="5" fill="#F7B6C9" />
      <circle cx="24" cy="32" r="2" fill="#fff" />
      <circle cx="30" cy="30" r="2" fill="#fff" />
      <circle cx="32" cy="35" r="1.6" fill="#fff" />
    </svg>
  );
}

export function Strawberry({ size = 64, className, style }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `strawberry-${uid}`;

  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true" className={className} style={style}>
      <defs>
        <radialGradient id={gradId} cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FF7C92" />
          <stop offset="1" stopColor="#C21F45" />
        </radialGradient>
      </defs>
      <path d="M30 56C16 48 8 34 10 24c2-8 10-10 20-10s18 2 20 10c2 10-6 24-20 32z" fill={`url(#${gradId})`} />
      <g fill="#FFE3A0">
        <ellipse cx="20" cy="26" rx="1.2" ry="2" />
        <ellipse cx="30" cy="24" rx="1.2" ry="2" />
        <ellipse cx="40" cy="26" rx="1.2" ry="2" />
        <ellipse cx="16" cy="34" rx="1.2" ry="2" />
        <ellipse cx="26" cy="33" rx="1.2" ry="2" />
        <ellipse cx="35" cy="33" rx="1.2" ry="2" />
        <ellipse cx="44" cy="34" rx="1.2" ry="2" />
        <ellipse cx="22" cy="42" rx="1.2" ry="2" />
        <ellipse cx="31" cy="41" rx="1.2" ry="2" />
        <ellipse cx="39" cy="42" rx="1.2" ry="2" />
        <ellipse cx="30" cy="49" rx="1.2" ry="2" />
      </g>
      <path d="M30 16c-4-6-12-6-16-4 4 1 7 3 9 6-5 0-9 2-11 5 5-1 10 0 13 1 2-2 4-2 5 0 3-1 8-2 13-1-2-3-6-5-11-5 2-3 5-5 9-6-4-2-12-2-16 4z" fill="#5FA463" />
      <ellipse cx="22" cy="24" rx="4" ry="2" fill="#fff" opacity="0.45" transform="rotate(-30 22 24)" />
    </svg>
  );
}
