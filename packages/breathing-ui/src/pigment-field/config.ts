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
  /** Base dye added per step across the wash, so the field never empties.
   *  Density settles at roughly `refill / (1 - fade)`, so small values here go
   *  a long way — at fade 0.995, refill 0.01 already saturates past full alpha. */
  refill: number;
  /** Accent dye added per step inside the focus band. Same equilibrium rule as
   *  {@link PigmentFieldConfig.refill}; the ratio between the two is what sets
   *  how far the selected item's colour pushes the mix. */
  accentRefill: number;
  /** Half-height of the accent band, as a fraction of the field. The band is
   *  centred on `focus`, so the selected item's colour lives at its height
   *  rather than as a blob somewhere of its own. */
  focusBand: number;
  /** How far right the standing wash reaches at the top edge, 0–1. */
  washReachTop: number;
  /** …and at the bottom edge. The two together lean the wash along the same
   *  diagonal as `--bsm-wash-clip`, so pigment fills the torn mass instead of
   *  bleeding into the dark half of the frame. */
  washReachBottom: number;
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
  refill: 0.0022,
  accentRefill: 0.0028,
  focusBand: 0.3,
  washReachTop: 0.78,
  washReachBottom: 0.5,
  pulseDye: 0.5,
  intensity: 0.7,
  vignette: 0.5,
  smoothPasses: 2,
};
