import type { JSX } from "react";
import { Section, type SectionProps } from "./Section";
import { ABOUT } from "../content";

type Props = Omit<SectionProps, "children">;

export function AboutMe(props: Props): JSX.Element {
  return (
    <Section {...props}>
      <div className="pf-prose">
        {ABOUT.paragraphs.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </div>
      <ul className="pf-timeline">
        {ABOUT.timeline.map((t) => (
          <li key={t.year}>
            <span className="year">{t.year}</span>
            <span>{t.event}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
