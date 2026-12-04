/**
 * Four hand-authored paint-splatter variants in a 100×60 viewBox.
 * Each body is an irregular puddle contour — long flung tendrils and
 * tongues alternating with deep bite-notches — plus detached teardrop
 * flecks, so the splash reads as thrown paint even without the SVG
 * rough filter. Coordinates may spill slightly past the viewBox; the
 * splash renders with overflow visible.
 */

export interface BlobVariant {
  /** main splash body */
  body: string;
  /** detached splatter flecks: small closed SVG paths (teardrops/commas) */
  drops: string[];
}

export const BLOBS: BlobVariant[] = [
  {
    // horizontal streak, long thin tendril flung off the top-right
    body:
      "M6,28 C3,20 12,22 13,14 C11,8 20,11 24,4 C28,-1 31,10 38,8 " +
      "C43,7 45,0 50,3 C55,6 61,2 66,7 C69,10 64,14 71,15 " +
      "C80,16 90,8 100,5 C102,8 92,16 87,17 C93,22 99,26 98,32 " +
      "C97,37 89,35 91,41 C94,48 84,44 82,52 C80,58 72,50 66,55 " +
      "C61,59 57,50 48,54 C42,57 40,49 33,55 C27,60 26,50 18,51 " +
      "C10,52 13,44 7,41 C1,38 8,34 6,28 Z",
    drops: [
      "M103,10 C106,8 109,11 106,13 C103,15 101,12 103,10 Z",
      "M0,14 C3,11 7,14 4,17 C1,19 -2,16 0,14 Z",
      "M94,24 C97,23 99,25 97,27 C95,28 92,26 94,24 Z",
      "M12,58 C15,56 19,58 16,61 C13,63 10,60 12,58 Z",
      "M74,59 C77,57 80,60 77,62 C75,63 72,61 74,59 Z",
      "M44,-3 C47,-5 50,-3 48,0 C46,2 43,-1 44,-3 Z",
    ],
  },
  {
    // rounder puddle with long drips pulled off the bottom edge
    body:
      "M8,20 C5,12 16,15 20,7 C23,0 29,12 37,4 C42,-2 46,12 53,4 " +
      "C58,-3 64,11 70,4 C76,-2 81,10 88,7 C95,5 98,13 95,19 " +
      "C92,24 100,26 97,32 C94,39 87,36 88,43 C89,50 80,45 78,52 " +
      "C76,58 71,49 65,52 C63,58 58,64 55,56 C52,49 47,53 44,58 " +
      "C41,64 38,53 32,53 C25,53 24,58 19,54 C13,50 16,45 10,42 " +
      "C3,39 10,28 8,20 Z",
    drops: [
      "M100,42 C104,40 106,44 102,46 C99,47 97,44 100,42 Z",
      "M1,34 C4,31 8,34 5,37 C2,40 -1,37 1,34 Z",
      "M57,63 C60,61 63,63 60,66 C58,68 55,65 57,63 Z",
      "M28,-2 C31,-4 34,-2 32,1 C30,3 27,0 28,-2 Z",
      "M86,58 C88,56 91,58 89,60 C87,62 84,60 86,58 Z",
      "M47,64 C49,63 51,65 49,66 C47,67 46,65 47,64 Z",
    ],
  },
  {
    // splayed puddle with a thin tendril reaching off the left edge
    body:
      "M1,32 C-1,28 7,28 5,23 C3,18 12,20 13,13 C14,7 21,11 25,5 " +
      "C28,0 33,9 40,6 C46,3 48,10 55,8 C63,5 66,12 75,8 " +
      "C81,5 88,11 91,15 C97,19 91,25 97,29 C101,33 93,39 89,40 " +
      "C93,47 83,46 79,51 C74,57 68,49 61,53 C55,57 51,49 43,53 " +
      "C36,57 33,49 26,52 C19,55 17,48 12,45 C6,41 5,37 1,32 Z",
    drops: [
      "M-3,18 C0,15 4,18 1,21 C-2,23 -5,20 -3,18 Z",
      "M99,8 C102,6 105,9 102,11 C100,13 97,10 99,8 Z",
      "M101,42 C104,40 106,43 103,45 C101,47 99,44 101,42 Z",
      "M42,60 C45,58 48,60 46,63 C44,65 41,62 42,60 Z",
      "M16,-2 C19,-4 22,-2 20,1 C18,3 15,0 16,-2 Z",
      "M88,56 C90,55 92,57 90,58 C88,59 87,57 88,56 Z",
    ],
  },
  {
    // diagonal sprawl, tongues flung along the text slant
    body:
      "M10,16 C7,8 18,11 23,5 C27,0 33,7 40,3 C46,-1 49,8 57,4 " +
      "C63,1 66,8 73,5 C80,1 84,12 92,9 C100,7 101,14 97,20 " +
      "C93,25 101,28 98,34 C95,42 86,38 85,45 C84,52 75,47 69,51 " +
      "C62,56 58,48 51,53 C44,58 41,49 33,53 C26,57 23,49 17,50 " +
      "C8,51 11,42 13,36 C15,30 12,24 10,16 Z",
    drops: [
      "M2,8 C5,5 9,8 6,11 C3,13 0,10 2,8 Z",
      "M102,26 C105,24 107,27 104,29 C102,31 100,28 102,26 Z",
      "M62,-3 C65,-5 68,-3 66,0 C64,2 61,-1 62,-3 Z",
      "M24,59 C27,57 30,59 28,62 C26,64 23,61 24,59 Z",
      "M96,46 C99,44 102,47 99,49 C97,51 94,48 96,46 Z",
      "M8,55 C10,54 12,56 10,57 C8,58 7,56 8,55 Z",
    ],
  },
];

function hash2d(ix: number, iy: number, seed: number): number {
  let h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function noise2d(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy, seed) + (hash2d(ix + 1, iy, seed) - hash2d(ix, iy, seed)) * u;
  const b = hash2d(ix, iy + 1, seed) + (hash2d(ix + 1, iy + 1, seed) - hash2d(ix, iy + 1, seed)) * u;
  return (a + (b - a) * v) * 2 - 1;
}

/**
 * Bake organic displacement directly into a closed M/C/Z SVG path so animated
 * splashes keep roughened paint edges without per-frame feTurbulence raster.
 */
function roughenCubicPath(d: string, stepsPerSegment: number, amp: number, seed: number): string {
  const nums = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number);
  if (!nums || nums.length < 8) return d;
  const pts: string[] = [];
  let cx = nums[0]!;
  let cy = nums[1]!;
  for (let i = 2; i + 5 < nums.length; i += 6) {
    const x1 = nums[i]!;
    const y1 = nums[i + 1]!;
    const x2 = nums[i + 2]!;
    const y2 = nums[i + 3]!;
    const x3 = nums[i + 4]!;
    const y3 = nums[i + 5]!;
    for (let s = 0; s < stepsPerSegment; s++) {
      const t = s / stepsPerSegment;
      const mt = 1 - t;
      const mt2 = mt * mt;
      const t2 = t * t;
      const x = mt2 * mt * cx + 3 * mt2 * t * x1 + 3 * mt * t2 * x2 + t2 * t * x3;
      const y = mt2 * mt * cy + 3 * mt2 * t * y1 + 3 * mt * t2 * y2 + t2 * t * y3;
      const dx = (noise2d(x * 0.22, y * 0.22, seed) + 0.5 * noise2d(x * 0.55, y * 0.55, seed + 19)) * amp;
      const dy = (noise2d(x * 0.22, y * 0.22, seed + 7) + 0.5 * noise2d(x * 0.55, y * 0.55, seed + 31)) * amp;
      pts.push(`${(x + dx).toFixed(2)},${(y + dy).toFixed(2)}`);
    }
    cx = x3;
    cy = y3;
  }
  return pts.length ? `M${pts[0]} L${pts.slice(1).join(" L")} Z` : d;
}

/** Pre-roughened versions of BLOBS (computed once at module load). */
export const ROUGH_BLOBS: BlobVariant[] = BLOBS.map((blob, idx) => ({
  body: roughenCubicPath(blob.body, 7, 1.35, 3 + idx * 17),
  drops: blob.drops.map((drop, j) => roughenCubicPath(drop, 4, 0.45, 97 + idx * 31 + j * 13)),
}));
