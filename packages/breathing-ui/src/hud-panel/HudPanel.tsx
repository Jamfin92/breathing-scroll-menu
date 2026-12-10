import type { JSX, ReactNode } from "react";
import "./hud-panel.css";

export interface HudStat {
  label: string;
  value: string;
  icon?: ReactNode;
}

export interface HudHint {
  keyLabel: string;
  action: string;
}

export interface HudPanelProps {
  stats: HudStat[];
  hints?: HudHint[];
  /** Scale offsets and width to a sized parent container instead of viewport units. Default `false`. */
  contained?: boolean;
  className?: string;
}

/**
 * Bottom-right HUD: bordered stat rows (small caps label, big
 * right-aligned serif value) and boxed key-hint chips.
 */
export function HudPanel({
  stats,
  hints,
  contained = false,
  className,
}: HudPanelProps): JSX.Element {
  return (
    <aside
      className={["bsm-hud", contained ? "bsm-hud--contained" : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      <dl className="bsm-hud__stats">
        {stats.map((s) => (
          <div className="bsm-hud__row" key={s.label}>
            <dt className="bsm-hud__label">
              {s.icon != null && <span className="bsm-hud__icon">{s.icon}</span>}
              {s.label}
            </dt>
            <dd className="bsm-hud__value">{s.value}</dd>
          </div>
        ))}
      </dl>
      {hints != null && hints.length > 0 && (
        <div className="bsm-hud__hints">
          {hints.map((h) => (
            <span className="bsm-hud__hint" key={h.action}>
              <kbd className="bsm-hud__key">{h.keyLabel}</kbd>
              {h.action}
            </span>
          ))}
        </div>
      )}
    </aside>
  );
}
