"use client";

import React, { Component, useEffect, useRef, useState } from "react";
import { seasonalConfig } from "@/lib/seasonal";
import { cn } from "@/lib/utils";
import { SantaSleighIllustration } from "./SantaSleighIllustration";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export type SantaLoaderPhase = "entering" | "waiting" | "exiting" | "done";

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  isStar: boolean;
  color: string;
}

const TRAIL_COLORS = [
  "214, 181, 109", // Champagne gold #D6B56D
  "242, 231, 208", // Warm white #F2E7D0
  "255, 255, 255", // Crisp white
];

const DESKTOP_FLIGHT_MS = 1900;
const MOBILE_FLIGHT_MS = 1600;
const EXIT_FADE_MS = 600;
const MAX_READY_WAIT_MS = 4500;
const MAX_LOADER_LIFETIME_MS = 6500;

interface SleighErrorBoundaryProps {
  onError: () => void;
  children: React.ReactNode;
}

interface SleighErrorBoundaryState {
  hasError: boolean;
}

class SleighErrorBoundary extends Component<
  SleighErrorBoundaryProps,
  SleighErrorBoundaryState
> {
  state: SleighErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SleighErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface SantaLoaderProps {
  onActiveChange?: (active: boolean) => void;
  onPhaseChange?: (phase: SantaLoaderPhase) => void;
}

/**
 * Initial-load cinematic Christmas loader featuring Santa's sleigh flying across a dark
 * midnight sky with a delicate golden and white sparkling trail.
 * Coordinates with actual document/font readiness, never replays on client route transitions,
 * and cleans up cleanly on completion or error.
 */
export const SantaLoader: React.FC<SantaLoaderProps> = ({
  onActiveChange,
  onPhaseChange,
}) => {
  const isEnabled = seasonalConfig.enabled && seasonalConfig.santaLoader;
  const prefersReducedMotion = usePrefersReducedMotion();

  const [phase, setPhase] = useState<SantaLoaderPhase>(isEnabled ? "entering" : "done");
  const [appReady, setAppReady] = useState(false);
  const [flightFinished, setFlightFinished] = useState(false);
  const [assetFailed, setAssetFailed] = useState(false);

  const sleighRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;
  const onPhaseChangeRef = useRef(onPhaseChange);
  onPhaseChangeRef.current = onPhaseChange;

  // Notify parent when loader active state or phase changes (coordinates Snowfall & page reveal)
  useEffect(() => {
    const resolvedPhase: SantaLoaderPhase =
      !isEnabled || prefersReducedMotion ? "done" : phase;
    const active = resolvedPhase !== "done";
    onActiveChangeRef.current?.(active);
    onPhaseChangeRef.current?.(resolvedPhase);
  }, [isEnabled, prefersReducedMotion, phase]);

  // Immediate bypass when disabled or reduced motion is preferred
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion) {
      setPhase("done");
    }
  }, [isEnabled, prefersReducedMotion]);

  // Coordinate with actual application readiness (window load + document.fonts.ready + strict cap)
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion) return;

    let settled = false;
    const markReady = () => {
      if (!settled) {
        settled = true;
        setAppReady(true);
      }
    };

    const readinessPromises: Promise<unknown>[] = [];

    if (document.readyState !== "complete") {
      readinessPromises.push(
        new Promise<void>((resolve) => {
          const handleLoad = () => resolve();
          window.addEventListener("load", handleLoad, { once: true });
        })
      );
    }

    if (typeof document !== "undefined" && document.fonts?.ready) {
      readinessPromises.push(document.fonts.ready.catch(() => undefined));
    }

    const safetyTimer = setTimeout(markReady, MAX_READY_WAIT_MS);

    if (readinessPromises.length === 0) {
      markReady();
    } else {
      Promise.all(readinessPromises).then(markReady, markReady);
    }

    return () => {
      settled = true;
      clearTimeout(safetyTimer);
    };
  }, [isEnabled, prefersReducedMotion]);

  // Absolute lifetime ceiling so the overlay can never become permanently stuck
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion || phase === "done") return;

    const hardStopTimer = setTimeout(() => {
      setAppReady(true);
      setFlightFinished(true);
      setPhase((current) => (current === "done" ? "done" : "exiting"));
    }, MAX_LOADER_LIFETIME_MS);

    return () => clearTimeout(hardStopTimer);
  }, [isEnabled, prefersReducedMotion, phase]);

  // Drive synchronized sleigh glide and delicate golden/white sparkle trail
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion || assetFailed) {
      if (assetFailed) setFlightFinished(true);
      return;
    }

    const sleighEl = sleighRef.current;
    if (!sleighEl) {
      setFlightFinished(true);
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    const isMobile = width < 768;
    const flightDuration = isMobile ? MOBILE_FLIGHT_MS : DESKTOP_FLIGHT_MS;

    const canvas = canvasRef.current;
    let ctx: CanvasRenderingContext2D | null = null;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    const syncCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (!canvas || !ctx) return;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    try {
      if (canvas) {
        ctx = canvas.getContext("2d");
        syncCanvasSize();
      }
    } catch {
      ctx = null;
    }

    window.addEventListener("resize", syncCanvasSize, { passive: true });

    const particles: TrailParticle[] = [];
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;
    let cancelled = false;
    let markedDone = false;

    const getSleighDimensions = () => {
      const rectWidth = sleighEl.offsetWidth || (isMobile ? 200 : 310);
      const rectHeight = sleighEl.offsetHeight || rectWidth * (112 / 360);
      return { sleighWidth: rectWidth, sleighHeight: rectHeight };
    };

    const emitParticles = (emitX: number, emitY: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const color =
          TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)];
        particles.push({
          x: emitX + (Math.random() - 0.5) * 14,
          y: emitY + (Math.random() - 0.5) * 10,
          vx: -(0.35 + Math.random() * 0.9),
          vy: (Math.random() - 0.35) * 0.45 + 0.12,
          alpha: 0.72 + Math.random() * 0.28,
          decay: 0.016 + Math.random() * 0.016,
          size: 1 + Math.random() * 1.4,
          isStar: Math.random() < 0.24,
          color,
        });
      }
    };

    const drawParticles = (dt: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha.toFixed(3)})`;
        if (p.isStar) {
          const r = p.size * 2.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - r);
          ctx.lineTo(p.x + r * 0.28, p.y - r * 0.28);
          ctx.lineTo(p.x + r, p.y);
          ctx.lineTo(p.x + r * 0.28, p.y + r * 0.28);
          ctx.lineTo(p.x, p.y + r);
          ctx.lineTo(p.x - r * 0.28, p.y + r * 0.28);
          ctx.lineTo(p.x - r, p.y);
          ctx.lineTo(p.x - r * 0.28, p.y - r * 0.28);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const frame = (now: number) => {
      if (cancelled) return;

      const dt = Math.min((now - lastTime) / 16.6667, 2.5);
      lastTime = now;

      const elapsed = now - startTime;
      const rawProgress = Math.min(elapsed / flightDuration, 1);
      // Gentle ease-in-out cubic so sleigh accelerates smoothly from left and glides off right
      const eased =
        rawProgress < 0.5
          ? 2 * rawProgress * rawProgress
          : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2;

      const { sleighWidth, sleighHeight } = getSleighDimensions();
      const startX = -sleighWidth - 28;
      const endX = width + 36;
      const currentX = startX + (endX - startX) * eased;

      const baseY = height * (isMobile ? 0.42 : 0.38) - sleighHeight * 0.5;
      const arcLift = Math.min(height * 0.08, 62);
      const currentY = baseY - Math.sin(rawProgress * Math.PI) * arcLift;
      const pitchDeg = -4.2 * Math.cos(rawProgress * Math.PI);

      sleighEl.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) rotate(${pitchDeg.toFixed(2)}deg)`;
      sleighEl.style.opacity = "1";

      if (ctx && document.visibilityState !== "hidden") {
        if (rawProgress < 0.96) {
          emitParticles(
            currentX + sleighWidth * 0.14,
            currentY + sleighHeight * 0.69,
            isMobile ? 2 : 3
          );
        }
        drawParticles(dt);
      }

      if (rawProgress >= 1 && !markedDone) {
        markedDone = true;
        setFlightFinished(true);
        setPhase((current) => (current === "entering" ? "waiting" : current));
      }

      if (!markedDone || particles.length > 0) {
        rafId = requestAnimationFrame(frame);
      } else if (ctx) {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncCanvasSize);
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
      }
    };
  }, [isEnabled, prefersReducedMotion, assetFailed]);

  // Transition cleanly to fade-out once BOTH flight has finished (or fallen back) AND app is ready
  useEffect(() => {
    if (!isEnabled || prefersReducedMotion) return;
    if (appReady && (flightFinished || assetFailed)) {
      setPhase((current) => (current === "done" ? "done" : "exiting"));
    }
  }, [isEnabled, prefersReducedMotion, appReady, flightFinished, assetFailed]);

  // Unmount overlay completely once exit transition finishes
  useEffect(() => {
    if (phase !== "exiting") return;

    const timer = setTimeout(() => {
      setPhase("done");
    }, EXIT_FADE_MS);

    return () => clearTimeout(timer);
  }, [phase]);

  if (!isEnabled || prefersReducedMotion || phase === "done") {
    return null;
  }

  const isExiting = phase === "exiting";

  return (
    <>
      <noscript>
        <style>{".santa-loader-backdrop{display:none!important}.kendits-reveal-hidden{opacity:1!important;pointer-events:auto!important}"}</style>
      </noscript>

      <div
        aria-hidden="true"
        className={cn(
          "santa-loader-backdrop fixed inset-0 z-[55] overflow-hidden bg-canvas select-none transition-opacity duration-[600ms] ease-out",
          isExiting ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
        )}
      >
        {/* Subtle midnight radial moonlight & champagne-gold horizon bloom */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 35%, rgba(214, 181, 109, 0.08) 0%, rgba(0, 238, 220, 0.04) 38%, rgba(5, 5, 5, 0.96) 76%)",
          }}
        />

        {/* Delicate golden and white sparkling particle trail */}
        {!assetFailed && (
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 block h-full w-full"
          />
        )}

        {/* Santa & Reindeer Sleigh container */}
        {!assetFailed && (
          <SleighErrorBoundary onError={() => setAssetFailed(true)}>
            <div
              ref={sleighRef}
              className="pointer-events-none absolute left-0 top-0 w-[190px] sm:w-[250px] md:w-[320px] will-change-transform"
              style={{
                opacity: 0,
                transform: "translate3d(-360px, 38vh, 0)",
                filter: "drop-shadow(0 8px 24px rgba(214, 181, 109, 0.18))",
              }}
            >
              <SantaSleighIllustration />
            </div>
          </SleighErrorBoundary>
        )}
      </div>
    </>
  );
};
