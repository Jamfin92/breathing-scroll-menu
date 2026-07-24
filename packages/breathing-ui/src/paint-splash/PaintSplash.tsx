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
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c: PaintSplashConfig = {
      ...DEFAULT_PAINT_SPLASH,
      ...config,
      ...(reduceMotion ? { breatheAmp: 0, driftAmp: 0 } : null),
    };

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    resizeObserverRef.current = new ResizeObserver(() => {
      resize();
      if (reduceMotion) drawSplash(0);
    });
    resizeObserverRef.current.observe(canvas);

    function seededRandom(s: number) {
      const x = Math.sin(s * 9301 + 49297) * 49297;
      return x - Math.floor(x);
    }

    // Resolve the color through the canvas element so var(--bsm-splash-*)
    // references (and any CSS color) work, not just hex strings.
    canvas.style.color = color;
    const computed = getComputedStyle(canvas).color;
    const match = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(computed);
    const rgb = match
      ? { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) }
      : { r: 180, g: 30, b: 30 };

    function drawSplash(time: number) {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);
      if (!active) return;

      const breathe = Math.sin(time * 0.0015) * c.breatheAmp + 1;
      const drift = Math.sin(time * 0.001) * c.driftAmp;

      ctx.save();
      ctx.translate(w * 0.3 + drift, h * 0.5);
      ctx.scale(breathe, breathe);

      // Main splash body - aggressive, painterly shape
      ctx.beginPath();
      const numPoints = c.pointResolution;

      // Top edge - irregular, swept to the right
      for (let i = 0; i <= numPoints; i++) {
        const t = i / numPoints;
        const x = (t - 0.3) * w * 0.95;
        const baseY = -Math.sin(t * Math.PI) * h * GEO.topAmp;
        const jitter = seededRandom(seed * 100 + i * 7) * h * GEO.topJitter;
        const wave = Math.sin(time * 0.0012 + t * 5 + seed) * h * 0.015;
        const y = baseY - jitter - wave;

        if (i === 0) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, y);
        } else {
          const cpx = x - ((w * 0.95) / numPoints) * (0.3 + seededRandom(seed + i * 13) * 0.4);
          const cpy = y + seededRandom(seed + i * 19) * h * 0.08;
          ctx.quadraticCurveTo(cpx, cpy, x, y);
        }
      }

      // Rightmost point with trailing edge
      const trailX = w * 0.65 + seededRandom(seed * 37) * w * 0.1;
      ctx.lineTo(trailX, h * 0.05);

      // Bottom edge - less irregular
      for (let i = numPoints; i >= 0; i--) {
        const t = i / numPoints;
        const x = (t - 0.3) * w * 0.95;
        const baseY = Math.sin(t * Math.PI) * h * GEO.bottomAmp;
        const jitter = seededRandom(seed * 200 + i * 11) * h * GEO.bottomJitter;
        const wave = Math.sin(time * 0.001 + t * 4 + seed * 2) * h * 0.01;
        const y = baseY + jitter + wave;

        const cpx = x + ((w * 0.95) / numPoints) * (0.3 + seededRandom(seed + i * 17) * 0.3);
        const cpy = y - seededRandom(seed + i * 23) * h * 0.06;
        ctx.quadraticCurveTo(cpx, cpy, x, y);
      }

      ctx.closePath();

      // Gradient fill for more painterly look
      const gradient = ctx.createLinearGradient(-w * 0.3, 0, w * 0.5, 0);
      gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.95)`);
      gradient.addColorStop(0.5, `rgba(${Math.min(255, rgb.r + 20)}, ${Math.min(255, rgb.g + 10)}, ${Math.min(255, rgb.b + 10)}, 0.9)`);
      gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.7)`);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Splatter droplets - more aggressive
      const droplets = Math.round(c.droplets * c.intensity);
      for (let i = 0; i < droplets; i++) {
        const angle = seededRandom(seed + i * 17) * Math.PI * 2;
        const dist = seededRandom(seed + i * 23) * w * 0.45 + w * 0.15;
        const size = seededRandom(seed + i * 31) * 6 + 1.5;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist * 0.35 - h * 0.05;
        const pulse = Math.sin(time * 0.002 + i * 0.5) * 0.15 + 1;

        ctx.beginPath();
        ctx.ellipse(dx, dy, size * pulse, size * pulse * (0.6 + seededRandom(seed + i * 41) * 0.4), angle * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.min(1, (0.5 + seededRandom(seed + i * 43) * 0.5) * c.intensity)})`;
        ctx.fill();
      }

      // Thin ink splatters / spray
      const sprayClusters = Math.round(c.sprayClusters * c.intensity);
      for (let i = 0; i < sprayClusters; i++) {
        const baseAngle = seededRandom(seed + i * 53) * Math.PI * 2;
        const baseDist = seededRandom(seed + i * 59) * w * 0.3 + w * 0.2;
        for (let j = 0; j < 4; j++) {
          const dx = Math.cos(baseAngle) * baseDist + seededRandom(seed + i * 61 + j * 7) * 15;
          const dy = Math.sin(baseAngle) * baseDist * 0.4 + seededRandom(seed + i * 67 + j * 11) * 10 - h * 0.05;
          const dotSize = seededRandom(seed + i * 71 + j * 13) * 2 + 0.5;
          ctx.beginPath();
          ctx.arc(dx, dy, dotSize, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.3 + seededRandom(seed + i * 73 + j) * 0.4})`;
          ctx.fill();
        }
      }

      // Edge highlights for depth
      ctx.globalCompositeOperation = "lighter";
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = (t - 0.2) * w * 0.6;
        const y = -Math.sin(t * Math.PI) * h * 0.25 - h * 0.05;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${GEO.highlightOpacity})`;
      ctx.lineWidth = GEO.highlightWidth;
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";

      ctx.restore();
    }

    if (reduceMotion) {
      // Static frame only: the breathe/drift amplitudes are zeroed, so
      // there is nothing to animate.
      drawSplash(0);
    } else {
      const animate = () => {
        timeRef.current += 16;
        drawSplash(timeRef.current);
        animFrameRef.current = requestAnimationFrame(animate);
      };
      animate();
    }

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      resizeObserverRef.current?.disconnect();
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
