"use client";

import React, { useEffect, useRef } from "react";

export interface FireworksCanvasProps {
  onComplete: () => void;
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

// Curated Kendits + Festive Palette (Champagne Gold, Warm White, Teal/Cyan, Purple, plus subtle Red & Green)
const PALETTE: Array<{ color: RgbColor; weight: number }> = [
  { color: { r: 214, g: 181, b: 109 }, weight: 28 }, // Champagne gold #D6B56D
  { color: { r: 242, g: 231, b: 208 }, weight: 24 }, // Warm white #F2E7D0
  { color: { r: 0, g: 238, b: 220 }, weight: 20 },   // Teal/cyan #00EEDC
  { color: { r: 125, g: 21, b: 137 }, weight: 12 },  // Kendits purple #7D1589
  { color: { r: 225, g: 45, b: 57 }, weight: 8 },    // Festive red
  { color: { r: 16, g: 185, b: 129 }, weight: 8 },   // Festive green
];

const TOTAL_WEIGHT = PALETTE.reduce((sum, entry) => sum + entry.weight, 0);

function pickWeightedColor(): RgbColor {
  let roll = Math.random() * TOTAL_WEIGHT;
  for (const entry of PALETTE) {
    roll -= entry.weight;
    if (roll <= 0) return entry.color;
  }
  return PALETTE[0].color;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: RgbColor;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  twinkle: boolean;
  color: RgbColor;
}

interface ShotPlan {
  delayMs: number;
  launchXNorm: number;
  targetXNorm: number;
  targetYNorm: number;
  color: RgbColor;
}

/**
 * Lightweight, lazy-loaded Canvas fireworks sequence tailored to Kendits V2.
 * Launches a finite choreographed sequence into upper/side negative-space pockets,
 * then cleans up the animation loop and invokes `onComplete`.
 */
export const FireworksCanvas: React.FC<FireworksCanvasProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onCompleteRef.current();
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    const isMobile = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    // Aim bursts into upper/outer negative-space pockets away from centered footer CTAs & copy
    const desktopPlans: ShotPlan[] = [
      { delayMs: 0, launchXNorm: 0.16, targetXNorm: 0.18, targetYNorm: 0.24, color: { r: 214, g: 181, b: 109 } },
      { delayMs: 420, launchXNorm: 0.84, targetXNorm: 0.82, targetYNorm: 0.21, color: { r: 0, g: 238, b: 220 } },
      { delayMs: 920, launchXNorm: 0.34, targetXNorm: 0.31, targetYNorm: 0.16, color: { r: 242, g: 231, b: 208 } },
      { delayMs: 1450, launchXNorm: 0.68, targetXNorm: 0.72, targetYNorm: 0.27, color: { r: 125, g: 21, b: 137 } },
      { delayMs: 2050, launchXNorm: 0.22, targetXNorm: 0.24, targetYNorm: 0.19, color: { r: 225, g: 45, b: 57 } },
      { delayMs: 2550, launchXNorm: 0.79, targetXNorm: 0.77, targetYNorm: 0.17, color: { r: 214, g: 181, b: 109 } },
    ];

    const mobilePlans: ShotPlan[] = [
      { delayMs: 0, launchXNorm: 0.2, targetXNorm: 0.22, targetYNorm: 0.2, color: { r: 214, g: 181, b: 109 } },
      { delayMs: 550, launchXNorm: 0.8, targetXNorm: 0.78, targetYNorm: 0.18, color: { r: 0, g: 238, b: 220 } },
      { delayMs: 1250, launchXNorm: 0.3, targetXNorm: 0.34, targetYNorm: 0.15, color: { r: 242, g: 231, b: 208 } },
      { delayMs: 1950, launchXNorm: 0.72, targetXNorm: 0.68, targetYNorm: 0.22, color: { r: 16, g: 185, b: 129 } },
    ];

    const plans = isMobile ? mobilePlans : desktopPlans;
    let remainingLaunches = plans.length;
    let cancelled = false;
    let rafId = 0;

    const spawnRocket = (plan: ShotPlan) => {
      if (cancelled || document.visibilityState === "hidden") {
        remainingLaunches = Math.max(0, remainingLaunches - 1);
        return;
      }

      const startX = width * plan.launchXNorm + (Math.random() - 0.5) * 28;
      const startY = height * 0.92;
      const targetX = width * plan.targetXNorm + (Math.random() - 0.5) * 32;
      const targetY = height * plan.targetYNorm + (Math.random() - 0.5) * 24;

      const travelFrames = isMobile ? 32 : 36;
      const vx = (targetX - startX) / travelFrames;
      const vy = (targetY - startY) / travelFrames;

      rockets.push({
        x: startX,
        y: startY,
        vx,
        vy,
        targetY,
        color: plan.color,
        trail: [],
      });

      remainingLaunches = Math.max(0, remainingLaunches - 1);
    };

    const explode = (x: number, y: number, primaryColor: RgbColor) => {
      const particleCount = isMobile ? 34 : 52;
      const secondaryColor = pickWeightedColor();
      const maxSpeed = isMobile ? 3.4 : 4.6;

      for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.24;
        const speed = (0.38 + Math.random() * 0.62) * maxSpeed;
        const usePrimary = Math.random() < 0.72;

        sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
          decay: 0.011 + Math.random() * 0.011,
          size: 1.1 + Math.random() * 1.1,
          twinkle: Math.random() < 0.35,
          color: usePrimary ? primaryColor : secondaryColor,
        });
      }
    };

    plans.forEach((plan) => {
      const timer = setTimeout(() => spawnRocket(plan), plan.delayMs);
      timers.push(timer);
    });

    let lastTime = performance.now();

    const frame = (now: number) => {
      if (cancelled) return;

      const dt = Math.min((now - lastTime) / 16.6667, 2.5);
      lastTime = now;

      if (document.visibilityState === "hidden") {
        // Skip heavy rendering while tab is hidden and finish gracefully once launches expire
        if (remainingLaunches === 0 && rockets.length === 0 && sparks.length === 0) {
          onCompleteRef.current();
          return;
        }
        rafId = requestAnimationFrame(frame);
        return;
      }

      // Softly fade previous frame trails using destination-out so the underlying page stays transparent
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      // Update & draw ascending rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 6) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.03 * dt;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let t = 1; t < r.trail.length; t++) {
            ctx.lineTo(r.trail[t].x, r.trail[t].y);
          }
          ctx.strokeStyle = `rgba(${r.color.r}, ${r.color.g}, ${r.color.b}, 0.55)`;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        if (r.y <= r.targetY || r.vy >= -0.4) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update & draw explosion sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;

        const drag = Math.pow(0.962, dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 0.055 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= s.decay * dt;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flickerAlpha = s.twinkle ? s.alpha * (0.55 + Math.random() * 0.45) : s.alpha;
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = `rgba(${s.color.r}, ${s.color.g}, ${s.color.b}, ${flickerAlpha.toFixed(3)})`;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      if (remainingLaunches === 0 && rockets.length === 0 && sparks.length === 0) {
        ctx.clearRect(0, 0, width, height);
        onCompleteRef.current();
        return;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      timers.forEach((timer) => clearTimeout(timer));
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};
