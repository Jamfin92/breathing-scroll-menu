/** Density/shape knobs for the animated canvas paint splash. */
export interface PaintSplashConfig {
  /** Global multiplier on splatter counts + opacity. 1 = default, <1 sparser, >1 denser. */
  intensity: number;
  /** Number of large droplet specks. */
  droplets: number;
  /** Number of fine spray clusters (4 dots each). */
  sprayClusters: number;
  /** Amplitude of the slow "breathing" scale pulse. */
  breatheAmp: number;
  /** Amplitude of the slow horizontal drift (px). */
  driftAmp: number;
  /** Number of points used to trace the main splash body (higher = smoother). */
  pointResolution: number;
}

export const DEFAULT_PAINT_SPLASH: PaintSplashConfig = {
  intensity: 1,
  droplets: 30,
  sprayClusters: 15,
  breatheAmp: 0.02,
  driftAmp: 3,
  pointResolution: 16,
};
