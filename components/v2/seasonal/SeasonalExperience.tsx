"use client";

import React, { useCallback, useEffect, useState } from "react";
import { seasonalConfig } from "@/lib/seasonal";
import { SantaLoader, SantaLoaderPhase } from "./SantaLoader";
import { Snowfall } from "./Snowfall";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type RevealPhase = "hidden" | "entering" | "visible";

const REVEAL_FALLBACK_MS = 950;

export interface SeasonalExperienceProps {
  children?: React.ReactNode;
}

/**
 * Root-level seasonal wrapper mounted once in `app/layout.tsx`.
 * Keeps global atmospheric effects (Snowfall and initial-load SantaLoader) persistent
 * across route navigation and coordinates the initial reveal fade-in of website content.
 */
export const SeasonalExperience: React.FC<SeasonalExperienceProps> = ({
  children,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const loaderFeatureEnabled = seasonalConfig.enabled && seasonalConfig.santaLoader;

  const [isLoaderActive, setIsLoaderActive] = useState(loaderFeatureEnabled);
  const [revealPhase, setRevealPhase] = useState<RevealPhase>(
    loaderFeatureEnabled ? "hidden" : "visible"
  );

  // Immediately reveal website when reduced motion is preferred
  useEffect(() => {
    if (prefersReducedMotion || !loaderFeatureEnabled) {
      setRevealPhase("visible");
    }
  }, [prefersReducedMotion, loaderFeatureEnabled]);

  // Safety timeout guarantees the reveal class always clears even if animationend is skipped
  useEffect(() => {
    if (revealPhase !== "entering") return;

    const timer = setTimeout(() => {
      setRevealPhase("visible");
    }, REVEAL_FALLBACK_MS);

    return () => clearTimeout(timer);
  }, [revealPhase]);

  const handleLoaderPhaseChange = useCallback((nextPhase: SantaLoaderPhase) => {
    if (nextPhase === "exiting") {
      setRevealPhase((curr) => (curr === "visible" ? "visible" : "entering"));
    } else if (nextPhase === "done") {
      setRevealPhase((curr) => (curr === "hidden" ? "visible" : curr));
    }
  }, []);

  const handleRevealAnimationEnd = useCallback(
    (event: React.AnimationEvent<HTMLDivElement>) => {
      if (
        event.target === event.currentTarget &&
        event.animationName === "kendits-site-reveal"
      ) {
        setRevealPhase("visible");
      }
    },
    []
  );

  if (!seasonalConfig.enabled) {
    return <>{children}</>;
  }

  const elevateSnowfall = isLoaderActive && !prefersReducedMotion;
  const revealClassName =
    prefersReducedMotion || revealPhase === "visible"
      ? undefined
      : revealPhase === "entering"
        ? "kendits-reveal-entering"
        : "kendits-reveal-hidden";

  return (
    <>
      <SantaLoader
        onActiveChange={setIsLoaderActive}
        onPhaseChange={handleLoaderPhaseChange}
      />
      <div
        className={
          elevateSnowfall ? "pointer-events-none fixed inset-0 z-[57]" : "contents"
        }
      >
        <Snowfall />
      </div>
      <div className={revealClassName} onAnimationEnd={handleRevealAnimationEnd}>
        {children}
      </div>
    </>
  );
};
