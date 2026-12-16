"use client";

import React, { useEffect, useRef } from "react";
import type { FestiveAnimationType } from "@/lib/festive";

interface FestiveCanvasProps {
  animation: FestiveAnimationType;
  enabled: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  opacity: number;
}

interface SparkleDot {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  driftY: number;
  color: string;
}

const CELEBRATION_COLORS = [
  "#2563eb", // Techinika Blue
  "#f59e0b", // Warm Gold
  "#10b981", // Emerald
  "#e11d48", // Crimson / Festive Rose
  "#38bdf8", // Sky Blue
  "#8b5cf6", // Indigo Violet
];

export const FestiveCanvas: React.FC<FestiveCanvasProps> = ({
  animation,
  enabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled || animation === "none") return;

    const motionQuery =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    if (motionQuery?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastTime = performance.now();

    // Snow state
    const flakes: Snowflake[] =
      animation === "snow"
        ? Array.from({ length: Math.min(85, Math.max(42, Math.floor(width / 18))) }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 2 + Math.random() * 3.4,
            speedY: 28 + Math.random() * 44,
            speedX: -12 + Math.random() * 24,
            opacity: 0.45 + Math.random() * 0.45,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: 1 + Math.random() * 1.5,
          }))
        : [];

    // Fireworks state
    const rockets: FireworkRocket[] = [];
    const sparks: FireworkSpark[] = [];
    let nextRocketAt = 0;

    const spawnRocket = () => {
      const startX = width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.14 + Math.random() * 0.34);
      const color =
        CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)];
      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 65,
        vy: -(460 + Math.random() * 180),
        targetY,
        color,
        trail: [],
      });
    };

    const explodeRocket = (rocket: FireworkRocket) => {
      const count = 36 + Math.floor(Math.random() * 20);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 75 + Math.random() * 195;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.65 + Math.random() * 0.55,
          color:
            Math.random() > 0.25
              ? rocket.color
              : CELEBRATION_COLORS[
                  Math.floor(Math.random() * CELEBRATION_COLORS.length)
                ],
          size: 1.8 + Math.random() * 2,
        });
      }
    };

    if (animation === "fireworks") {
      spawnRocket();
    }

    // Confetti state (Anniversary)
    const confetti: ConfettiPiece[] =
      animation === "confetti"
        ? Array.from(
            { length: Math.min(72, Math.max(36, Math.floor(width / 22))) },
            () => ({
              x: Math.random() * width,
              y: Math.random() * height - height * 0.3,
              vx: -28 + Math.random() * 56,
              vy: 55 + Math.random() * 90,
              w: 6 + Math.random() * 5,
              h: 3.5 + Math.random() * 3.5,
              rotation: Math.random() * Math.PI * 2,
              rotationSpeed: -3 + Math.random() * 6,
              color:
                CELEBRATION_COLORS[
                  Math.floor(Math.random() * CELEBRATION_COLORS.length)
                ],
              opacity: 0.65 + Math.random() * 0.3,
            }),
          )
        : [];

    // Subtle sparkles state (Lead-up)
    const sparkles: SparkleDot[] =
      animation === "sparkles"
        ? Array.from({ length: 26 }, () => ({
            x: Math.random() * width,
            y: Math.random() * Math.min(height * 0.55, 420),
            r: 1.4 + Math.random() * 2,
            phase: Math.random() * Math.PI * 2,
            speed: 1.2 + Math.random() * 1.4,
            driftY: 6 + Math.random() * 10,
            color: Math.random() > 0.5 ? "#38bdf8" : "#f59e0b",
          }))
        : [];

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (animation === "snow") {
        for (const f of flakes) {
          f.wobble += f.wobbleSpeed * dt;
          f.x += (f.speedX + Math.sin(f.wobble) * 18) * dt;
          f.y += f.speedY * dt;

          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;

          // Subtle slate halo + crisp ice-blue core so flakes stay legible over light pages
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r + 0.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(148, 163, 184, ${(f.opacity * 0.25).toFixed(3)})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 254, ${f.opacity.toFixed(3)})`;
          ctx.fill();
        }
      } else if (animation === "fireworks") {
        if (now >= nextRocketAt && rockets.length < 4) {
          spawnRocket();
          nextRocketAt = now + 750 + Math.random() * 950;
        }

        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 8) r.trail.shift();

          r.x += r.vx * dt;
          r.y += r.vy * dt;
          r.vy += 170 * dt; // mild gravity during ascent

          for (let t = 0; t < r.trail.length; t++) {
            const pt = r.trail[t];
            const ratio = (t + 1) / r.trail.length;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.5 * ratio, 0, Math.PI * 2);
            ctx.fillStyle = r.color;
            ctx.globalAlpha = ratio * 0.55;
            ctx.fill();
          }

          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = r.color;
          ctx.fill();
          ctx.globalAlpha = 1;

          if (r.y <= r.targetY || r.vy >= -40) {
            explodeRocket(r);
            rockets.splice(i, 1);
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.vx *= 0.985;
          s.vy = s.vy * 0.985 + 165 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.alpha -= s.decay * dt;

          if (s.alpha <= 0) {
            sparks.splice(i, 1);
            continue;
          }

          ctx.globalAlpha = Math.max(0, s.alpha);
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (animation === "confetti") {
        for (const c of confetti) {
          c.x += c.vx * dt + Math.sin(c.y * 0.02) * 14 * dt;
          c.y += c.vy * dt;
          c.rotation += c.rotationSpeed * dt;

          if (c.y > height + 16) {
            c.y = -16;
            c.x = Math.random() * width;
          }
          if (c.x > width + 16) c.x = -16;
          if (c.x < -16) c.x = width + 16;

          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rotation);
          ctx.globalAlpha = c.opacity;
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      } else if (animation === "sparkles") {
        for (const s of sparkles) {
          s.phase += s.speed * dt;
          s.y += s.driftY * dt;
          if (s.y > Math.min(height * 0.58, 440)) {
            s.y = -8;
            s.x = Math.random() * width;
          }
          const alpha = 0.14 + 0.24 * (0.5 + 0.5 * Math.sin(s.phase));
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [animation, enabled]);

  if (!enabled || animation === "none") return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
};
