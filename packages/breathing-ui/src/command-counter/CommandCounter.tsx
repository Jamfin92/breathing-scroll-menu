import type { JSX } from "react";
import "./command-counter.css";

export interface CommandCounterProps {
  /** 0-based index; renders zero-padded index + 1. */
  index: number;
  /** Vertical label. Default "Command" (rendered in small caps). */
  label?: string;
  /** Zero-pad width. Default 2 → "01". */
  pad?: number;
  /** Scale to a sized parent container (`container-type: size`) instead of viewport units. Default `false`. */
  contained?: boolean;
  className?: string;
}

/**
 * The giant split-color numeral in the top-right corner, rotated 90° CCW so
 * the digits read bottom-to-top and bleed off the top edge, with an
 * upright-letter vertical label overlapping its right side — both split
 * paper-over-blood along the same diagonal, like the reference menu.
 */
export function CommandCounter({
  index,
  label = "Command",
  pad = 2,
  contained = false,
  className,
}: CommandCounterProps): JSX.Element {
  const value = String(index + 1).padStart(pad, "0");
  return (
    <div
      className={["bsm-counter", contained ? "bsm-counter--contained" : "", className]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* key forces a re-mount so the swap animation plays on change */}
      <div className="bsm-counter__stack" key={value}>
        <span className="bsm-counter__numeral bsm-counter__numeral--paper">{value}</span>
        <span className="bsm-counter__numeral bsm-counter__numeral--blood">{value}</span>
      </div>
      <span className="bsm-counter__label">
        <span className="bsm-counter__label-layer bsm-counter__label-layer--paper">{label}</span>
        <span className="bsm-counter__label-layer bsm-counter__label-layer--blood">{label}</span>
      </span>
    </div>
  );
}
