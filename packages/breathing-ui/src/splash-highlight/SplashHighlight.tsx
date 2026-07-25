import type { CSSProperties, JSX } from "react";
import { BLOBS } from "./blobs";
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
  const variant = BLOBS[Math.abs(seed) % BLOBS.length]!;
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
      <g fill={color} filter={rough ? "url(#bsm-rough)" : undefined}>
        <path d={variant.body} />
        {variant.drops.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

/**
 * Shared SVG filter defs for roughened paint edges.
 * Render once near the app root. Zero `--bsm-rough-scale` to disable.
 */
export function RoughFilterDefs(): JSX.Element {
  return (
    <svg className="bsm-rough-defs" aria-hidden="true" focusable="false">
      <defs>
        <filter id="bsm-rough" x="-25%" y="-25%" width="150%" height="150%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
