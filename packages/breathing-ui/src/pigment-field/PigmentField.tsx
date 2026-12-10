import { useEffect, useRef, useState, type JSX } from "react";
import { hashText } from "../breathing-text/jitter";
import { DEFAULT_PIGMENT_FIELD, type PigmentFieldConfig } from "./config";
import {
  createField,
  pushWheel,
  renderField,
  seedEquilibrium,
  setFocus,
  stampPulse,
  stepField,
  type FieldState,
  type Rgb,
} from "./field";
import "./pigment-field.css";

export interface PigmentFieldProps {
  /** Dye colour injected on each `pulse`. Any CSS colour, incl. var(--bsm-splash-*). */
  accent: string;
  /** Ambient pigment colour. Defaults to `var(--bsm-blood)`. */
  base?: string;
  /** Change this value to inject a dye burst — pass the selected item's id. */
  pulse?: string | number;
  /**
   * Height of the accent band, 0 (top) to 1 (bottom). Point it at whatever is
   * currently in focus — the selected menu item, a section heading — so the
   * accent colour sits behind that content instead of floating on its own.
   * The band glides between values. Defaults to the middle.
   */
  focus?: number;
  /**
   * Clip to `--bsm-wash-clip`, the torn silhouette `GrungeBackdrop` uses for
   * its crimson wash. Use this when the field sits in that backdrop's slot:
   * the two share one hard edge and read as a single mass of paint, and no
   * pigment can stray into the dark half of the frame.
   */
  maskToWash?: boolean;
  /** Seed for the noise lattice, so the churn is reproducible. */
  seed?: number;
  /**
   * Simulation overrides, merged over {@link DEFAULT_PIGMENT_FIELD}. Read live
   * every frame — changing it retunes the running field rather than restarting
   * it, so an inline object literal is safe here (unlike `PaintSplash`).
   * `cols`/`rows` are the exception: they are read once when the field is
   * allocated.
   */
  config?: Partial<PigmentFieldConfig>;
  className?: string;
}

/** Fixed simulation timestep, seconds. */
const STEP = 1 / 60;
/** Max steps per frame — caps catch-up after a backgrounded tab. */
const MAX_STEPS = 4;
/** Steps run after analytical equilibrium seeding so filaments form on frame 1. */
const WARMUP_STEPS = 24;
/** Seconds for the painted colours to reach a new `accent`/`base`. */
const COLOR_EASE = 0.3;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return Boolean(window.matchMedia("(prefers-reduced-motion: reduce)")?.matches);
}

function parseHexRgb(hex: string): Rgb | null {
  const s = hex.trim();
  if (s.length === 7 && s[0] === "#") {
    const v = Number.parseInt(s.slice(1), 16);
    if (!Number.isNaN(v)) return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
  }
  return null;
}

/**
 * Resolve any CSS colour — including `var(--bsm-*)` references — to RGB,
 * caching lookups so selection changes never force repeated style recalcs.
 */
function resolveRgb(
  el: HTMLElement,
  color: string,
  fallback: Rgb,
  cache: Map<string, Rgb>,
): Rgb {
  const cached = cache.get(color);
  if (cached) return cached;

  let resolved = parseHexRgb(color);
  if (!resolved && typeof getComputedStyle === "function") {
    const varMatch = /^var\(\s*(--[^,)\s]+)\s*(?:,\s*([^)]+))?\)$/.exec(color.trim());
    if (varMatch) {
      const tokenVal = getComputedStyle(el).getPropertyValue(varMatch[1]!).trim();
      resolved = parseHexRgb(tokenVal);
    }
  }
  if (!resolved) {
    if (typeof getComputedStyle === "function") {
      const prev = el.style.color;
      el.style.color = color;
      const computed = getComputedStyle(el).color;
      el.style.color = prev;
      const match = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(computed);
      resolved = match
        ? { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) }
        : fallback;
    } else {
      resolved = fallback;
    }
  }

  cache.set(color, resolved);
  return resolved;
}

/**
 * A full-bleed canvas of drifting pigment: a coarse advection field, upscaled
 * to fill its positioned parent. It churns continuously on its own, swirls in
 * the direction of each wheel notch, and blooms into `accent` whenever `pulse`
 * changes.
 *
 * Drop it inside a positioned parent (e.g. `GrungeBackdrop`'s slot). It is
 * decorative — `aria-hidden`, no pointer events.
 */
export function PigmentField({
  accent,
  base = "var(--bsm-blood)",
  pulse,
  focus = 0.5,
  maskToWash = false,
  seed = 0x9e1b24,
  config,
  className,
}: PigmentFieldProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Live prop mirrors — read inside the loop so changing them retunes the
  // running simulation instead of tearing it down and losing all its state.
  const configRef = useRef<Partial<PigmentFieldConfig> | undefined>(config);
  const accentRef = useRef(accent);
  const baseRef = useRef(base);
  const focusRef = useRef(focus);
  // What the field paints with right now, and what it is heading toward. The
  // standing accent band covers a lot of cells, so swapping the colour outright
  // flips all of them in one frame; easing lets the new colour bleed in.
  const colorsRef = useRef<{ base: Rgb; accent: Rgb } | null>(null);
  const targetColorsRef = useRef<{ base: Rgb; accent: Rgb } | null>(null);
  const colorCacheRef = useRef<Map<string, Rgb>>(new Map());
  const pendingPulseRef = useRef(false);

  configRef.current = config;
  focusRef.current = focus;

  const [reduceMotion, setReduceMotion] = useState(prefersReducedMotion);

  // Track the OS preference live: PaintSplash reads it once at setup, so a
  // mid-session toggle does nothing there until remount. This one reacts.
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    setReduceMotion(Boolean(mq.matches));
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
  }, []);

  // Re-resolve colours whenever they change; the loop eases colorsRef toward
  // whatever this leaves in targetColorsRef.
  useEffect(() => {
    accentRef.current = accent;
    baseRef.current = base;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cache = colorCacheRef.current;
    targetColorsRef.current = {
      base: resolveRgb(canvas, base, { r: 158, g: 27, b: 36 }, cache),
      accent: resolveRgb(canvas, accent, { r: 212, g: 20, b: 140 }, cache),
    };
    // nothing on screen yet — start there rather than easing up from black
    if (!colorsRef.current) {
      colorsRef.current = {
        base: { ...targetColorsRef.current.base },
        accent: { ...targetColorsRef.current.accent },
      };
    }
  }, [accent, base]);

  // Queue an accent burst on selection change. Skips the initial mount — the
  // warm-up already stamps one.
  const firstPulse = useRef(true);
  useEffect(() => {
    if (firstPulse.current) {
      firstPulse.current = false;
      return;
    }
    pendingPulseRef.current = true;
  }, [pulse]);

  const cols = config?.cols ?? DEFAULT_PIGMENT_FIELD.cols;
  const rows = config?.rows ?? DEFAULT_PIGMENT_FIELD.rows;

  // Under reduced motion the loop never runs, so colour and focus changes would
  // leave a stale frame on screen forever. Fold them into the effect key in
  // that mode only — rebuilding a static field costs one warm-up per selection,
  // and it stays empty in the animated path where the refs are read live.
  const staticKey = reduceMotion ? `${base}|${accent}|${focus}` : "";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof canvas.getContext !== "function") return;
    const ctx = canvas.getContext("2d");
    if (!ctx || typeof ctx.createImageData !== "function" || typeof ctx.putImageData !== "function") {
      return;
    }

    let cachedSrcCfg: Partial<PigmentFieldConfig> | undefined = Symbol() as unknown as undefined;
    let cachedCfg: PigmentFieldConfig = { ...DEFAULT_PIGMENT_FIELD, cols, rows };
    const readConfig = (): PigmentFieldConfig => {
      if (configRef.current !== cachedSrcCfg) {
        cachedSrcCfg = configRef.current;
        cachedCfg = {
          ...DEFAULT_PIGMENT_FIELD,
          ...cachedSrcCfg,
          cols,
          rows,
        };
      }
      return cachedCfg;
    };

    const cache = colorCacheRef.current;
    cache.clear();
    const resolved = {
      base: resolveRgb(canvas, baseRef.current, { r: 158, g: 27, b: 36 }, cache),
      accent: resolveRgb(canvas, accentRef.current, { r: 212, g: 20, b: 140 }, cache),
    };
    targetColorsRef.current = resolved;
    colorsRef.current = { base: { ...resolved.base }, accent: { ...resolved.accent } };

    const field: FieldState = createField(cols, rows, hashText(String(seed)));

    // Keep the backing buffer at native simulation resolution (cols x rows).
    // CSS width/height 100% upscales this small texture on the compositor,
    // avoiding a full-viewport 2D canvas resample and upload every frame.
    canvas.width = cols;
    canvas.height = rows;
    const image = ctx.createImageData(cols, rows);

    function paint() {
      if (!ctx) return;
      const cfg = readConfig();
      const colors = colorsRef.current;
      if (!colors) return;
      renderField(field, cfg, image, colors.base, colors.accent);
      ctx.putImageData(image, 0, 0);
    }

    // Seed steady-state density and run a short warmup so the field opens
    // already swirling without blocking first paint.
    const warmCfg = readConfig();
    setFocus(field, focusRef.current);
    field.focus = field.focusTarget;
    seedEquilibrium(field, warmCfg);
    stampPulse(field, warmCfg);
    for (let i = 0; i < WARMUP_STEPS; i++) stepField(field, warmCfg, STEP);
    paint();

    if (reduceMotion || typeof requestAnimationFrame !== "function") {
      // Static frame only — no loop, no wheel reactivity.
      return;
    }

    const onWheel = (e: WheelEvent) => pushWheel(field, e.deltaY, readConfig());
    window.addEventListener("wheel", onWheel, { passive: true });

    let frame = 0;
    let last = performance.now();
    let acc = 0;

    function easeColors(dt: number) {
      const cur = colorsRef.current;
      const tgt = targetColorsRef.current;
      if (!cur || !tgt) return;
      const k = Math.min(1, dt / COLOR_EASE);
      cur.base.r += (tgt.base.r - cur.base.r) * k;
      cur.base.g += (tgt.base.g - cur.base.g) * k;
      cur.base.b += (tgt.base.b - cur.base.b) * k;
      cur.accent.r += (tgt.accent.r - cur.accent.r) * k;
      cur.accent.g += (tgt.accent.g - cur.accent.g) * k;
      cur.accent.b += (tgt.accent.b - cur.accent.b) * k;
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const cfg = readConfig();
      setFocus(field, focusRef.current);
      easeColors((now - last) / 1000);
      acc += (now - last) / 1000;
      last = now;
      // Clamp before stepping so a long background pause can't spiral into a
      // multi-second catch-up burst.
      if (acc > STEP * MAX_STEPS) acc = STEP * MAX_STEPS;

      let stepped = false;
      while (acc >= STEP) {
        if (pendingPulseRef.current) {
          pendingPulseRef.current = false;
          stampPulse(field, cfg);
        }
        stepField(field, cfg, STEP);
        acc -= STEP;
        stepped = true;
      }
      if (stepped) paint();
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (frame === 0) {
        last = performance.now();
        acc = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduceMotion, cols, rows, seed, staticKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={[
        "bsm-pigment-field",
        maskToWash ? "bsm-pigment-field--wash" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
