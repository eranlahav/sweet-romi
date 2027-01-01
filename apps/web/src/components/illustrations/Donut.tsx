import React, { useId } from "react";

export type DonutFlavor = "pink" | "chocolate" | "vanilla" | "berry" | "lilac";

const GLAZE_STOPS: Record<DonutFlavor, [string, string, string]> = {
  pink: ["#FFC2D6", "#F27AA3", "#D2527F"],
  chocolate: ["#9A6045", "#5E321F", "#3E1E12"],
  vanilla: ["#FFFFFF", "#FBF1E2", "#E9D6B9"],
  berry: ["#EC7CA2", "#BD3E69", "#8C2348"],
  lilac: ["#E4D9FF", "#B9A3F0", "#8E73D9"],
};

const DRIZZLE_COLOR: Record<DonutFlavor, string> = {
  pink: "#FFFFFF",
  chocolate: "#FFF3E2",
  vanilla: "#F27AA3",
  berry: "#FFFFFF",
  lilac: "#FFFFFF",
};

const GLAZE_PATH =
  "M171.2 100.0 L172.7 103.8 L173.6 107.7 L173.6 111.7 L172.6 115.4 L170.9 119.0 L168.5 122.3 L165.6 125.2 L162.8 128.0 L160.4 130.8 L158.5 133.8 L157.0 137.0 L155.9 140.6 L155.0 144.6 L153.7 148.3 L152.0 152.0 L149.8 155.3 L146.9 157.9 L143.3 159.6 L139.4 160.7 L135.5 161.5 L131.8 162.3 L128.4 163.8 L125.5 166.4 L122.8 170.2 L119.9 174.2 L116.4 177.3 L112.5 178.7 L108.2 178.3 L104.0 177.3 L100.0 176.0 L96.1 174.5 L92.4 172.7 L88.9 170.4 L85.5 168.4 L82.3 166.0 L79.1 164.3 L75.8 163.1 L72.2 162.3 L68.4 162.1 L64.4 161.7 L60.4 161.0 L56.5 159.8 L53.0 158.0 L49.9 155.7 L46.8 153.2 L43.9 150.5 L40.6 148.1 L37.7 145.3 L35.6 141.8 L34.7 137.7 L34.5 133.4 L33.9 129.4 L32.8 125.8 L30.7 122.5 L28.8 119.1 L27.2 115.5 L26.5 111.6 L26.7 107.7 L27.6 103.8 L29.0 100.0 L30.9 96.4 L32.3 92.9 L33.3 89.4 L33.8 85.9 L33.6 82.2 L33.5 78.4 L33.0 74.3 L33.1 70.2 L33.9 66.3 L35.5 62.8 L37.9 59.7 L41.1 57.2 L44.5 55.1 L48.1 53.3 L51.7 51.7 L54.7 49.7 L57.5 47.5 L59.9 44.8 L62.1 41.7 L64.4 38.4 L66.9 35.1 L69.6 31.8 L72.6 28.6 L75.6 24.9 L78.7 20.5 L82.2 16.2 L86.3 13.3 L91.0 14.1 L95.7 18.0 L100.0 23.0 L103.8 27.1 L107.4 29.2 L111.2 29.3 L115.0 29.3 L119.1 28.8 L123.0 29.3 L126.7 30.5 L130.0 32.6 L132.8 35.6 L135.4 38.8 L137.7 42.0 L140.0 44.9 L142.5 47.5 L145.4 49.6 L148.6 51.4 L152.5 52.7 L157.1 53.8 L162.3 54.7 L167.5 56.2 L171.7 58.6 L174.0 62.3 L173.8 67.1 L171.7 72.5 L169.2 77.5 L167.4 81.9 L166.7 85.8 L166.9 89.4 L167.9 92.9 L169.5 96.4Z M131.0 100.0 L129.8 96.9 L128.8 93.9 L128.3 90.8 L128.0 87.5 L127.5 84.1 L126.3 80.9 L124.1 78.3 L121.2 76.5 L117.9 75.3 L114.8 74.4 L112.0 73.1 L109.3 71.4 L106.5 69.5 L103.4 68.0 L100.0 67.4 L96.6 68.0 L93.5 69.5 L90.7 71.4 L88.0 73.1 L85.2 74.4 L82.1 75.3 L78.8 76.5 L75.9 78.3 L73.7 80.9 L72.5 84.1 L72.0 87.5 L71.7 90.8 L71.2 93.9 L70.2 96.9 L69.0 100.0 L68.1 103.4 L68.1 106.8 L69.3 110.0 L71.4 112.7 L73.8 115.1 L76.2 117.3 L78.0 119.8 L79.7 122.6 L81.5 125.5 L83.8 128.0 L86.8 129.7 L90.1 130.4 L93.6 130.2 L96.9 129.6 L100.0 129.4 L103.1 129.6 L106.4 130.2 L109.9 130.4 L113.2 129.7 L116.2 128.0 L118.5 125.5 L120.3 122.6 L122.0 119.8 L123.8 117.3 L126.2 115.1 L128.6 112.7 L130.7 110.0 L131.9 106.8 L131.9 103.4Z";

const SPRINKLE_COORDS: Array<[number, number, number, string]> = [
  [63.6, 70.8, 155, "#9C84E8"],
  [113.8, 144.4, 159, "#FFFFFF"],
  [97.6, 41.0, 114, "#FFFFFF"],
  [62.1, 64.4, 71, "#FFFFFF"],
  [76.1, 155.7, 177, "#7FD1B9"],
  [78.5, 56.7, 177, "#F9DD86"],
  [113.8, 140.1, 40, "#FFFFFF"],
  [104.7, 52.1, 39, "#A8325A"],
  [82.2, 148.1, 46, "#FFFFFF"],
  [96.3, 153.1, 19, "#A8325A"],
  [84.1, 41.1, 27, "#7FD1B9"],
  [140.4, 59.0, 154, "#9C84E8"],
  [104.8, 145.0, 171, "#FFFFFF"],
  [87.2, 143.4, 72, "#A8325A"],
  [147.0, 102.2, 155, "#FFFFFF"],
  [125.0, 42.9, 2, "#FFFFFF"],
  [60.6, 141.8, 141, "#FFFFFF"],
  [147.4, 74.1, 31, "#FFFFFF"],
  [67.6, 44.9, 16, "#9C84E8"],
  [42.6, 115.5, 113, "#A8325A"],
  [47.9, 63.0, 133, "#9C84E8"],
  [84.2, 50.7, 123, "#9C84E8"],
  [157.3, 101.8, 122, "#FFFFFF"],
  [152.6, 82.1, 85, "#9C84E8"],
  [64.1, 142.8, 84, "#7FD1B9"],
  [92.7, 49.6, 96, "#FFFFFF"],
];

/**
 * Glossy 5-flavor Donut illustration (HANDOFF §6.5).
 * Uses React useId() for every gradient & clipPath so multiple inline donuts never collide.
 */
export function Donut({
  flavor = "pink",
  size = 120,
  drizzle,
  sprinkles,
  rotate = 0,
  className,
  style,
}: {
  flavor?: DonutFlavor;
  size?: number;
  drizzle?: boolean;
  sprinkles?: boolean;
  rotate?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const uid = useId().replace(/:/g, "");
  const doughId = `donut-dough-${uid}`;
  const glazeId = `donut-glaze-${uid}`;
  const clipId = `donut-clip-${uid}`;

  const [c0, c1, c2] = GLAZE_STOPS[flavor];
  const showDrizzle = drizzle ?? (flavor === "chocolate" || flavor === "berry");
  const showSprinkles = sprinkles ?? flavor !== "vanilla";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={className}
      style={{
        overflow: "visible",
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
        flex: "none",
        ...style,
      }}
    >
      <defs>
        <radialGradient id={doughId} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#FBD9A3" />
          <stop offset="0.55" stopColor="#E0A060" />
          <stop offset="1" stopColor="#B06A30" />
        </radialGradient>
        <radialGradient id={glazeId} cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor={c0} />
          <stop offset="0.55" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </radialGradient>
        <clipPath id={clipId}>
          <path d={GLAZE_PATH} clipRule="evenodd" />
        </clipPath>
      </defs>
      <ellipse cx="100" cy="190" rx="66" ry="8" fill="#7D1F42" opacity="0.13" />
      <path
        d="M12 100a88 88 0 1 0 176 0a88 88 0 1 0-176 0Z M74 100a26 26 0 1 0 52 0a26 26 0 1 0-52 0Z"
        fill={`url(#${doughId})`}
        fillRule="evenodd"
      />
      <circle cx="100" cy="100" r="26" fill="none" stroke="#8A4E22" strokeWidth="3" opacity="0.35" />
      <path d={GLAZE_PATH} fill={`url(#${glazeId})`} fillRule="evenodd" />
      {showDrizzle && (
        <g clipPath={`url(#${clipId})`}>
          <path
            d="M20 40 L180 54 L20 68 L180 82 L20 96 L180 110 L20 124 L180 138 L20 152 L180 166"
            stroke={DRIZZLE_COLOR[flavor]}
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.95"
          />
        </g>
      )}
      {showSprinkles &&
        SPRINKLE_COORDS.map(([x, y, rot, fill], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width="10"
            height="3.6"
            rx="1.8"
            fill={fill}
            transform={`rotate(${rot} ${x + 5} ${y + 1.8})`}
          />
        ))}
      <ellipse cx="64" cy="58" rx="24" ry="8" fill="#fff" opacity="0.55" transform="rotate(-38 64 58)" />
      <circle cx="86" cy="42" r="3.5" fill="#fff" opacity="0.7" />
    </svg>
  );
}
