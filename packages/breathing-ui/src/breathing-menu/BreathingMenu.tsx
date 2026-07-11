import { useMemo, type CSSProperties, type JSX } from "react";
import { BreathingText, hashText } from "../breathing-text";
import { SplashHighlight } from "../splash-highlight";
import { Tagline } from "../tagline";
import type { MenuItemConfig } from "./types";
import { useMenuSelection } from "./useMenuSelection";
import "./breathing-menu.css";

export interface BreathingMenuProps {
  items: MenuItemConfig[];
  selectedId: string;
  /** Selection moved (hover / arrows / wheel). */
  onSelect: (id: string) => void;
  /** Item confirmed (click / Enter / Space). */
  onConfirm: (id: string) => void;
  /** Freeze all input, e.g. while a page is open. */
  disabled?: boolean;
  className?: string;
}

/** default tilt sequence, degrees — echoes the reference's alternating lean */
const TILTS = [-4, -8, -3, -9, -5, -7, -4, -8];

/** horizontal drift per item — a gentle S-curve snaking right then left */
const SHIFTS = [0.0, 0.9, 1.7, 2.2, 2.4, 1.6, 0.7, 0.0];

function emphasisFor(dist: number): number {
  if (dist === 0) return 1.38;
  if (dist === 1) return 0.94;
  if (dist === 2) return 0.82;
  return 0.72;
}

/**
 * The full-screen top-down "breathing" scroll menu.
 * Controlled: pass `selectedId` and react to `onSelect` / `onConfirm`.
 * Composes BreathingText + SplashHighlight + Tagline per item.
 */
export function BreathingMenu({
  items,
  selectedId,
  onSelect,
  onConfirm,
  disabled = false,
  className,
}: BreathingMenuProps): JSX.Element {
  const selectedIndex = Math.max(
    0,
    items.findIndex((it) => it.id === selectedId),
  );

  const seeds = useMemo(() => items.map((it) => hashText(it.id)), [items]);

  const { containerRef, getContainerProps, getItemProps } = useMenuSelection({
    count: items.length,
    index: selectedIndex,
    onChange: (next) => onSelect(items[next]!.id),
    onConfirm: () => onConfirm(items[selectedIndex]!.id),
    enabled: !disabled,
  });

  return (
    <nav
      className={["bsm-menu", disabled ? "is-disabled" : "", className ?? ""]
        .filter(Boolean)
        .join(" ")}
      ref={(el) => {
        containerRef.current = el;
      }}
      {...getContainerProps()}
    >
      <ul className="bsm-menu__list">
        {items.map((item, i) => {
          const dist = Math.abs(i - selectedIndex);
          const selected = i === selectedIndex;
          const { onClick: _hookClick, ...itemProps } = getItemProps(i);
          return (
            <li
              key={item.id}
              className={[
                "bsm-menu__item",
                selected ? "is-selected" : "",
                selected && item.ink === "ink" ? "ink-dark" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={
                {
                  "--tilt": `${item.tilt ?? TILTS[i % TILTS.length]}deg`,
                  "--shift": `${SHIFTS[i % SHIFTS.length]}em`,
                  "--emph": emphasisFor(dist),
                } as CSSProperties
              }
            >
              <span
                className="bsm-menu__label"
                {...itemProps}
                onClick={() => {
                  if (disabled) return;
                  if (!selected) onSelect(item.id);
                  onConfirm(item.id);
                }}
              >
                <SplashHighlight color={item.splash} seed={seeds[i]} active={selected} />
                <BreathingText text={item.label} seed={seeds[i]} />
                <span className="bsm-menu__tagline-slot">
                  <Tagline text={item.tagline} active={selected} />
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
