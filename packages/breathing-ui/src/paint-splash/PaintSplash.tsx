import { useEffect, useRef, type JSX } from "react";
import { DEFAULT_PAINT_SPLASH, type PaintSplashConfig } from "./config";
import "./paint-splash.css";

export interface PaintSplashProps {
  /** Ink color — any CSS color, including "var(--bsm-splash-*)" references. */
  color: string;
  /** Whether the splash is rendered + animating. */
  active: boolean;
  /** Seed for the deterministic splash shape. */
  seed?: number;
  /** Override splash density/shape. Merged over {@link DEFAULT_PAINT_SPLASH}. */
  config?: Partial<PaintSplashConfig>;
  className?: string;
}

/**
 * Fixed-shape constants kept internal — these define the splash's painterly
 * "feel". Tune them here if you want a fundamentally different silhouette;
 * everyday density/intensity tweaks belong in {@link PaintSplashConfig}.
 */
const GEO = {
  topAmp: 0.38,
  bottomAmp: 0.22,
  topJitter: 0.12,
  bottomJitter: 0.08,
  highlightOpacity: 0.08,
  highlightWidth: 2,
};

/**
 * An animated canvas paint splash rendered behind a menu label: a seeded
 * painterly body with droplets and spray that slowly "breathes" (scale pulse)
 * and drifts sideways. Fills its positioned parent; pair with an absolutely
 * positioned slot that overflows the label.
 */
export function PaintSplash({
  color,
  active,
  seed = 0,
  config,
  className,
}: PaintSplashProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const timeRef = useRef(0);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof canvas.getContext !== "function") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? Boolean(window.matchMedia("(prefers-reduced-motion: reduce)")?.matches)
        : false;
    const c: PaintSplashConfig = {
      ...DEFAULT_PAINT_SPLASH,
      ...config,
      ...(reduceMotion ? { breatheAmp: 0, driftAmp: 0 } : null),
    };

    let width = 0;
    let height = 0;
    let gradient: CanvasGradient | null = null;

    function seededRandom(s: number) {
      const x = Math.sin(s * 9301 + 49297) * 49297;
      return x - Math.floor(x);
    }

    // Resolve the color through the canvas element once per mount/color change.
    const prevColor = canvas.style.color;
    canvas.style.color = color;
    const computed = typeof getComputedStyle === "function" ? getComputedStyle(canvas).color : "";
    canvas.style.color = prevColor;
    const match = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(computed);
    const rgb = match
      ? { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) }
      : { r: 180, g: 30, b: 30 };

    // Precompute deterministic jitter, droplets, and spray geometry once per
    // seed/config instead of recalculating trig and allocating rgba() strings
    // on every animation frame.
    const numPoints = c.pointResolution;
    const topMeta = Array.from({ length: numPoints + 1 }, (_, i) => {
      const t = i / numPoints;
      return {
        t,
        sinT: Math.sin(t * Math.PI),
        jitterFactor: seededRandom(seed * 100 + i * 7) * GEO.topJitter,
        cpXFactor: (0.95 / numPoints) * (0.3 + seededRandom(seed + i * 13) * 0.4),
        cpYFactor: seededRandom(seed + i * 19) * 0.08,
      };
    });
    const trailXFactor = 0.65 + seededRandom(seed * 37) * 0.1;
    const botMeta = Array.from({ length: numPoints + 1 }, (_, i) => {
      const t = i / numPoints;
      return {
        t,
        sinT: Math.sin(t * Math.PI),
        jitterFactor: seededRandom(seed * 200 + i * 11) * GEO.bottomJitter,
        cpXFactor: (0.95 / numPoints) * (0.3 + seededRandom(seed + i * 17) * 0.3),
        cpYFactor: seededRandom(seed + i * 23) * 0.06,
      };
    });

    const dropletsCount = Math.round(c.droplets * c.intensity);
    const dropletMeta = Array.from({ length: dropletsCount }, (_, i) => {
      const angle = seededRandom(seed + i * 17) * Math.PI * 2;
      return {
        cosA: Math.cos(angle),
        sinA: Math.sin(angle),
        halfA: angle * 0.5,
        distFactor: seededRandom(seed + i * 23) * 0.45 + 0.15,
        size: seededRandom(seed + i * 31) * 6 + 1.5,
        aspect: 0.6 + seededRandom(seed + i * 41) * 0.4,
        phase: i * 0.5,
        fill: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.min(1, (0.5 + seededRandom(seed + i * 43) * 0.5) * c.intensity)})`,
      };
    });

    const sprayCount = Math.round(c.sprayClusters * c.intensity);
    const sprayMeta: Array<{
      cosA: number;
      sinA: number;
      distFactor: number;
      ox: number;
      oy: number;
      dotSize: number;
      fill: string;
    }> = [];
    for (let i = 0; i < sprayCount; i++) {
      const baseAngle = seededRandom(seed + i * 53) * Math.PI * 2;
      const cosA = Math.cos(baseAngle);
      const sinA = Math.sin(baseAngle);
      const distFactor = seededRandom(seed + i * 59) * 0.3 + 0.2;
      for (let j = 0; j < 4; j++) {
        sprayMeta.push({
          cosA,
          sinA,
          distFactor,
          ox: seededRandom(seed + i * 61 + j * 7) * 15,
          oy: seededRandom(seed + i * 67 + j * 11) * 10,
          dotSize: seededRandom(seed + i * 71 + j * 13) * 2 + 0.5,
          fill: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.3 + seededRandom(seed + i * 73 + j) * 0.4})`,
        });
      }
    }

    const highlightStroke = `rgba(255, 255, 255, ${GEO.highlightOpacity})`;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gradient = ctx.createLinearGradient(-width * 0.3, 0, width * 0.5, 0);
      gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.95)`);
      gradient.addColorStop(
        0.5,
        `rgba(${Math.min(255, rgb.r + 20)}, ${Math.min(255, rgb.g + 10)}, ${Math.min(255, rgb.b + 10)}, 0.9)`,
      );
      gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.7)`);
    }

    resize();
    if (typeof ResizeObserver !== "undefined") {
      resizeObserverRef.current = new ResizeObserver(() => {
        resize();
        if (reduceMotion) drawSplash(0);
      });
      resizeObserverRef.current.observe(canvas);
    }

    function drawSplash(time: number) {
      if (!ctx || width <= 0 || height <= 0) return;
      const w = width;
      const h = height;
      ctx.clearRect(0, 0, w, h);
      if (!active) return;

      const breathe = Math.sin(time * 0.0015) * c.breatheAmp + 1;
      const drift = Math.sin(time * 0.001) * c.driftAmp;

      ctx.save();
      ctx.translate(w * 0.3 + drift, h * 0.5);
      ctx.scale(breathe, breathe);

      ctx.beginPath();
      for (let i = 0; i <= numPoints; i++) {
        const m = topMeta[i]!;
        const x = (m.t - 0.3) * w * 0.95;
        const wave = Math.sin(time * 0.0012 + m.t * 5 + seed) * h * 0.015;
        const y = -m.sinT * h * GEO.topAmp - m.jitterFactor * h - wave;

        if (i === 0) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, y);
        } else {
          ctx.quadraticCurveTo(x - w * m.cpXFactor, y + h * m.cpYFactor, x, y);
        }
      }

      ctx.lineTo(w * trailXFactor, h * 0.05);

      for (let i = numPoints; i >= 0; i--) {
        const m = botMeta[i]!;
        const x = (m.t - 0.3) * w * 0.95;
        const wave = Math.sin(time * 0.001 + m.t * 4 + seed * 2) * h * 0.01;
        const y = m.sinT * h * GEO.bottomAmp + m.jitterFactor * h + wave;
        ctx.quadraticCurveTo(x + w * m.cpXFactor, y - h * m.cpYFactor, x, y);
      }

      ctx.closePath();
      if (gradient) {
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      for (let i = 0; i < dropletMeta.length; i++) {
        const d = dropletMeta[i]!;
        const dist = d.distFactor * w;
        const dx = d.cosA * dist;
        const dy = d.sinA * dist * 0.35 - h * 0.05;
        const pulse = Math.sin(time * 0.002 + d.phase) * 0.15 + 1;
        const rx = d.size * pulse;
        ctx.beginPath();
        ctx.ellipse(dx, dy, rx, rx * d.aspect, d.halfA, 0, Math.PI * 2);
        ctx.fillStyle = d.fill;
        ctx.fill();
      }

      for (let i = 0; i < sprayMeta.length; i++) {
        const s = sprayMeta[i]!;
        const dist = s.distFactor * w;
        const dx = s.cosA * dist + s.ox;
        const dy = s.sinA * dist * 0.4 + s.oy - h * 0.05;
        ctx.beginPath();
        ctx.arc(dx, dy, s.dotSize, 0, Math.PI * 2);
        ctx.fillStyle = s.fill;
        ctx.fill();
      }

      ctx.globalCompositeOperation = "lighter";
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = (t - 0.2) * w * 0.6;
        const y = -Math.sin(t * Math.PI) * h * 0.25 - h * 0.05;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = highlightStroke;
      ctx.lineWidth = GEO.highlightWidth;
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";

      ctx.restore();
    }

    if (reduceMotion || typeof requestAnimationFrame !== "function") {
      drawSplash(0);
      return () => {
        resizeObserverRef.current?.disconnect();
        resizeObserverRef.current = null;
      };
    }

    const animate = () => {
      timeRef.current += 16;
      drawSplash(timeRef.current);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = 0;
      } else if (animFrameRef.current === 0) {
        animFrameRef.current = requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    animate();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      resizeObserverRef.current?.disconnect();
      resizeObserverRef.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [color, active, seed, config]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={["bsm-paint-splash", className ?? ""].filter(Boolean).join(" ")}
    />
  );
}
