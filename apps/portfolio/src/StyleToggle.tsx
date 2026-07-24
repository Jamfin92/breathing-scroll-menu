import type { JSX } from "react";
import type { BreathingMenuVariant } from "@breathing-ui/react";

export interface StyleToggleProps {
  variant: BreathingMenuVariant;
  onChange: (variant: BreathingMenuVariant) => void;
}

/** Small HUD-styled switch between the two nav-menu styles. */
export function StyleToggle({ variant, onChange }: StyleToggleProps): JSX.Element {
  const leveled = variant === "leveled";
  return (
    <button
      type="button"
      className="pf-style-toggle"
      aria-pressed={leveled}
      onClick={() => onChange(leveled ? "breathing" : "leveled")}
    >
      <span className="pf-style-toggle__label">Menu style</span>
      <span className="pf-style-toggle__value">{leveled ? "Leveled" : "Breathing"}</span>
    </button>
  );
}
