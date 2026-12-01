"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { Icon } from "./Icon";

export type SiteCardData = {
  slug: string;
  title: string;
  host: string;
  url: string;
  image: string | null;
  cat: string;
  catLabel: string;
  sub?: string;
  summary?: string;
};

export type SystemCardData = {
  slug: string;
  title: string;
  summary: string;
  image: string;
  href: string;
  stack: string[];
  year?: string;
};

type Labels = {
  all: string;
  systems: string;
  filterLabel: string;
  search: string;
  showMore: string;
  visit: string;
  detail: string;
  empty: string;
  noImage: string;
  count: string;
  viewAll: string;
};

type Props = {
  sites: SiteCardData[];
  systems: SystemCardData[];
  categories: { key: string; label: string; count: number }[];
  labels: Labels;
  /** Home preview: fewer cards, no search, a link to the full page. */
  preview?: { href: string; total: number };
};

const STEP_FULL = 24;
const STEP_PREVIEW = 9;

export function WorksExplorer({ sites, systems, categories, labels, preview }: Props) {
  const [cat, setCat] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(preview ? STEP_PREVIEW : STEP_FULL);
  const q = useDeferredValue(query.trim().toLowerCase());

  const showSystems = cat === "systems" || (cat === "all" && !q && !preview);

  const filtered = useMemo(() => {
    if (cat === "systems") return [];
    // "All": take one site from each industry in turn, so the first rows mix every category.
    if (cat === "all" && !q) {
      const byCat = new Map<string, SiteCardData[]>();
      for (const s of sites) byCat.set(s.cat, [...(byCat.get(s.cat) ?? []), s]);
      const queues = [...byCat.values()];
      const mixed: SiteCardData[] = [];
      for (let i = 0; mixed.length < sites.length; i++)
        for (const list of queues) {
          const site = list[i];
          if (site) mixed.push(site);
        }
      return mixed;
    }
    return sites.filter(
      (s) =>
        (cat === "all" || s.cat === cat) &&
        (!q || s.title.toLowerCase().includes(q) || s.host.includes(q) || s.catLabel.toLowerCase().includes(q)),
    );
  }, [sites, cat, q]);

  const select = (key: string) => {
    setCat(key);
    setLimit(preview ? STEP_PREVIEW : STEP_FULL);
  };

  const tabs = [
    { key: "all", label: labels.all, count: sites.length + systems.length },
    { key: "systems", label: labels.systems, count: systems.length },
    ...categories,
  ];

  return (
    <div className="works">
      <div className="works__controls">
        <div className="tabs tabs--wrap" role="tablist" aria-label={labels.filterLabel}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={cat === tab.key}
              className={`tab${cat === tab.key ? " is-active" : ""}`}
              onClick={() => select(tab.key)}
            >
              {tab.label}
              <span className="tab__count">{tab.count}</span>
            </button>
          ))}
        </div>
        {!preview && (
          <label className="search">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={query}
              placeholder={labels.search}
              aria-label={labels.search}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(STEP_FULL);
              }}
            />
          </label>
        )}
      </div>

      {showSystems && (
        <ul className="system-grid">
          {systems.map((p) => (
            <li key={p.slug}>
              <Link href={p.href} className="system-card card-pro" data-lift>
                <div className="system-card__media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" width={1900} height={908} loading="lazy" decoding="async" />
                </div>
                <div className="system-card__body">
                  <span className="chip-cat">
                    {labels.systems}
                    {p.year ? ` · ${p.year}` : ""}
                  </span>
                  <h3>{p.title}</h3>
                  <p>{p.summary}</p>
                  <ul className="tech-list">
                    {p.stack.slice(0, 5).map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <span className="link-more">
                    {labels.detail}
                    <span className="round-arrow" aria-hidden="true">
                      <Icon name="arrow" size={15} />
                    </span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {cat !== "systems" &&
        (filtered.length === 0 ? (
          <p className="works__empty">{labels.empty}</p>
        ) : (
          <ul className="site-grid">
            {filtered.slice(0, limit).map((s) => (
              <li key={s.slug}>
                <a className="site-card card-pro" href={s.url} target="_blank" rel="noopener noreferrer" data-lift>
                  <div className="site-card__media">
                    {s.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.image} alt="" width={960} height={600} loading="lazy" decoding="async" />
                    ) : (
                      <span className="site-card__placeholder">
                        <Icon name="monitor" size={28} />
                        <span>{s.host}</span>
                        <small>{labels.noImage}</small>
                      </span>
                    )}
                  </div>
                  <div className="site-card__body">
                    <span className="chip-cat">
                      {s.catLabel}
                      {s.sub ? ` / ${s.sub}` : ""}
                    </span>
                    <h3>{s.title}</h3>
                    {s.summary && <p className="site-card__summary">{s.summary}</p>}
                    <p className="site-card__host">
                      <span>{s.host}</span>
                      <span className="site-card__visit">
                        {labels.visit} <Icon name="external" size={14} />
                      </span>
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        ))}

      <div className="works__more">
        {cat !== "systems" && filtered.length > limit && (
          <button type="button" className="btn btn--glass" onClick={() => setLimit((l) => l + (preview ? STEP_PREVIEW * 2 : STEP_FULL))}>
            {labels.showMore}
            <span className="works__remaining">
              {filtered.length - limit}
              {labels.count}
            </span>
          </button>
        )}
        {preview && (
          <Link className="btn btn--brand" href={preview.href}>
            {labels.viewAll} ({preview.total}
            {labels.count}) <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </div>
  );
}
