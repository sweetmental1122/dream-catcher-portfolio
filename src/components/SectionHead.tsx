import { Reveal } from "./Reveal";

type Props = {
  no: string;
  eyebrow: string;
  title: string;
  lead?: string;
  id?: string;
};

/** "01 SERVICES" pill, display heading, one-line lead — the head of every section. */
export function SectionHead({ no, eyebrow, title, lead, id }: Props) {
  return (
    <Reveal className="section-head">
      <p className="eyebrow-pill">
        <span className="eyebrow-pill__no">{no}</span>
        <span>{eyebrow}</span>
      </p>
      <h2 className="section-title" id={id}>
        {title.split("\n").map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </h2>
      {lead && <p className="section-lead">{lead}</p>}
    </Reveal>
  );
}
