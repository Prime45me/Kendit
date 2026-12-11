"use client";

import React from "react";
import { seasonalConfig } from "@/lib/seasonal";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type BulbColorKey = "red" | "green" | "yellow" | "blue";

interface BulbPalette {
  glass: string;
  core: string;
  glow: string;
}

const BULB_PALETTE: Record<BulbColorKey, BulbPalette> = {
  red: {
    glass: "#E53935",
    core: "#FF9E9B",
    glow: "rgba(229, 57, 53, 0.55)",
  },
  green: {
    glass: "#22C55E",
    core: "#A7F3D0",
    glow: "rgba(34, 197, 94, 0.5)",
  },
  yellow: {
    glass: "#FBBF24",
    core: "#FEF3C7",
    glow: "rgba(251, 191, 36, 0.55)",
  },
  blue: {
    glass: "#38BDF8",
    core: "#E0F2FE",
    glow: "rgba(56, 189, 248, 0.52)",
  },
};

interface SwagSegment {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  yc: number;
}

// ViewBox width 1600 x height 24 — slightly irregular swags for an organic hanging wire
const SWAGS: SwagSegment[] = [
  { x0: 0, x1: 200, y0: 1.2, y1: 1.5, yc: 9.5 },
  { x0: 200, x1: 410, y0: 1.5, y1: 1.1, yc: 12.0 },
  { x0: 410, x1: 605, y0: 1.1, y1: 1.6, yc: 8.8 },
  { x0: 605, x1: 815, y0: 1.6, y1: 1.0, yc: 11.4 },
  { x0: 815, x1: 1010, y0: 1.0, y1: 1.7, yc: 9.2 },
  { x0: 1010, x1: 1220, y0: 1.7, y1: 1.1, yc: 12.2 },
  { x0: 1220, x1: 1410, y0: 1.1, y1: 1.5, yc: 8.6 },
  { x0: 1410, x1: 1600, y0: 1.5, y1: 1.2, yc: 10.6 },
];

const WIRE_PATH = SWAGS.map((seg, idx) => {
  const xc = (seg.x0 + seg.x1) / 2;
  const move = idx === 0 ? `M ${seg.x0} ${seg.y0} ` : "";
  return `${move}Q ${xc} ${seg.yc} ${seg.x1} ${seg.y1}`;
}).join(" ");

function getWireYAtX(x: number): number {
  const seg = SWAGS.find((s) => x >= s.x0 && x <= s.x1) ?? SWAGS[SWAGS.length - 1];
  const t = (x - seg.x0) / (seg.x1 - seg.x0);
  const omt = 1 - t;
  return omt * omt * seg.y0 + 2 * omt * t * seg.yc + t * t * seg.y1;
}

interface BulbSpec {
  x: number;
  color: BulbColorKey;
  duration: number;
  delay: number;
  baseOpacity: number;
  desktopOnly: boolean;
}

const BULB_DEFINITIONS: Array<{
  x: number;
  color: BulbColorKey;
  duration: number;
  delay: number;
  baseOpacity: number;
}> = [
  { x: 46, color: "red", duration: 3.4, delay: -0.4, baseOpacity: 0.92 },
  { x: 118, color: "yellow", duration: 4.1, delay: -1.7, baseOpacity: 0.88 },
  { x: 196, color: "green", duration: 3.1, delay: -2.5, baseOpacity: 0.9 },
  { x: 274, color: "blue", duration: 4.5, delay: -0.9, baseOpacity: 0.86 },
  { x: 356, color: "red", duration: 3.7, delay: -3.1, baseOpacity: 0.94 },
  { x: 438, color: "yellow", duration: 2.9, delay: -1.2, baseOpacity: 0.9 },
  { x: 516, color: "green", duration: 4.3, delay: -2.8, baseOpacity: 0.85 },
  { x: 598, color: "blue", duration: 3.5, delay: -0.6, baseOpacity: 0.92 },
  { x: 678, color: "red", duration: 4.7, delay: -3.6, baseOpacity: 0.88 },
  { x: 758, color: "yellow", duration: 3.2, delay: -1.9, baseOpacity: 0.92 },
  { x: 840, color: "green", duration: 3.9, delay: -0.3, baseOpacity: 0.9 },
  { x: 922, color: "blue", duration: 4.4, delay: -2.2, baseOpacity: 0.86 },
  { x: 1002, color: "red", duration: 3.0, delay: -1.1, baseOpacity: 0.94 },
  { x: 1084, color: "yellow", duration: 4.6, delay: -3.3, baseOpacity: 0.88 },
  { x: 1164, color: "green", duration: 3.6, delay: -0.8, baseOpacity: 0.9 },
  { x: 1244, color: "blue", duration: 4.0, delay: -2.4, baseOpacity: 0.86 },
  { x: 1326, color: "red", duration: 3.3, delay: -1.5, baseOpacity: 0.92 },
  { x: 1404, color: "yellow", duration: 4.8, delay: -3.8, baseOpacity: 0.88 },
  { x: 1482, color: "green", duration: 3.5, delay: -2.0, baseOpacity: 0.9 },
  { x: 1554, color: "blue", duration: 4.2, delay: -0.7, baseOpacity: 0.87 },
];

const BULBS: BulbSpec[] = BULB_DEFINITIONS.map((bulb, index) => ({
  ...bulb,
  desktopOnly: index % 2 === 1,
}));

/**
 * Lightweight SVG + CSS string of festive bulbs pinned to the upper edge of the navbar.
 * Uses `pointer-events: none` and compact vertical clearance so navigation items remain unobstructed.
 */
export const ChristmasLights: React.FC = () => {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (!seasonalConfig.enabled || !seasonalConfig.christmasLights) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-7 overflow-visible select-none"
    >
      {/* Thin, gently sagging festive wire */}
      <svg
        viewBox="0 0 1600 24"
        preserveAspectRatio="none"
        className="block h-6 w-full"
      >
        <path
          d={WIRE_PATH}
          fill="none"
          stroke="rgba(220, 230, 224, 0.22)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>

      {/* Individual hanging bulbs aligned to the wire curve */}
      {BULBS.map((bulb, index) => {
        const palette = BULB_PALETTE[bulb.color];
        const leftPercent = (bulb.x / 1600) * 100;
        const topPx = getWireYAtX(bulb.x);

        return (
          <span
            key={index}
            className={bulb.desktopOnly ? "hidden md:block" : "block"}
            style={{
              position: "absolute",
              left: `${leftPercent}%`,
              top: `${topPx.toFixed(2)}px`,
              transform: "translateX(-50%)",
            }}
          >
            {/* Tiny dark socket connecting bulb to wire */}
            <span
              className="mx-auto block h-[2.5px] w-[4px] rounded-t-[1px] bg-[#242A26]"
            />
            {/* Glowing miniature bulb */}
            <span
              className={prefersReducedMotion ? "block" : "christmas-bulb-twinkle block"}
              style={{
                width: "5px",
                height: "7.5px",
                borderRadius: "45% 45% 55% 55% / 35% 35% 65% 65%",
                background: `radial-gradient(circle at 42% 35%, ${palette.core} 0%, ${palette.glass} 68%)`,
                boxShadow: `0 0 6px 1px ${palette.glow}, 0 2px 10px ${palette.glow}`,
                opacity: bulb.baseOpacity,
                animationDuration: prefersReducedMotion ? undefined : `${bulb.duration}s`,
                animationDelay: prefersReducedMotion ? undefined : `${bulb.delay}s`,
              }}
            />
          </span>
        );
      })}
    </div>
  );
};
