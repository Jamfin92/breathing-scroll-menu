import type { JSX, ReactNode } from "react";
import "./grunge-backdrop.css";

export interface GrungeBackdropProps {
  children?: ReactNode;
  className?: string;
}

/**
 * Full-viewport painterly red/black backdrop built entirely from CSS
 * gradients and static SVG turbulence noise — no image assets.
 * `children` renders above the texture layers (hero art, ornaments…).
 */
export function GrungeBackdrop({ children, className }: GrungeBackdropProps): JSX.Element {
  return (
    <div className={["bsm-backdrop", className].filter(Boolean).join(" ")} aria-hidden="true">
      <div className="bsm-backdrop__wash" />
      <div className="bsm-backdrop__mottle" />
      <svg className="bsm-backdrop__noise" xmlns="http://www.w3.org/2000/svg">
        <filter id="bsm-noise-fine">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#bsm-noise-fine)" />
      </svg>
      <svg className="bsm-backdrop__blotch" xmlns="http://www.w3.org/2000/svg">
        <filter id="bsm-noise-blotch">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="3" seed="7" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#bsm-noise-blotch)" />
      </svg>
      <div className="bsm-backdrop__vignette" />
      {children != null && <div className="bsm-backdrop__slot">{children}</div>}
    </div>
  );
}
