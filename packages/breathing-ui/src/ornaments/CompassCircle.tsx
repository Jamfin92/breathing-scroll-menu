import { useId, type JSX } from "react";
import "./ornaments.css";

export interface CompassCircleProps {
  /** Text arced around the circle, e.g. "AI ENGINEER • PORTFOLIO • 2026" */
  text?: string;
  /** Diameter in px. Default 260. */
  size?: number;
  /** Center badge glyph. Default "F". */
  badge?: string;
  className?: string;
}

/**
 * Thin concentric compass circles with text arcing along the rim and a
 * small round badge in the middle — the reference's center-bottom ornament.
 */
export function CompassCircle({
  text = "",
  size = 260,
  badge = "F",
  className,
}: CompassCircleProps): JSX.Element {
  const pathId = useId();
  return (
    <svg
      className={["bsm-compass", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <defs>
        <path id={pathId} d="M 100,100 m -74,0 a 74,74 0 1,1 148,0 a 74,74 0 1,1 -148,0" />
      </defs>
      <circle cx="100" cy="100" r="88" className="bsm-compass__ring" />
      <circle cx="100" cy="100" r="62" className="bsm-compass__ring bsm-compass__ring--dashed" />
      <circle cx="100" cy="100" r="40" className="bsm-compass__ring" opacity="0.5" />
      <line x1="100" y1="4" x2="100" y2="26" className="bsm-compass__tick" />
      <line x1="100" y1="174" x2="100" y2="196" className="bsm-compass__tick" />
      <line x1="4" y1="100" x2="26" y2="100" className="bsm-compass__tick" />
      <line x1="174" y1="100" x2="196" y2="100" className="bsm-compass__tick" />
      {text !== "" && (
        <text className="bsm-compass__text">
          <textPath href={`#${pathId}`} startOffset="2%">
            {text}
          </textPath>
        </text>
      )}
      <circle cx="100" cy="100" r="13" className="bsm-compass__badge" />
      <text x="100" y="100" className="bsm-compass__badge-glyph" textAnchor="middle" dominantBaseline="central">
        {badge}
      </text>
    </svg>
  );
}
