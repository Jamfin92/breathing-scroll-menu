/**
 * Pure simulation behind {@link PigmentField} — no React, no DOM.
 *
 * A coarse grid of velocity + two dye channels, stepped with semi-Lagrangian
 * advection. Ambient motion comes from the *curl* of a scrolling value-noise
 * potential, which is divergence-free by construction, so the field swirls
 * convincingly without a pressure solve and every step stays O(cells).
 */

import { mulberry32 } from "../breathing-text/jitter";
import type { PigmentFieldConfig } from "./config";

/** Value-noise lattice edge, in cells. Power of two so sampling wraps cheaply. */
const LATTICE = 64;

/** Turns `config.curl` into cells/s² of acceleration. Tuned by eye. */
const CURL_GAIN = 34;

/** Seconds for a wheel impulse to decay to ~1/e of its initial strength. */
const WHEEL_DECAY = 0.26;

/** Seconds for the accent band to close ~63% of the gap to a new focus. */
const FOCUS_EASE = 0.22;

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface FieldState {
  cols: number;
  rows: number;
  /** Velocity, cells per second. */
  vx: Float32Array;
  vy: Float32Array;
  /** Ambient pigment density, ~0–1. */
  dyeBase: Float32Array;
  /** Selected-accent pigment density, ~0–1. */
  dyeAccent: Float32Array;
  /** Scratch buffers for advection (allocated once, reused every step). */
  tmpA: Float32Array;
  tmpB: Float32Array;
  /** Curl potential, sampled once per cell per step then differenced. */
  psi: Float32Array;
  /** Noise lattice. */
  lattice: Float32Array;
  /** Elapsed simulation time, seconds. */
  time: number;
  /** Current wheel impulse strength, signed, decaying toward 0. */
  wheel: number;
  /** Rotates the wheel impulse's swirl so repeated notches don't stack identically. */
  wheelPhase: number;
  /** Height of the accent band, 0–1, gliding toward {@link FieldState.focusTarget}. */
  focus: number;
  /** Where the band is headed — see {@link setFocus}. */
  focusTarget: number;
}

export function createField(cols: number, rows: number, seed: number): FieldState {
  const n = cols * rows;
  const rand = mulberry32(seed);
  const lattice = new Float32Array(LATTICE * LATTICE);
  for (let i = 0; i < lattice.length; i++) lattice[i] = rand() * 2 - 1;

  return {
    cols,
    rows,
    vx: new Float32Array(n),
    vy: new Float32Array(n),
    dyeBase: new Float32Array(n),
    dyeAccent: new Float32Array(n),
    tmpA: new Float32Array(n),
    tmpB: new Float32Array(n),
    psi: new Float32Array(n),
    lattice,
    time: 0,
    wheel: 0,
    wheelPhase: 0,
    focus: 0.5,
    focusTarget: 0.5,
  };
}

/** Bilinear value noise over the wrapping lattice. */
function noise2(lattice: Float32Array, x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  // smoothstep — C1 continuous, so the curl (a derivative) stays smooth
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);

  const x0 = ((xi % LATTICE) + LATTICE) % LATTICE;
  const y0 = ((yi % LATTICE) + LATTICE) % LATTICE;
  const x1 = (x0 + 1) % LATTICE;
  const y1 = (y0 + 1) % LATTICE;

  const n00 = lattice[y0 * LATTICE + x0]!;
  const n10 = lattice[y0 * LATTICE + x1]!;
  const n01 = lattice[y1 * LATTICE + x0]!;
  const n11 = lattice[y1 * LATTICE + x1]!;

  const a = n00 + (n10 - n00) * u;
  const b = n01 + (n11 - n01) * u;
  return a + (b - a) * v;
}

/**
 * Scalar potential whose curl drives the ambient churn. Two octaves drifting
 * in different directions, so the flow keeps reorganising instead of settling
 * into one fixed pattern.
 */
function potential(f: FieldState, x: number, y: number): number {
  const t = f.time;
  return (
    noise2(f.lattice, x + t * 0.9, y - t * 0.55) +
    0.5 * noise2(f.lattice, x * 2.1 - t * 1.3, y * 2.1 + t * 0.8)
  );
}

/** Feed a wheel event into the field. `deltaY` is the raw event value. */
export function pushWheel(f: FieldState, deltaY: number, cfg: PigmentFieldConfig): void {
  f.wheel += deltaY / cfg.wheelScale;
  // clamp so a trackpad flick can't launch the field into orbit
  f.wheel = Math.max(-3, Math.min(3, f.wheel));
  f.wheelPhase += 0.7;
}

/**
 * Aim the accent band at a new height, 0 (top) to 1 (bottom). It glides there
 * over ~{@link FOCUS_EASE} seconds rather than jumping, so stepping through a
 * menu drags the colour down the mass with the selection.
 */
export function setFocus(f: FieldState, y: number): void {
  f.focusTarget = y < 0 ? 0 : y > 1 ? 1 : y;
}

/** How far right the wash reaches at normalised height `v`. */
function washReach(cfg: PigmentFieldConfig, v: number): number {
  return cfg.washReachTop + (cfg.washReachBottom - cfg.washReachTop) * v;
}

/** Smooth 0→1 ramp over `e` at both ends, so the wash clears the frame edge. */
function edgeFade(v: number, e: number): number {
  const t = Math.min(v, 1 - v) / e;
  return t >= 1 ? 1 : t * t * (3 - 2 * t);
}

/**
 * Stamp a burst of accent dye across the wash at the *target* focus height,
 * plus an outward shove so the new colour reads as paint thrown rather than
 * cross-faded. Landing it on the target rather than the eased position means
 * the colour arrives at the newly selected item immediately and the standing
 * band catches up behind it.
 */
export function stampPulse(f: FieldState, cfg: PigmentFieldConfig): void {
  const { cols, rows } = f;
  const cy = f.focusTarget * rows;
  const bandR = Math.max(2, cfg.focusBand * rows * 1.4);

  for (let y = 0; y < rows; y++) {
    const dy = (y - cy) / bandR;
    if (dy <= -1 || dy >= 1) continue;
    const near = 1 - Math.abs(dy);
    const band = near * near;
    const v = rows > 1 ? y / (rows - 1) : 0;
    const reach = washReach(cfg, v) * cols;

    for (let x = 0; x < cols && x < reach; x++) {
      const w = band * (1 - x / reach);
      const i = y * cols + x;
      f.dyeAccent[i] = Math.min(1.6, f.dyeAccent[i]! + w * cfg.pulseDye);
      f.vx[i] = f.vx[i]! + w * 14;
      f.vy[i] = f.vy[i]! + (dy >= 0 ? 1 : -1) * w * 6;
    }
  }
}

/** Semi-Lagrangian backtrace of `src` along the velocity field into `dst`. */
function advect(
  src: Float32Array,
  dst: Float32Array,
  vx: Float32Array,
  vy: Float32Array,
  cols: number,
  rows: number,
  dt: number,
): void {
  const maxX = cols - 1.001;
  const maxY = rows - 1.001;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      let sx = x - vx[i]! * dt;
      let sy = y - vy[i]! * dt;
      sx = sx < 0 ? 0 : sx > maxX ? maxX : sx;
      sy = sy < 0 ? 0 : sy > maxY ? maxY : sy;

      const x0 = sx | 0;
      const y0 = sy | 0;
      const fx = sx - x0;
      const fy = sy - y0;
      const i00 = y0 * cols + x0;
      const i10 = i00 + 1;
      const i01 = i00 + cols;
      const i11 = i01 + 1;

      const a = src[i00]! + (src[i10]! - src[i00]!) * fx;
      const b = src[i01]! + (src[i11]! - src[i01]!) * fx;
      dst[i] = a + (b - a) * fy;
    }
  }
}

/** Advance the simulation by one fixed timestep of `dt` seconds. */
export function stepField(f: FieldState, cfg: PigmentFieldConfig, dt: number): void {
  const { cols, rows, vx, vy } = f;
  f.time += dt;
  f.focus += (f.focusTarget - f.focus) * Math.min(1, dt / FOCUS_EASE);

  // --- forces: ambient curl + wheel impulse ------------------------------
  const noiseScale = 6 / cols; // ~6 lattice cells across the field
  const curlAccel = cfg.curl * CURL_GAIN * dt;
  const wheelAccel = f.wheel * cfg.wheelForce * CURL_GAIN * dt;

  // Sample the potential once per cell, then difference the buffer. Calling
  // potential() four times per cell for the derivatives instead would cost 4×
  // the noise samples, which dominates the whole step.
  const psi = f.psi;
  for (let y = 0; y < rows; y++) {
    const ny = y * noiseScale;
    for (let x = 0; x < cols; x++) {
      psi[y * cols + x] = potential(f, x * noiseScale, ny);
    }
  }

  for (let y = 0; y < rows; y++) {
    const yUp = y > 0 ? y - 1 : 0;
    const yDn = y < rows - 1 ? y + 1 : rows - 1;
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const xL = x > 0 ? x - 1 : 0;
      const xR = x < cols - 1 ? x + 1 : cols - 1;

      // curl of the potential: (∂ψ/∂y, −∂ψ/∂x), central differences
      const dpdy = psi[yDn * cols + x]! - psi[yUp * cols + x]!;
      const dpdx = psi[y * cols + xR]! - psi[y * cols + xL]!;
      vx[i] = vx[i]! + dpdy * curlAccel;
      vy[i] = vy[i]! - dpdx * curlAccel;

      if (wheelAccel !== 0) {
        // Vary the push across x and add a lateral term, so a scroll notch
        // reads as a curl through the pigment rather than a slab translation.
        const u = x / cols;
        const v = y / rows;
        vy[i] = vy[i]! + wheelAccel * (0.65 + 0.35 * Math.sin(u * Math.PI * 2 + f.wheelPhase));
        vx[i] = vx[i]! + wheelAccel * 0.4 * Math.cos(v * Math.PI * 3 + f.wheelPhase);
      }
    }
  }

  // --- advection ---------------------------------------------------------
  // Velocity self-advects first; dye then rides the updated velocity.
  advect(vx, f.tmpA, vx, vy, cols, rows, dt);
  advect(vy, f.tmpB, vx, vy, cols, rows, dt);
  vx.set(f.tmpA);
  vy.set(f.tmpB);

  advect(f.dyeBase, f.tmpA, vx, vy, cols, rows, dt);
  advect(f.dyeAccent, f.tmpB, vx, vy, cols, rows, dt);
  f.dyeBase.set(f.tmpA);
  f.dyeAccent.set(f.tmpB);

  // --- relax + refill ----------------------------------------------------
  const damp = cfg.viscosity;
  const fade = cfg.fade;
  for (let i = 0; i < vx.length; i++) {
    vx[i] = vx[i]! * damp;
    vy[i] = vy[i]! * damp;
    f.dyeBase[i] = f.dyeBase[i]! * fade;
    f.dyeAccent[i] = f.dyeAccent[i]! * fade;
  }

  feed(f, cfg);

  f.wheel *= Math.exp(-dt / WHEEL_DECAY);
  if (Math.abs(f.wheel) < 1e-4) f.wheel = 0;
}

/**
 * The standing sources that keep pigment in the frame. Both are shaped like
 * the torn wash the field sits on — strongest at the left edge, thinning as
 * they lean toward the tear — rather than being blobs parked at fixed points.
 * That matters: a source placed past the tear paints a glow into the dark half
 * of the frame with nothing behind it to belong to.
 *
 * `dyeAccent` is confined to a band at `focus`, so the selected item's colour
 * reads as a tint sweeping through the mass at the height of the thing you
 * actually selected.
 */
function feed(f: FieldState, cfg: PigmentFieldConfig): void {
  const { cols, rows } = f;
  const cy = f.focus * rows;
  const bandR = Math.max(2, cfg.focusBand * rows);

  for (let y = 0; y < rows; y++) {
    const v = rows > 1 ? y / (rows - 1) : 0;
    const shoulder = edgeFade(v, 0.08);
    const reach = washReach(cfg, v) * cols;
    const dy = Math.abs(y - cy) / bandR;
    const band = dy >= 1 ? 0 : (1 - dy) * (1 - dy);

    for (let x = 0; x < cols && x < reach; x++) {
      const across = 1 - x / reach;
      const w = across * across * shoulder;
      const i = y * cols + x;
      f.dyeBase[i] = Math.min(1.2, f.dyeBase[i]! + w * cfg.refill);
      if (band > 0) {
        f.dyeAccent[i] = Math.min(1.2, f.dyeAccent[i]! + w * band * cfg.accentRefill);
      }
    }
  }
}

/**
 * Separable 3-tap box blur, `src` -> `dst`, using `mid` as scratch. Edges
 * clamp. Applied to the dye before painting so the upscale reads as soft wet
 * paint rather than bilinear diamonds.
 */
function boxBlur(
  src: Float32Array,
  dst: Float32Array,
  mid: Float32Array,
  cols: number,
  rows: number,
): void {
  for (let y = 0; y < rows; y++) {
    const row = y * cols;
    for (let x = 0; x < cols; x++) {
      const l = x > 0 ? x - 1 : 0;
      const r = x < cols - 1 ? x + 1 : cols - 1;
      mid[row + x] = (src[row + l]! + src[row + x]! + src[row + r]!) / 3;
    }
  }
  for (let y = 0; y < rows; y++) {
    const up = (y > 0 ? y - 1 : 0) * cols;
    const dn = (y < rows - 1 ? y + 1 : rows - 1) * cols;
    const row = y * cols;
    for (let x = 0; x < cols; x++) {
      dst[row + x] = (mid[up + x]! + mid[row + x]! + mid[dn + x]!) / 3;
    }
  }
}

/**
 * Paint the field into `image` (which must be `cols × rows`). Colours are
 * mixed per cell between the ambient and accent pigments; density becomes
 * alpha, so the canvas composites as a glow over the backdrop.
 *
 * Reads through the scratch buffers when smoothing is on, so the simulation
 * state itself is never blurred — only what gets painted.
 */
export function renderField(
  f: FieldState,
  cfg: PigmentFieldConfig,
  image: ImageData,
  base: Rgb,
  accent: Rgb,
): void {
  const { cols, rows } = f;
  const data = image.data;
  const vig = cfg.vignette;

  let dyeBase = f.dyeBase;
  let dyeAccent = f.dyeAccent;
  if (cfg.smoothPasses > 0) {
    // psi is free at this point in the frame — the force loop already consumed it
    boxBlur(f.dyeBase, f.tmpA, f.psi, cols, rows);
    boxBlur(f.dyeAccent, f.tmpB, f.psi, cols, rows);
    for (let p = 1; p < cfg.smoothPasses; p++) {
      boxBlur(f.tmpA, f.tmpA, f.psi, cols, rows);
      boxBlur(f.tmpB, f.tmpB, f.psi, cols, rows);
    }
    dyeBase = f.tmpA;
    dyeAccent = f.tmpB;
  }

  for (let y = 0; y < rows; y++) {
    const v = y / (rows - 1);
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const p = i * 4;
      const b = dyeBase[i]!;
      const a = dyeAccent[i]!;
      const total = b + a;

      if (total <= 0.004) {
        data[p + 3] = 0;
        continue;
      }

      const w = a / total;
      let alpha = Math.min(1, total);
      alpha = alpha * alpha * (3 - 2 * alpha) * cfg.intensity;

      if (vig > 0) {
        const u = x / (cols - 1);
        const dx = (u - 0.5) * 2;
        const dy = (v - 0.5) * 2;
        const d = Math.min(1, Math.sqrt(dx * dx + dy * dy) / 1.35);
        alpha *= 1 - vig * d * d;
      }

      data[p] = base.r + (accent.r - base.r) * w;
      data[p + 1] = base.g + (accent.g - base.g) * w;
      data[p + 2] = base.b + (accent.b - base.b) * w;
      data[p + 3] = alpha * 255;
    }
  }
}
