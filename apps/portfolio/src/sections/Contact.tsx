import type { JSX } from "react";
import { Section, type SectionProps } from "./Section";
import { CONTACT } from "../content";

type Props = Omit<SectionProps, "children">;

export function Contact(props: Props): JSX.Element {
  return (
    <Section {...props}>
      <ul className="pf-contact-list">
        {CONTACT.map((c) => (
          <li key={c.channel}>
            <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
              <span className="channel">{c.channel}</span>
              <span className="value">{c.value}</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
