import { useMemo, type CSSProperties, type JSX } from "react";
import { hashText, letterJitters } from "./jitter";
import "./breathing-text.css";

export interface BreathingTextProps {
  text: string;
  /** Deterministic jitter seed; defaults to a hash of the text. */
  seed?: number;
  /** 0–1 amplitude of the idle breathing wobble. Default 0.6. */
  intensity?: number;
  /** 0–1 amplitude of the static per-letter distress. Default 0.5. */
  jitter?: number;
  as?: "span" | "h1" | "h2" | "div";
  className?: string;
}

/**
 * A word set in huge display serif where every letter is individually
 * tilted, shifted and scaled (static distress) and slowly undulates
 * (the "breathing"). Screen readers get the plain text via aria-label.
 */
export function BreathingText({
  text,
  seed,
  intensity = 0.6,
  jitter = 0.5,
  as: Tag = "span",
  className,
}: BreathingTextProps): JSX.Element {
  const jitters = useMemo(
    () => letterJitters(text, seed ?? hashText(text), jitter),
    [text, seed, jitter],
  );

  const level =
    intensity <= 0 ? "none" : intensity <= 0.45 ? "subtle" : "normal";

  return (
    <Tag
      className={[
        "bsm-breathing-text",
        level !== "normal" ? `bsm-breathing-text--${level}` : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={text}
    >
      {jitters.map((j, i) => {
        const ch = text[i]!;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={ch === " " ? "bsm-letter bsm-letter--space" : "bsm-letter"}
            style={
              {
                "--i": i,
                "--lr": `${j.rot.toFixed(2)}deg`,
                "--ldy": `${j.dy.toFixed(3)}em`,
                "--ls": j.scale.toFixed(3),
                "--ldur": `${j.dur.toFixed(2)}s`,
              } as CSSProperties
            }
          >
            {ch === " " ? "\u00a0" : ch}
          </span>
        );
      })}
    </Tag>
  );
}
