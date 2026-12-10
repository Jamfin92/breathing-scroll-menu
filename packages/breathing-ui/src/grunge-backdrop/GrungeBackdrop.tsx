import { useEffect, useState, type JSX, type ReactNode } from "react";
import { mulberry32 } from "../breathing-text/jitter";
import "./grunge-backdrop.css";

export interface GrungeBackdropProps {
  children?: ReactNode;
  /** Contain inside a positioned parent (`position: absolute`) instead of the viewport (`position: fixed`). Default `false`. */
  contained?: boolean;
  className?: string;
}

interface BackdropTextures {
  fine: string;
  blotch: string;
}

let cachedTextures: BackdropTextures | null = null;

function createFineNoiseTile(size = 128): string {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const rand = mulberry32(0x4f1bbcdc);
  for (let i = 0; i < data.length; i += 4) {
    // Two-sample triangular distribution matches 2-octave fractalNoise contrast.
    const v = Math.round(((rand() + rand()) * 0.5) * 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

function createBlotchTexture(w = 192, h = 108): string {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(w, h);
  const data = img.data;

  // 3-octave value noise matching feTurbulence baseFrequency="0.006 0.012" numOctaves="3" seed="7"
  const gridW = 32;
  const gridH = 32;
  const mask = 31;
  const lattice = new Float32Array(gridW * gridH);
  const rand = mulberry32(7);
  for (let i = 0; i < lattice.length; i++) lattice[i] = rand();

  function sample(x: number, y: number): number {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const x0 = xi & mask;
    const y0 = yi & mask;
    const x1 = (x0 + 1) & mask;
    const y1 = (y0 + 1) & mask;
    const r0 = y0 * gridW;
    const r1 = y1 * gridW;
    const a = lattice[r0 + x0]! + (lattice[r0 + x1]! - lattice[r0 + x0]!) * u;
    const b = lattice[r1 + x0]! + (lattice[r1 + x1]! - lattice[r1 + x0]!) * u;
    return a + (b - a) * v;
  }

  // Approximate 1440x900 viewport frequencies: 1440*0.006 ≈ 8.6 cycles, 900*0.012 ≈ 10.8 cycles
  const sx = 8.6 / w;
  const sy = 10.8 / h;
  for (let y = 0; y < h; y++) {
    const ny = y * sy;
    for (let x = 0; x < w; x++) {
      const nx = x * sx;
      const n =
        (sample(nx, ny) +
          0.5 * sample(nx * 2, ny * 2) +
          0.25 * sample(nx * 4, ny * 4)) /
        1.75;
      const v = Math.max(0, Math.min(255, Math.round(n * 255)));
      const p = (y * w + x) << 2;
      data[p] = v;
      data[p + 1] = v;
      data[p + 2] = v;
      data[p + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

function getTextures(): BackdropTextures | null {
  if (typeof document === "undefined") return null;
  if (!cachedTextures) {
    cachedTextures = {
      fine: createFineNoiseTile(128),
      blotch: createBlotchTexture(192, 108),
    };
  }
  return cachedTextures;
}

/**
 * Full-viewport painterly red/black backdrop built from CSS gradients and
 * cached deterministic noise textures — no external image assets and no
 * per-frame SVG turbulence rasterization.
 * `children` renders above the texture layers (hero art, ornaments…).
 */
export function GrungeBackdrop({
  children,
  contained = false,
  className,
}: GrungeBackdropProps): JSX.Element {
  const [textures, setTextures] = useState<BackdropTextures | null>(() => getTextures());

  useEffect(() => {
    if (!textures) setTextures(getTextures());
  }, [textures]);

  return (
    <div
      className={["bsm-backdrop", contained ? "bsm-backdrop--contained" : "", className]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      <div className="bsm-backdrop__wash" />
      <div className="bsm-backdrop__mottle" />
      <div
        className="bsm-backdrop__noise"
        style={textures?.fine ? { backgroundImage: `url(${textures.fine})` } : undefined}
      />
      <div
        className="bsm-backdrop__blotch"
        style={textures?.blotch ? { backgroundImage: `url(${textures.blotch})` } : undefined}
      />
      <div className="bsm-backdrop__vignette" />
      {children != null && <div className="bsm-backdrop__slot">{children}</div>}
    </div>
  );
}
