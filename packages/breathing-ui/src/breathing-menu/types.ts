export interface MenuItemConfig {
  id: string;
  /** Display label, e.g. "PROJECTS" */
  label: string;
  /** Short caps tagline shown under the selected item, e.g. "SHIPPED & SCARRED" */
  tagline: string;
  /** CSS color for the paint splash, e.g. "var(--bsm-splash-lime)" */
  splash: string;
  /**
   * Selected-label ink: "paper" (light text — for dark splashes) or
   * "ink" (dark text — for bright splashes). Default "paper".
   */
  ink?: "paper" | "ink";
  /** Tilt override in degrees; default alternates per index. */
  tilt?: number;
}
