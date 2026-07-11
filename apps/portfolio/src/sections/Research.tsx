import type { JSX } from "react";
import { Section, type SectionProps } from "./Section";
import { RESEARCH } from "../content";

type Props = Omit<SectionProps, "children">;

export function Research(props: Props): JSX.Element {
  return (
    <Section {...props}>
      <ul className="pf-cards">
        {RESEARCH.map((r) => (
          <li className="pf-card" key={r.title}>
            <span className="pf-card__status">{r.status}</span>
            <h3>{r.title}</h3>
            <p>{r.summary}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
