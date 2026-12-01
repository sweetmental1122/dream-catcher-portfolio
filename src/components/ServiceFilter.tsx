"use client";

import { useState } from "react";
import { ServiceCard, type ServiceCardData } from "./ServiceCard";

type Props = {
  cards: ServiceCardData[];
  groups: { key: string; label: string; count: number }[];
  labels: { all: string; filterLabel: string; from: string; delivery: string; more: string };
};

export function ServiceFilter({ cards, groups, labels }: Props) {
  const [group, setGroup] = useState("all");
  const shown = group === "all" ? cards : cards.filter((c) => c.group === group);

  return (
    <>
      <div className="tabs" role="tablist" aria-label={labels.filterLabel}>
        {[{ key: "all", label: labels.all, count: cards.length }, ...groups].map((g) => (
          <button
            key={g.key}
            type="button"
            role="tab"
            aria-selected={group === g.key}
            className={`tab grp-${g.key}${group === g.key ? " is-active" : ""}`}
            onClick={() => setGroup(g.key)}
          >
            {g.label}
            <span className="tab__count">{g.count}</span>
          </button>
        ))}
      </div>
      <ul className="service-grid">
        {shown.map((card) => (
          <li key={card.slug}>
            <ServiceCard card={card} labels={labels} />
          </li>
        ))}
      </ul>
    </>
  );
}
