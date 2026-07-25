/** Simulation + look knobs for the scroll-reactive pigment field. */
export interface PigmentFieldConfig {
  /** Simulation grid width in cells. The result is upscaled to the canvas. */
  cols: number;
  /** Simulation grid height in cells. */
  rows: number;
  /** Velocity retained per step. <1 damps motion; 1 never settles. */
  viscosity: number;
  /** Dye retained per step. <1 lets pigment fade so fresh dye can read. */
  fade: number;
  /** Strength of the ambient curl-noise churn (motion with no input). */
  curl: number;
  /** How fast the curl-noise field itself scrolls — the churn's "weather". */
  curlDrift: number;
  /** Velocity injected per unit of accumulated wheel delta. */
  wheelForce: number;
  /** Wheel delta magnitude that counts as a full-strength notch. */
  wheelScale: number;
  /** Dye added per step in the wash region, so the field never empties.
   *  Density settles at roughly `refill / (1 - fade)`, so small values here go
   *  a long way — at fade 0.995, refill 0.01 already saturates past full alpha. */
  refill: number;
  /** Amount of accent dye stamped into the field on each `pulse` change. */
  pulseDye: number;
  /** Global opacity multiplier on the rendered pigment. */
  intensity: number;
  /** Edge falloff, 0–1. Fades pigment toward the viewport border so the
   *  field never reads as a rectangle. 0 disables. */
  vignette: number;
  /** Box-blur passes applied to the dye at grid resolution before painting.
   *  Softens the ~9x upscale into wet-paint gradients. Cheap here (the grid is
   *  tiny); the same softening as a CSS `filter: blur()` would cost half the
   *  frame rate at viewport resolution. 0 disables. */
  smoothPasses: number;
}

export const DEFAULT_PIGMENT_FIELD: PigmentFieldConfig = {
  cols: 160,
  rows: 90,
  viscosity: 0.94,
  fade: 0.995,
  curl: 0.9,
  curlDrift: 0.06,
  wheelForce: 0.5,
  wheelScale: 120,
  refill: 0.0016,
  pulseDye: 0.5,
  intensity: 0.7,
  vignette: 0.62,
  smoothPasses: 2,
};
