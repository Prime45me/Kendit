"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { seasonalConfig } from "@/lib/seasonal";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

// Lazy-load the Canvas fireworks bundle only when the footer triggers
const LazyFireworksCanvas = dynamic(
  () => import("./FireworksCanvas").then((mod) => mod.FireworksCanvas),
  { ssr: false }
);

export interface PageFireworksProps {
  /** Ref to the footer element (or footer sentinel) observed for bottom-of-page visibility */
  targetRef: React.RefObject<HTMLElement | null>;
}

/**
 * Route-aware IntersectionObserver controller for celebratory footer fireworks.
 * Triggers once per page visit when the footer enters the viewport, and re-arms on route change.
 */
export const PageFireworks: React.FC<PageFireworksProps> = ({ targetRef }) => {
  const pathname = usePathname();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPlaying, setIsPlaying] = useState(false);
  const triggeredRouteRef = useRef<string | null>(null);

  const isEnabled =
    seasonalConfig.enabled && seasonalConfig.fireworks && !prefersReducedMotion;

  const handleComplete = useCallback(() => {
    setIsPlaying(false);
  }, []);

  // Reset and re-arm cleanly on route navigation
  useEffect(() => {
    setIsPlaying(false);
    triggeredRouteRef.current = null;
  }, [pathname]);

  useEffect(() => {
    if (!isEnabled) {
      setIsPlaying(false);
      return;
    }

    const target = targetRef.current;
    if (!target || typeof IntersectionObserver === "undefined") {
      return;
    }

    let armTimer: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;

    // Slight delay lets Next.js finish scroll restoration on route change before observing
    armTimer = setTimeout(() => {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry?.isIntersecting) return;
          if (triggeredRouteRef.current === pathname) return;

          triggeredRouteRef.current = pathname;
          setIsPlaying(true);
          observer?.disconnect();
        },
        {
          threshold: 0.15,
        }
      );

      observer.observe(target);
    }, 150);

    return () => {
      if (armTimer) clearTimeout(armTimer);
      observer?.disconnect();
    };
  }, [isEnabled, pathname, targetRef]);

  if (!isEnabled || !isPlaying) {
    return null;
  }

  return <LazyFireworksCanvas onComplete={handleComplete} />;
};
