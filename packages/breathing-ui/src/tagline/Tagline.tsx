import type { JSX } from "react";
import "./tagline.css";

export interface TaglineProps {
  text: string;
  active: boolean;
  className?: string;
}

/**
 * The small black caps strip that slides in under the selected
 * menu item ("TAKE INVENTORY" style).
 */
export function Tagline({ text, active, className }: TaglineProps): JSX.Element {
  return (
    <span
      className={["bsm-tagline", active ? "is-active" : "", className ?? ""]
        .filter(Boolean)
        .join(" ")}
    >
      {text}
    </span>
  );
}
