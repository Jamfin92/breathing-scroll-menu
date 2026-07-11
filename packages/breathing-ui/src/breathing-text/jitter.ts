/**
 * Deterministic per-letter jitter values.
 * Seeded PRNG (mulberry32) so every render — and every reload — produces
 * the same "hand-set type" distress for the same text.
 */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash of a string (FNV-1a). Default seed for a given text. */
export function hashText(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface LetterJitter {
  /** static rotation, deg */
  rot: number;
  /** static baseline shift, em */
  dy: number;
  /** static scale */
  scale: number;
  /** breathing cycle duration, s */
  dur: number;
}

/**
 * @param jitter 0–1: amplitude of the static distress (rotation/baseline/scale spread)
 */
export function letterJitters(text: string, seed: number, jitter: number): LetterJitter[] {
  const rand = mulberry32(seed);
  return Array.from(text, () => {
    const centered = () => (rand() - 0.5) * 2; // -1..1
    return {
      rot: centered() * 6 * jitter,
      dy: centered() * 0.06 * jitter,
      scale: 1 + centered() * 0.11 * jitter,
      dur: 3.1 + rand() * 0.8,
    };
  });
}
