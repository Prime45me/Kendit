import React, { useId } from "react";
import { cn } from "@/lib/utils";

export interface SantaSleighIllustrationProps {
  className?: string;
}

/**
 * Custom lightweight animated SVG illustration of Santa in his sleigh pulled by three reindeer.
 * Styled with dark midnight silhouettes, crimson accents, and warm champagne-gold rim lighting.
 */
export const SantaSleighIllustration: React.FC<SantaSleighIllustrationProps> = ({
  className,
}) => {
  const uid = useId();
  const goldGradId = `santa-gold-${uid}`;
  const sleighBodyGradId = `santa-sleigh-body-${uid}`;
  const lanternGlowId = `santa-lantern-glow-${uid}`;
  const coatGradId = `santa-coat-${uid}`;
  const deerGradId = `santa-deer-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 112"
      fill="none"
      className={cn("block h-auto w-full select-none overflow-visible", className)}
    >
      <defs>
        <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2E7D0" />
          <stop offset="50%" stopColor="#D6B56D" />
          <stop offset="100%" stopColor="#9C7A3C" />
        </linearGradient>

        <linearGradient id={sleighBodyGradId} x1="16" y1="52" x2="112" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="55%" stopColor="#5B0E14" />
          <stop offset="100%" stopColor="#1A090D" />
        </linearGradient>

        <linearGradient id={coatGradId} x1="60" y1="30" x2="86" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>

        <linearGradient id={deerGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B2B23" />
          <stop offset="65%" stopColor="#1C1513" />
          <stop offset="100%" stopColor="#0E0B0B" />
        </linearGradient>

        <radialGradient id={lanternGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(242, 231, 208, 0.92)" />
          <stop offset="35%" stopColor="rgba(214, 181, 109, 0.45)" />
          <stop offset="100%" stopColor="rgba(214, 181, 109, 0)" />
        </radialGradient>
      </defs>

      {/* Reindeer Team (Three staggered leaping silhouettes with golden rim strokes) */}
      <g className="santa-reindeer-gallop-c" opacity="0.78">
        {/* Back companion reindeer */}
        <g transform="translate(164, 24) scale(0.86)">
          <path
            d="M12 36 C16 29, 25 27, 36 27 C42 27, 47 22, 50 15 C51 12, 55 11, 59 12.5 L62 14 C62.5 15.5, 60.5 17, 57.5 17.5 L53 19 C51 25, 49 30, 44 34 L55 46 L52 48 L40 37 C34 38, 27 38, 21 37 L10 47 L7.5 44.5 L16 36 C11 35, 8 33, 6 30.5 C9 30.5, 11 32, 12 36 Z"
            fill={`url(#${deerGradId})`}
            stroke="#D6B56D"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          <path
            d="M49 14 C48 8, 45 4, 41 2 M47 9 L42 8 M52 13 C53 7, 56 4, 60 2 M54 8 L58 7"
            stroke="#D6B56D"
            strokeOpacity="0.7"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      </g>

      <g className="santa-reindeer-gallop-b" opacity="0.92">
        {/* Middle reindeer */}
        <g transform="translate(216, 32) scale(0.94)">
          <path
            d="M12 36 C16 29, 25 27, 36 27 C42 27, 47 22, 50 15 C51 12, 55 11, 59 12.5 L62 14 C62.5 15.5, 60.5 17, 57.5 17.5 L53 19 C51 25, 49 30, 44 34 L57 45.5 L54 48 L40 37 C34 38, 27 38, 21 37 L9 47.5 L6.5 45 L16 36 C11 35, 8 33, 6 30.5 C9 30.5, 11 32, 12 36 Z"
            fill={`url(#${deerGradId})`}
            stroke="#D6B56D"
            strokeOpacity="0.58"
            strokeWidth="0.95"
          />
          <path
            d="M49 14 C48 8, 45 4, 41 2 M47 9 L42 8 M52 13 C53 7, 56 4, 60 2 M54 8 L58 7"
            stroke="#D6B56D"
            strokeOpacity="0.82"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </g>
      </g>

      <g className="santa-reindeer-gallop-a">
        {/* Lead reindeer */}
        <g transform="translate(274, 24)">
          <path
            d="M12 36 C16 29, 25 27, 36 27 C42 27, 47 22, 50 15 C51 12, 55 11, 59 12.5 L62 14 C62.5 15.5, 60.5 17, 57.5 17.5 L53 19 C51 25, 49 30, 44 34 L58 45.5 L55 48 L40 37 C34 38, 27 38, 21 37 L8 47.5 L5.5 45 L16 36 C11 35, 8 33, 6 30.5 C9 30.5, 11 32, 12 36 Z"
            fill={`url(#${deerGradId})`}
            stroke="#D6B56D"
            strokeOpacity="0.72"
            strokeWidth="1"
          />
          <path
            d="M49 14 C48 7.5, 45 3.5, 40.5 1.5 M47 8.5 L41.5 7.5 M52 12.5 C53 6.5, 56 3.5, 60.5 1.5 M54 7.5 L58.5 6.5"
            stroke="#F2E7D0"
            strokeOpacity="0.85"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Subtle warm crimson-gold glint on lead nose */}
          <circle cx="62.2" cy="14.2" r="2.2" fill="#E53935" />
          <circle cx="62.2" cy="14.2" r="5" fill="rgba(229, 57, 53, 0.32)" />
        </g>
      </g>

      {/* Delicate Golden Reins connecting sleigh to reindeer team */}
      <g className="santa-sleigh-glide">
        <path
          d="M96 55 C135 61, 170 57, 206 49 M96 55 C150 67, 205 63, 258 56 M96 55 C175 70, 245 62, 314 48"
          stroke={`url(#${goldGradId})`}
          strokeWidth="0.95"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />

        {/* Santa & Gift Sack */}
        <g>
          {/* Gift sack behind Santa */}
          <path
            d="M34 59 C29 49, 34 37, 45 35 C54 33, 62 39, 63 51 C63 57, 58 62, 50 63 Z"
            fill="#2B1810"
            stroke="#D6B56D"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <path
            d="M42 36 C45 39, 49 39, 52 36"
            stroke="#D6B56D"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Santa Torso & Arm */}
          <path
            d="M61 62 C61 48, 68 41, 78 41 C85 41, 90 46, 91 54 L97 54.5 C98 56.5, 96 58.5, 93 58.5 L83 58 L81 63 Z"
            fill={`url(#${coatGradId})`}
          />
          {/* White fur cuff & coat trim */}
          <rect x="91.5" y="53.5" width="3.5" height="5" rx="1.5" fill="#F2E7D0" />
          <path d="M62 60 H82" stroke="#F2E7D0" strokeWidth="2.2" strokeLinecap="round" />

          {/* Santa Head & Beard */}
          <circle cx="77" cy="36.5" r="5.2" fill="#F6D5C0" />
          <path
            d="M73.5 38.5 C74 44, 79 46.5, 83 43.5 C84.5 41.5, 83.5 38.5, 81 38 Z"
            fill="#F8FAFC"
          />

          {/* Santa Hat */}
          <path
            d="M70.5 34.5 C71 27.5, 76 23.5, 83.5 24.5 C86.5 25, 88.5 27, 89.5 29.5 C87 28.8, 84.5 29.2, 83 30.8 C82.8 32.5, 82.8 33.8, 82.6 34.8 Z"
            fill="#DC2626"
          />
          <rect x="70" y="33.2" width="13.2" height="3.2" rx="1.6" fill="#F8FAFC" />
          <circle cx="89.8" cy="29.8" r="2.2" fill="#F8FAFC" />
        </g>

        {/* Ornate Sleigh Body */}
        <path
          d="M19 57 C23 55, 29 58, 36 59 L90 59 C96 59, 102 55, 107 49 C110 45.5, 115 47, 114.5 52 C113.5 62, 105 74, 92 77 L34 77 C23 77, 16 69, 15.5 61 C15.2 58.5, 17 57.5, 19 57 Z"
          fill={`url(#${sleighBodyGradId})`}
          stroke={`url(#${goldGradId})`}
          strokeWidth="1.4"
        />

        {/* Sleigh Decorative Gold Trim */}
        <path
          d="M24 64 C42 70, 74 70, 102 62"
          stroke="#D6B56D"
          strokeOpacity="0.65"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Curved Golden Runners & Struts */}
        <path
          d="M36 77 L33 87 M84 77 L87 87"
          stroke={`url(#${goldGradId})`}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M13 85 C18 89, 27 89, 35 89 L99 89 C112 89, 121 83, 123 74.5 C124 71, 121 69, 118.5 70.5 C117 71.5, 117.5 73.5, 119 74"
          stroke={`url(#${goldGradId})`}
          strokeWidth="2.3"
          strokeLinecap="round"
        />

        {/* Warm Glowing Bow Lantern */}
        <circle cx="116.5" cy="51.5" r="14" fill={`url(#${lanternGlowId})`} />
        <circle cx="116.5" cy="51.5" r="2.3" fill="#FFFBEB" />
      </g>
    </svg>
  );
};
