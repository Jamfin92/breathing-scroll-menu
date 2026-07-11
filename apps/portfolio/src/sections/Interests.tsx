import type { JSX } from "react";
import { Section, type SectionProps } from "./Section";
import { INTERESTS } from "../content";

type Props = Omit<SectionProps, "children">;

export function Interests(props: Props): JSX.Element {
  return (
    <Section {...props}>
      <ul className="pf-cards">
        {INTERESTS.map((i) => (
          <li className="pf-card" key={i.title}>
            <h3>{i.title}</h3>
            <p>{i.note}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
