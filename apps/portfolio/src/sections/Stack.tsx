import type { JSX } from "react";
import { Section, type SectionProps } from "./Section";
import { STACK } from "../content";

type Props = Omit<SectionProps, "children">;

export function Stack(props: Props): JSX.Element {
  return (
    <Section {...props}>
      <ul className="pf-cards">
        {STACK.map((g) => (
          <li className="pf-card" key={g.group}>
            <h3>{g.group}</h3>
            <div className="pf-card__meta">
              {g.items.map((it) => (
                <span className="pf-chip" key={it}>
                  {it}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
