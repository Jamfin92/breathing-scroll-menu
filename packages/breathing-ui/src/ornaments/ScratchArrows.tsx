import type { JSX } from "react";
import "./ornaments.css";

export interface ScratchArrowsProps {
  /** "up" | "down" — which way the small hand-drawn arrow points. */
  direction?: "up" | "down";
  size?: number;
  className?: string;
}

/**
 * A scratchy hand-drawn arrow, like the small cursor arrows scattered
 * around the reference menu.
 */
export function ScratchArrows({
  direction = "down",
  size = 44,
  className,
}: ScratchArrowsProps): JSX.Element {
  return (
    <svg
      className={["bsm-scratch-arrow", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      style={direction === "up" ? { transform: "rotate(180deg)" } : undefined}
    >
      {/* slightly bent shaft + off-kilter head, dash irregularity */}
      <path
        className="bsm-scratch-arrow__stroke"
        d="M 20,4 C 19.2,12 20.6,20 19.8,30"
        strokeDasharray="14 1.5 8 1"
      />
      <path className="bsm-scratch-arrow__stroke" d="M 12.5,23.5 C 15,26.5 18,30.5 19.8,33.5" />
      <path className="bsm-scratch-arrow__stroke" d="M 27.8,24.2 C 25,27 21.8,30.8 19.8,33.5" />
    </svg>
  );
}
