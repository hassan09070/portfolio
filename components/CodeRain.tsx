"use client";

import { useEffect, useRef } from "react";

// Matrix-style vertical "code rain" for the welcome screen. Canvas-based so it
// costs one paint layer; throttled to ~20fps, pauses in hidden tabs, and
// disabled entirely for prefers-reduced-motion users.

const GLYPHS = "01{}[]<>/=+*#$%&;:λΣπ0123456789";
const CELL = 16; // px per column / row step
const FPS_INTERVAL = 50; // ms → ~20fps

function hexAlpha(hex: string, alpha: number): string {
  if (/^#[0-9a-f]{6}$/i.test(hex)) {
    return (
      hex +
      Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0")
    );
  }
  return hex;
}

export default function CodeRain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue("--accent").trim() || "#5f6b00";
    const bg = styles.getPropertyValue("--bg").trim() || "#fbfbf2";

    let drops: number[] = []; // row position per column
    let speeds: number[] = [];
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(w / CELL);
      // start each column at a random height above the fold so streams
      // trickle in instead of arriving as one synced wall
      drops = Array.from({ length: cols }, () => Math.random() * (-h / CELL));
      speeds = Array.from({ length: cols }, () => 0.4 + Math.random() * 0.8);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.font = `13px ui-monospace, "JetBrains Mono", monospace`;
    };
    resize();
    window.addEventListener("resize", resize);

    const step = (t: number) => {
      raf = requestAnimationFrame(step);
      if (t - last < FPS_INTERVAL || document.hidden) return;
      last = t;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;

      // translucent wash toward the page background = fading trails
      ctx.fillStyle = hexAlpha(bg, 0.14);
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * CELL;
        if (y > -CELL) {
          const ch = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          // bright head; the wash above turns previous heads into the tail
          ctx.fillStyle = hexAlpha(accent, 0.5);
          ctx.fillText(ch, i * CELL, y);
        }
        drops[i] += speeds[i];
        if (y > h + CELL * 4 && Math.random() > 0.96) {
          drops[i] = Math.random() * -8;
          speeds[i] = 0.4 + Math.random() * 0.8;
        }
      }
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="absolute inset-0 h-full w-full opacity-45"
      style={{
        // keep the center clear so the greeting stays perfectly readable
        maskImage:
          "radial-gradient(ellipse 70% 60% at 50% 45%, transparent 30%, black 80%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 70% 60% at 50% 45%, transparent 30%, black 80%)",
      }}
    />
  );
}
