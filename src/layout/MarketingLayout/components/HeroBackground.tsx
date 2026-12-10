import React, { useEffect, useRef } from "react";

const CELL = 40;
const LENS_RADIUS = 190;
const LENS_PULL = 0.16;
const FOLLOW = 0.14;
const RIPPLE_SPEED = 0.9;
const RIPPLE_WIDTH = 46;
const RIPPLE_PUSH = 9;
const RIPPLE_LIFE = 1700;
const ALPHA_BUCKETS = 10;

type Ripple = { x: number; y: number; start: number };

export const HeroBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!container || !canvas || !ctx) return;

    const interactive =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let glow = new Float32Array(0);
    const target = { x: 0, y: 0, active: 0 };
    const cursor = { x: 0, y: 0, strength: 0 };
    const ripples: Ripple[] = [];
    let frame = 0;
    let visible = true;
    let running = false;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / CELL) + 2;
      rows = Math.ceil(height / CELL) + 2;
      xs = new Float32Array(cols * rows);
      ys = new Float32Array(cols * rows);
      glow = new Float32Array(cols * rows);
      if (!cursor.strength) {
        cursor.x = target.x = width / 2;
        cursor.y = target.y = height * 0.36;
      }
      draw(performance.now());
    };

    const draw = (now: number) => {
      const color = container.isConnected ? getComputedStyle(container).color : "";
      ctx.clearRect(0, 0, width, height);
      if (!color) return;

      for (let r = ripples.length - 1; r >= 0; r--) {
        if (now - ripples[r].start > RIPPLE_LIFE) ripples.splice(r, 1);
      }

      const lensR2 = LENS_RADIUS * LENS_RADIUS;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const bx = (i - 1) * CELL;
          const by = (j - 1) * CELL;
          let x = bx;
          let y = by;
          let g = 0;

          if (cursor.strength > 0.001) {
            const dx = cursor.x - bx;
            const dy = cursor.y - by;
            const f = Math.exp(-(dx * dx + dy * dy) / lensR2) * cursor.strength;
            x += dx * f * LENS_PULL;
            y += dy * f * LENS_PULL;
            g += f;
          }

          for (const rp of ripples) {
            const age = now - rp.start;
            const radius = age * RIPPLE_SPEED;
            const dx = bx - rp.x;
            const dy = by - rp.y;
            const d = Math.sqrt(dx * dx + dy * dy) || 1;
            const band = (d - radius) / RIPPLE_WIDTH;
            const w = Math.exp(-band * band) * (1 - age / RIPPLE_LIFE);
            if (w > 0.01) {
              x += (dx / d) * w * RIPPLE_PUSH;
              y += (dy / d) * w * RIPPLE_PUSH;
              g += w * 0.9;
            }
          }

          xs[k] = x;
          ys[k] = y;
          glow[k] = Math.min(g, 1);
        }
      }

      const paths: Path2D[] = Array.from({ length: ALPHA_BUCKETS }, () => new Path2D());
      const segment = (a: number, b: number) => {
        const level = Math.min(
          ALPHA_BUCKETS - 1,
          Math.floor(((glow[a] + glow[b]) / 2) * ALPHA_BUCKETS),
        );
        paths[level].moveTo(xs[a], ys[a]);
        paths[level].lineTo(xs[b], ys[b]);
      };
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          if (i + 1 < cols) segment(k, k + 1);
          if (j + 1 < rows) segment(k, k + cols);
        }
      }

      ctx.strokeStyle = color;
      for (let level = 0; level < ALPHA_BUCKETS; level++) {
        const t = level / (ALPHA_BUCKETS - 1);
        ctx.globalAlpha = 0.1 + t * 0.42;
        ctx.lineWidth = 0.75 + t * 0.5;
        ctx.stroke(paths[level]);
      }

      ctx.fillStyle = color;
      for (let k = 0; k < xs.length; k++) {
        const g = glow[k];
        ctx.globalAlpha = 0.22 + g * 0.78;
        const size = 1 + g * 1.8;
        ctx.beginPath();
        ctx.arc(xs[k], ys[k], size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (cursor.strength > 0.001) {
        const halo = ctx.createRadialGradient(cursor.x, cursor.y, 0, cursor.x, cursor.y, LENS_RADIUS * 1.4);
        halo.addColorStop(0, color);
        halo.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.07 * cursor.strength;
        ctx.fillStyle = halo;
        ctx.fillRect(cursor.x - LENS_RADIUS * 1.4, cursor.y - LENS_RADIUS * 1.4, LENS_RADIUS * 2.8, LENS_RADIUS * 2.8);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      cursor.x += (target.x - cursor.x) * FOLLOW;
      cursor.y += (target.y - cursor.y) * FOLLOW;
      cursor.strength += (target.active - cursor.strength) * 0.08;
      draw(now);

      const settled =
        Math.abs(target.x - cursor.x) < 0.3 &&
        Math.abs(target.y - cursor.y) < 0.3 &&
        Math.abs(target.active - cursor.strength) < 0.002;
      if (visible && (!settled || ripples.length > 0)) {
        frame = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (running || !visible) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      target.x = x;
      target.y = y;
      target.active = inside ? 1 : 0;
      wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      ripples.push({ x, y, start: performance.now() });
      if (ripples.length > 4) ripples.shift();
      wake();
    };

    const onLeave = () => {
      target.active = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    visibilityObserver.observe(container);

    const themeObserver = new MutationObserver(() => draw(performance.now()));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    resize();

    if (interactive) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      ripples.push({ x: width / 2, y: height * 0.36, start: performance.now() + 250 });
      wake();
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0 select-none text-ui-text"
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
};

export default HeroBackground;
