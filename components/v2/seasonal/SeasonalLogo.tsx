import React, { useId } from "react";
import { seasonalConfig } from "@/lib/seasonal";
import { cn } from "@/lib/utils";

export interface SeasonalLogoProps {
  children: React.ReactNode;
  className?: string;
  hatClassName?: string;
}

/**
 * Reusable seasonal wrapper around the existing Kendits wordmark.
 * Renders the unmodified logo asset/typography and layers a proportional SVG Santa hat
 * over the upper-left corner of the wordmark when enabled.
 */
export const SeasonalLogo: React.FC<SeasonalLogoProps> = ({
  children,
  className,
  hatClassName,
}) => {
  const uid = useId();
  const showHat = seasonalConfig.enabled && seasonalConfig.santaHat;

  if (!showHat) {
    return <>{children}</>;
  }

  const redGradId = `kendits-santa-hat-red-${uid}`;
  const furGradId = `kendits-santa-hat-fur-${uid}`;

  return (
    <span className={cn("relative inline-flex items-center", className)}>
      <svg
        aria-hidden="true"
        viewBox="0 0 40 32"
        fill="none"
        className={cn(
          "pointer-events-none select-none absolute -top-[0.46em] -left-[0.28em] z-10 h-[0.82em] w-[1.02em] -rotate-[14deg] drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]",
          hatClassName
        )}
      >
        <defs>
          <linearGradient id={redGradId} x1="6" y1="4" x2="28" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E12D39" />
            <stop offset="65%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#88131B" />
          </linearGradient>
          <linearGradient id={furGradId} x1="4" y1="20" x2="28" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>

        {/* Red felt crown sloping naturally down toward the right pom-pom */}
        <path
          d="M5.5 21.5C6.5 12 13 5.2 22.8 5.2C27.5 5.2 31.2 7.8 33.4 12.2C30.4 11.4 27.6 12.2 25.4 14.2C25.2 16.5 25.5 19 26.2 21.5H5.5Z"
          fill={`url(#${redGradId})`}
        />
        {/* Soft fabric fold highlight */}
        <path
          d="M9.5 19.5C10.8 12.6 15.6 8.2 21.8 7.8"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Fluffy white brim */}
        <rect
          x="3.5"
          y="19.8"
          width="24.5"
          height="6.4"
          rx="3.2"
          fill={`url(#${furGradId})`}
        />

        {/* White pom-pom at tip */}
        <circle cx="34.2" cy="12.8" r="3.4" fill={`url(#${furGradId})`} />
      </svg>
      {children}
    </span>
  );
};
