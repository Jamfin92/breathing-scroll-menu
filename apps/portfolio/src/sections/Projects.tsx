import type { JSX } from "react";
import { Section, type SectionProps } from "./Section";
import { PROJECTS } from "../content";

type Props = Omit<SectionProps, "children">;

export function Projects(props: Props): JSX.Element {
  return (
    <Section {...props}>
      <ul className="pf-cards">
        {PROJECTS.map((p) => (
          <li className="pf-card" key={p.name}>
            <h3>{p.name}</h3>
            <p>{p.blurb}</p>
            <div className="pf-card__meta">
              {p.tech.map((t) => (
                <span className="pf-chip" key={t}>
                  {t}
                </span>
              ))}
            </div>
            {p.link != null && (
              <p style={{ marginTop: "0.9rem", marginBottom: 0 }}>
                <a href={p.link}>View →</a>
              </p>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
