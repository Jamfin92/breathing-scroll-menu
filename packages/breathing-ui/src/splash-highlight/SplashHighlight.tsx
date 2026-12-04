import type { CSSProperties, JSX } from "react";
import { BLOBS, ROUGH_BLOBS } from "./blobs";
import "./splash-highlight.css";

export interface SplashHighlightProps {
  /** Fill color, e.g. "var(--bsm-splash-lime)" or any CSS color. */
  color: string;
  /** Picks a blob variant + rotation deterministically. */
  seed?: number;
  /** Pops the splash in/out. */
  active: boolean;
  /** Apply the shared #bsm-rough displacement filter. Default true. */
  rough?: boolean;
  className?: string;
}

/** Period of the idle breathe, seconds — kept in sync with splash-highlight.css. */
const BREATHE_DUR = 4.2;

/**
 * An organic paint-splash blob rendered behind a menu label.
 * Absolutely positioned to overflow its parent (~150% × 200%).
 * Include <RoughFilterDefs /> once per page for the roughened edges.
 *
 * While active it breathes — a slow scale pulse and lean, matching the canvas
 * `PaintSplash` used by the leveled menu variant, so wet paint reads as wet in
 * both styles. `--bsm-breathe-amp: 0` (which reduced motion sets) flattens it.
 */
export function SplashHighlight({
  color,
  seed = 0,
  active,
  rough = true,
  className,
}: SplashHighlightProps): JSX.Element {
  const idx = Math.abs(seed) % BLOBS.length;
  const variant = (rough ? ROUGH_BLOBS : BLOBS)[idx]!;
  const rot = ((Math.abs(seed * 2654435761) % 9) - 4) * 1.5; // -6..6 deg, deterministic
  // negative delay = start mid-cycle, so neighbouring blobs are never in step
  const phase = -((Math.abs(seed) % 100) / 100) * BREATHE_DUR;

  return (
    <svg
      className={[
        "bsm-splash",
        active ? "is-active" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      viewBox="0 0 100 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={
        {
          "--bsm-splash-rot": `${rot}deg`,
          "--bsm-splash-phase": `${phase.toFixed(2)}s`,
        } as CSSProperties
      }
    >
      <g fill={color}>
        <path d={variant.body} />
        {variant.drops.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

/**
 * Retained for API compatibility. Roughened edges are now pre-baked into the
 * vector geometry in `ROUGH_BLOBS` so animated splashes avoid per-frame
 * feTurbulence + feDisplacementMap re-rasterization.
 */
export function RoughFilterDefs(): JSX.Element | null {
  return null;
}
