# breathing-scroll-menu

A Metaphor: ReFantazio–inspired **breathing scroll menu**, built as an ownable
React component library plus a demo portfolio site for an AI engineer.

- `packages/breathing-ui` — **@breathing-ui/react**: the component library.
  Ships raw TS + CSS; install from npm or copy any component folder into your
  own project (shadcn-style "own the source"). See its README for the catalog
  and copy matrix.
- `apps/portfolio` — the demo site: a full-screen top-down nav
  (PROJECTS · RESEARCH · STACK · INTERESTS · ABOUT ME · CONTACT) where each
  header is a huge breathing serif word with a paint-splash selection
  highlight, hash-routed to simple content sections. Behind it all sits a live
  canvas pigment simulation, masked to the same torn silhouette as the crimson
  backdrop so it reads as that mass of paint being alive: it swirls as you
  scroll, and its colour tracks the selected item down the page.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run typecheck  # strict TS across both workspaces
npm run build      # typecheck + production build of the portfolio
npm run preview    # serve the production build
```

## Controls (menu screen)

| Input | Action |
|---|---|
| Mouse wheel / trackpad | Move selection one item per notch, and push the backdrop pigment |
| ↑ ↓ / W S | Move selection (wraps) |
| Home / End | Jump to first / last |
| Enter / Space / click | Open the selected section |
| Esc (in a section) | Back to the menu |

Idle letterforms constantly "breathe"; `prefers-reduced-motion` users get the
static distressed look with instant transitions instead.

## Notes

- The reference video in the repo root is used as a **visual reference only** —
  no game assets, art, or fonts are shipped; the backdrop and splashes are
  original CSS/SVG and hand-written canvas, and the typefaces are OFL Google
  Fonts (Playfair Display, Oswald). No third-party rendering or animation
  libraries — the pigment simulation is plain 2D canvas.
- The portfolio content in `apps/portfolio/src/content.ts` is placeholder —
  swap in your real projects/links.
