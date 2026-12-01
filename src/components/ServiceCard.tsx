import Link from "next/link";
import { Icon, type IconName } from "./Icon";

export type ServiceCardData = {
  slug: string;
  no: string;
  group: string;
  groupLabel: string;
  title: string;
  subtitle: string;
  tech: string[];
  price: string;
  days: string;
  href: string;
  image: string;
};

export const GROUP_ICON: Record<string, IconName> = {
  site: "monitor",
  app: "code",
  ai: "sparkles",
  infra: "shield",
};

type Labels = { from: string; delivery: string; more: string };

/** The pricing card: banner, category, title, tech, price + lead time. */
export function ServiceCard({ card, labels }: { card: ServiceCardData; labels: Labels }) {
  const shown = card.tech.slice(0, 5);
  const rest = card.tech.length - shown.length;
  return (
    <Link href={card.href} className={`service-card card-pro grp-${card.group}`} data-lift>
      <div className="service-card__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={card.image} alt="" width={1600} height={900} loading="lazy" decoding="async" />
        <span className="service-card__icon" aria-hidden="true">
          <Icon name={GROUP_ICON[card.group] ?? "layers"} size={20} />
        </span>
      </div>
      <div className="service-card__body">
        <span className="chip-cat">{card.groupLabel}</span>
        <h3>{card.title}</h3>
        <p>{card.subtitle}</p>
        <ul className="tech-list">
          {shown.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
          {rest > 0 && <li className="tech-list__more">+{rest}</li>}
        </ul>
        <div className="service-card__foot">
          <div>
            <p className="service-card__price">
              {card.price}
              <small>{labels.from}</small>
            </p>
            <p className="service-card__days">
              {labels.delivery} <b>{card.days}</b>
              {labels.from}
            </p>
          </div>
          <span className="service-card__more">
            {labels.more}
            <span className="round-arrow" aria-hidden="true">
              <Icon name="arrow" size={16} />
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
