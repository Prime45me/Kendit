"use client";

import React, { useEffect, useState } from "react";
import ReactSnowfall from "react-snowfall";
import { seasonalConfig } from "@/lib/seasonal";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const MOBILE_BREAKPOINT = 768;

/**
 * Single global snowfall overlay powered by `react-snowfall`.
 * Mounted once at the root layout level so snowflakes persist seamlessly across route transitions.
 */
export const Snowfall: React.FC = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isMounted, setIsMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);

  useEffect(() => {
    setIsMounted(true);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const syncViewport = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncViewport, 150);
    };

    const handleVisibilityChange = () => {
      setIsPageVisible(document.visibilityState !== "hidden");
    };

    syncViewport();
    handleVisibilityChange();

    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  if (
    !seasonalConfig.enabled ||
    !seasonalConfig.snowfall ||
    !isMounted ||
    prefersReducedMotion ||
    !isPageVisible
  ) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden select-none"
    >
      <ReactSnowfall
        color="rgba(255, 255, 255, 0.44)"
        snowflakeCount={isMobile ? 22 : 48}
        radius={[0.75, 2.15]}
        speed={[0.35, 0.95]}
        wind={[-0.25, 0.42]}
        changeFrequency={240}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
