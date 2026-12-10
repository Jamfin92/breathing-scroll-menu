import { useEffect, useRef, type KeyboardEvent, type RefObject } from "react";

export interface UseMenuSelectionOptions {
  count: number;
  /** Controlled selected index. */
  index: number;
  onChange: (next: number) => void;
  onConfirm: () => void;
  /** Wrap around at the ends. Default true. */
  wrap?: boolean;
  /** Accumulated wheel deltaY needed to move one step. Default 60. */
  wheelStep?: number;
  /** Minimum ms between wheel-driven steps (tames trackpads). Default 150. */
  cooldownMs?: number;
  /** Set false to detach all input handling (e.g. while a page is open). Default true. */
  enabled?: boolean;
  /** Focus the menu container automatically when enabled. Default true. */
  autoFocus?: boolean;
}

export interface UseMenuSelectionResult {
  containerRef: RefObject<HTMLElement | null>;
  getContainerProps: () => {
    tabIndex: 0;
    role: "menu";
    "aria-orientation": "vertical";
    "aria-activedescendant": string;
    onKeyDown: (e: KeyboardEvent) => void;
    onMouseMove: () => void;
  };
  getItemProps: (i: number) => {
    role: "menuitem";
    id: string;
    "aria-current": boolean;
    onMouseEnter: () => void;
    onClick: () => void;
  };
  itemId: (i: number) => string;
}

/**
 * Wheel + keyboard + hover selection for a vertical scroll menu.
 * The wheel listener is attached non-passively (React's onWheel is passive,
 * so preventDefault would be ignored) and detached when `enabled` is false.
 */
export function useMenuSelection(opts: UseMenuSelectionOptions): UseMenuSelectionResult {
  const {
    count,
    index,
    onChange,
    onConfirm,
    wrap = true,
    wheelStep = 60,
    cooldownMs = 150,
    enabled = true,
    autoFocus = true,
  } = opts;

  const containerRef = useRef<HTMLElement | null>(null);
  const idBase = useRef(`bsm-menu-${Math.random().toString(36).slice(2, 8)}`);

  // After a wheel/keyboard step the items re-tween and a different item can
  // slide under the stationary cursor; its mouseenter would steal the
  // selection. Hover only counts again after the mouse actually moves.
  const hoverArmed = useRef(true);

  // Keep latest values readable from the stable wheel listener.
  const live = useRef({ count, index, onChange, onConfirm, wrap, wheelStep, cooldownMs });
  live.current = { count, index, onChange, onConfirm, wrap, wheelStep, cooldownMs };

  const step = (dir: 1 | -1) => {
    const { count, index, onChange, wrap } = live.current;
    if (count === 0) return;
    hoverArmed.current = false;
    let next = index + dir;
    if (wrap) next = (next + count) % count;
    else next = Math.max(0, Math.min(count - 1, next));
    if (next !== index) onChange(next);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !enabled) return;

    let acc = 0;
    let lastStepAt = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // reset accumulation on direction change
      if (Math.sign(e.deltaY) !== Math.sign(acc)) acc = 0;
      acc += e.deltaY;
      const now = performance.now();
      if (Math.abs(acc) >= live.current.wheelStep && now - lastStepAt >= live.current.cooldownMs) {
        step(acc > 0 ? 1 : -1);
        acc = 0;
        lastStepAt = now;
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [enabled]);

  // focus the menu when (re)enabled so keys work immediately
  useEffect(() => {
    if (enabled && autoFocus) containerRef.current?.focus({ preventScroll: true });
  }, [enabled, autoFocus]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (!enabled) return;
    switch (e.key) {
      case "ArrowDown":
      case "s":
      case "S":
        e.preventDefault();
        step(1);
        break;
      case "ArrowUp":
      case "w":
      case "W":
        e.preventDefault();
        step(-1);
        break;
      case "Home":
        e.preventDefault();
        if (index !== 0) onChange(0);
        break;
      case "End":
        e.preventDefault();
        if (index !== count - 1) onChange(count - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        onConfirm();
        break;
    }
  };

  const itemId = (i: number) => `${idBase.current}-item-${i}`;

  return {
    containerRef,
    getContainerProps: () => ({
      tabIndex: 0,
      role: "menu",
      "aria-orientation": "vertical",
      "aria-activedescendant": itemId(index),
      onKeyDown,
      onMouseMove: () => {
        hoverArmed.current = true;
      },
    }),
    getItemProps: (i: number) => ({
      role: "menuitem",
      id: itemId(i),
      "aria-current": i === index,
      onMouseEnter: () => {
        if (enabled && hoverArmed.current && i !== index) onChange(i);
      },
      onClick: () => {
        if (!enabled) return;
        if (i !== index) onChange(i);
        onConfirm();
      },
    }),
    itemId,
  };
}
