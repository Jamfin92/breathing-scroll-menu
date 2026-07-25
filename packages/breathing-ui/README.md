# @breathing-ui/react

Metaphor-inspired "breathing" scroll-menu components for React — huge distressed
serif words that wobble, tilt and cascade, paint-splash selection highlights,
and the HUD garnish to go with them.

**Philosophy: you own the source.** This package ships raw TypeScript + CSS
(no build step, no runtime deps beyond React). Install it from npm *or* copy
any component folder straight into your project — both are first-class.

## Install

```bash
npm i @breathing-ui/react
```

Works with any bundler that compiles TS in `node_modules` via subpath imports
(Vite, Next.js, etc.). Or skip the install entirely — see **Own it** below.

## Quick start

```tsx
import { useState } from "react";
import { BreathingMenu, RoughFilterDefs, type MenuItemConfig } from "@breathing-ui/react";

const items: MenuItemConfig[] = [
  { id: "work", label: "WORK", tagline: "SHIPPED & SCARRED", splash: "var(--bsm-splash-crimson)" },
  { id: "about", label: "ABOUT", tagline: "ORIGIN STORY", splash: "var(--bsm-splash-lime)", ink: "ink" },
];

export function Nav() {
  const [selected, setSelected] = useState("work");
  return (
    <>
      <RoughFilterDefs /> {/* once per page: shared rough-edge SVG filter */}
      <BreathingMenu
        items={items}
        selectedId={selected}
        onSelect={setSelected}
        onConfirm={(id) => (location.hash = `#/${id}`)}
      />
    </>
  );
}
```

The tokens stylesheet is imported automatically by the barrel (`import "@breathing-ui/react"`).
If you deep-import a single component instead, add `import "@breathing-ui/react/tokens.css"` yourself.

Load the display fonts in your HTML (any Didone serif + condensed sans works;
these are the intended pair, both OFL via Google Fonts):

```html
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Oswald:wght@400;600&display=swap" rel="stylesheet" />
```

## Own it — copy a folder

Every component lives in one self-contained folder (`.tsx` + `.css` + helpers)
that imports only React, its siblings, and reads `--bsm-*` CSS variables.
To adopt a component without the dependency:

1. Copy the component folder into your project.
2. Copy `src/tokens/tokens.css` and import it once, globally.
3. Done. Restyle by overriding the `--bsm-*` variables.

### Copy matrix

| Component | Folder | Also grab |
|---|---|---|
| BreathingMenu | `breathing-menu/` | `breathing-text/`, `splash-highlight/`, `tagline/` |
| BreathingText | `breathing-text/` | — |
| SplashHighlight | `splash-highlight/` | — |
| PaintSplash | `paint-splash/` | — |
| PigmentField | `pigment-field/` | `breathing-text/` (for `mulberry32`/`hashText`) |
| Tagline | `tagline/` | — |
| CommandCounter | `command-counter/` | — |
| HudPanel | `hud-panel/` | — |
| GrungeBackdrop | `grunge-backdrop/` | — |
| CompassCircle / ScratchArrows | `ornaments/` | — |

`breathing-menu` is the only composite: it renders the three components it
lists. Everything else is standalone.

## Components

| Export | What it is |
|---|---|
| `BreathingMenu` | The full-screen top-down scroll menu. Controlled (`selectedId`, `onSelect`, `onConfirm`). Wheel, arrow keys, W/S, Home/End, Enter/Space, hover, click. |
| `useMenuSelection` | The input logic on its own, if you're building a custom menu. Non-passive wheel handling with accumulation + cooldown. |
| `BreathingText` | Per-letter distressed, breathing display text. `intensity` (wobble), `jitter` (static distress), `seed` (deterministic). |
| `SplashHighlight` | Organic paint-splash blob (4 variants + droplets), pops in behind the active item and breathes while it's there. |
| `PaintSplash` | Canvas splash used by the `leveled` menu variant: a seeded painterly body with droplets and spray that breathes and drifts. |
| `PigmentField` | Full-bleed canvas of drifting pigment. Churns on its own, swirls with each wheel notch, and blooms into `accent` whenever `pulse` changes. `focus` aims its accent band at whatever is selected; `maskToWash` clips it to `GrungeBackdrop`'s torn silhouette. Drop it in a positioned parent — e.g. that backdrop's slot. |
| `RoughFilterDefs` | Shared SVG displacement filter for roughened edges. Render once. |
| `Tagline` | The small black caps strip ("TAKE INVENTORY" energy). |
| `CommandCounter` | Giant split-color numeral rotated 90° CCW, bleeding off the top-right like the reference, with an upright-letter vertical label over its edge. |
| `HudPanel` | Bottom-right stat rows + key hints. |
| `GrungeBackdrop` | Painterly red/black backdrop — pure CSS/SVG, no image assets. |
| `CompassCircle`, `ScratchArrows` | Decorative garnish. |

## Theming

Override any token after importing `tokens.css`:

```css
:root {
  --bsm-blood: #14405c;             /* make it blue */
  --bsm-splash-crimson: #1e88e5;
  --bsm-font-display: "Abril Fatface", serif;
  --bsm-breathe-dur: 5s;            /* slower breathing */
  --bsm-splash-dur: 6s;             /* slower paint-blob breathing */
  --bsm-rough-scale: 0;             /* disable edge distress (perf) */
  --bsm-wash-clip: none;            /* untear the backdrop's crimson mass */
}
```

`--bsm-wash-clip` is the one shape token: `GrungeBackdrop` cuts its wash with it,
and `PigmentField maskToWash` cuts the canvas with the same value, so the painted
mass and the simulated pigment share a single torn edge. Change it in one place
and both follow.

## Accessibility & motion

- Menu renders `role="menu"` / `role="menuitem"` with `aria-activedescendant`;
  full keyboard traversal.
- Letter spans are `aria-hidden`; the word carries `aria-label`.
- `prefers-reduced-motion: reduce` disables the wobble and snap-speeds
  transitions; the static distressed look is preserved. `SplashHighlight`'s idle
  breathe scales with `--bsm-breathe-amp`, which the media query zeroes, and the
  animation is dropped outright rather than left running at zero amplitude.
- The canvas effects honour it too: `PaintSplash` and `PigmentField` each paint
  a single static frame and start no animation loop. `PigmentField` also
  subscribes to the media query, so toggling the preference mid-session takes
  effect without a reload, and it stops reacting to the wheel entirely.
- `PigmentField` pauses its loop while the tab is hidden and clamps catch-up to
  4 simulation steps per frame, so returning to a backgrounded tab never
  produces a lurch.

## License

MIT. Fonts referenced (Playfair Display, Oswald) are SIL OFL via Google Fonts.
