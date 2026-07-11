import type { JSX, ReactNode } from "react";
import { BreathingText, Tagline } from "@breathing-ui/react";
import "./section.css";

export interface SectionProps {
  title: string;
  tagline: string;
  /** The section's splash color — used as the accent bar/chip. */
  accent: string;
  onBack: () => void;
  children: ReactNode;
}

/**
 * Shared section shell: breathing title, accent rule, back affordance.
 * Each section file is mostly data poured into this.
 */
export function Section({ title, tagline, accent, onBack, children }: SectionProps): JSX.Element {
  return (
    <section className="pf-section" style={{ ["--accent" as string]: accent }}>
      <header className="pf-section__header">
        <button type="button" className="pf-section__back" onClick={onBack}>
          <kbd>Esc</kbd> Back
        </button>
        <BreathingText as="h1" text={title} className="pf-section__title" intensity={0.35} />
        <div className="pf-section__tagline">
          <Tagline text={tagline} active />
        </div>
        <div className="pf-section__rule" />
      </header>
      <div className="pf-section__body">{children}</div>
    </section>
  );
}
