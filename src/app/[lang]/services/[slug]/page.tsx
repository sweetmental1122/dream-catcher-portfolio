import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { ServiceCard } from "@/components/ServiceCard";
import { GROUP_ICON } from "@/components/ServiceCard";
import { Shell } from "@/components/Shell";
import {
  formatDays,
  formatPrice,
  getService,
  groupLabel,
  priceNote,
  serviceImage,
  services,
  stackItems,
} from "@/content/services";
import { site, siteUrl } from "@/content/site";
import { t, type Localized } from "@/content/types";
import { LOCALES, isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { toServiceCard } from "@/lib/cards";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => services.map((s) => ({ lang, slug: s.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const service = getService(slug);
  if (!isLocale(lang) || !service) return {};
  return {
    title: t(service.title, lang),
    description: `${t(service.subtitle, lang)} — ${t(service.lead, lang)}`,
    alternates: {
      canonical: localePath(lang, `/services/${slug}`),
      languages: Object.fromEntries(LOCALES.map((l) => [l, localePath(l, `/services/${slug}`)])),
    },
    openGraph: { images: [{ url: serviceImage(slug), width: 1200, height: 900 }] },
  };
}

function Section({ no, title, children }: { no: number; title: string; children: React.ReactNode }) {
  return (
    <section className="detail-section">
      <Reveal className="detail-section__head">
        <span className="detail-section__no">{String(no).padStart(2, "0")}</span>
        <h2>{title}</h2>
      </Reveal>
      {children}
    </section>
  );
}

export default async function ServicePage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const service = getService(slug);
  if (!service) notFound();
  const dict = getDictionary(lang);
  const L = (v: Localized) => t(v, lang);
  const home = localePath(lang);
  const featured = 1; // the middle plan, as on most price tables
  const related = services.filter((s) => s.group === service.group && s.slug !== service.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: L(service.title),
    description: L(service.lead),
    provider: { "@type": "Person", name: site.name, url: siteUrl },
    offers: service.plans.map((p) => ({
      "@type": "Offer",
      name: L(p.name),
      price: p.price,
      priceCurrency: "JPY",
      description: L(p.summary),
    })),
  };

  return (
    <Shell locale={lang} solidHeader>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className={`detail-hero grp-${service.group}`}>
        <div className="container">
          <nav className="breadcrumb" aria-label="breadcrumb">
            <ol>
              <li>
                <Link href={home}>{site.name}</Link>
              </li>
              <li>
                <Link href={`${home}#services`}>{dict.service.breadcrumbServices}</Link>
              </li>
              <li aria-current="page">{L(groupLabel(service.group))}</li>
            </ol>
          </nav>
          <div className="detail-hero__grid">
            <div>
              <p className="detail-hero__meta">
                <span className="chip-cat">{L(groupLabel(service.group))}</span>
                <span className="detail-hero__no">No. {service.no}</span>
              </p>
              <h1 className="detail-hero__title">{L(service.title)}</h1>
              <p className="detail-hero__sub">{L(service.subtitle)}</p>
              <p className="detail-hero__lead">{L(service.lead)}</p>
              <dl className="price-box card-pro">
                <div>
                  <dt>{dict.service.price}</dt>
                  <dd>
                    {formatPrice(service.price, lang)}
                    <small>{dict.services.from}</small>
                  </dd>
                </div>
                <div>
                  <dt>{dict.service.delivery}</dt>
                  <dd>
                    {formatDays(service.days, lang)}
                    <small>{dict.services.from}</small>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="detail-hero__media card-pro">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={serviceImage(service.slug)} alt={L(service.title)} width={1200} height={900} fetchPriority="high" />
              <span className="service-card__icon" aria-hidden="true">
                <Icon name={GROUP_ICON[service.group] ?? "layers"} size={20} />
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className={`container detail grp-${service.group}`}>
        <div className="detail__main">
          <Section no={1} title={dict.service.pains}>
            <ul className="pains">
              {service.pains.map((p, i) => (
                <Reveal as="li" index={i} key={p.ja} className="card-pro">
                  <span className="pains__icon" aria-hidden="true">?</span>
                  {L(p)}
                </Reveal>
              ))}
            </ul>
          </Section>

          <Section no={2} title={dict.service.reasons}>
            <ol className="reasons">
              {service.reasons.map((r, i) => (
                <Reveal as="li" index={i % 2} key={r.title.ja} className="card-pro">
                  <span className="reasons__no">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{L(r.title)}</h3>
                  <p>{L(r.body)}</p>
                </Reveal>
              ))}
            </ol>
          </Section>

          <Section no={3} title={dict.service.compare}>
            <div className="compare card-pro">
              <table>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">{dict.service.compare}</span>
                    </th>
                    {service.plans.map((p, i) => (
                      <th scope="col" key={p.name.ja} className={i === featured ? "is-featured" : undefined}>
                        <span className="compare__plan">{L(p.name)}</span>
                        <small>{L(p.summary)}</small>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="compare__price">
                    <th scope="row">{dict.service.price}</th>
                    {service.plans.map((p, i) => (
                      <td key={p.price} className={i === featured ? "is-featured" : undefined}>
                        {formatPrice(p.price, lang)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">{dict.service.delivery}</th>
                    {service.plans.map((p, i) => (
                      <td key={p.days + "-" + i} className={i === featured ? "is-featured" : undefined}>
                        {formatDays(p.days, lang)}
                      </td>
                    ))}
                  </tr>
                  {service.rows.map((row) => (
                    <tr key={row.label.ja}>
                      <th scope="row">{L(row.label)}</th>
                      {row.values.map((v, i) => (
                        <td key={i} className={i === featured ? "is-featured" : undefined}>
                          {v === true ? (
                            <span className="yes" aria-label="✓">
                              <Icon name="check" size={16} />
                            </span>
                          ) : v === false ? (
                            <span className="no" aria-label="—">—</span>
                          ) : (
                            L(v as Localized)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section no={4} title={dict.service.options}>
            <ul className="options">
              {service.options.map((o) => (
                <li key={o.name.ja} className="card-pro">
                  <span className="options__icon" aria-hidden="true">
                    <Icon name="plus" size={16} />
                  </span>
                  <div>
                    <h3>{L(o.name)}</h3>
                    <p>{L(o.desc)}</p>
                  </div>
                  <div className="options__price">
                    <strong>{L(o.price)}</strong>
                    <small>{L(o.days)}</small>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section no={5} title={dict.service.process}>
            <ol className="steps">
              {service.process.map((s, i) => (
                <Reveal as="li" index={i % 3} key={s.title.ja}>
                  <span className="steps__no">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{L(s.title)}</h3>
                    <p>{L(s.body)}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
            {service.deliverables.length > 0 && (
              <div className="deliverables card-pro">
                <h3>
                  <Icon name="briefcase" size={18} /> {lang === "ja" ? "お渡しするもの" : "What you get"}
                </h3>
                <ul>
                  {service.deliverables.map((d) => (
                    <li key={d.ja}>
                      <Icon name="check" size={16} />
                      {L(d)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>

          <Section no={6} title={dict.service.stack}>
            <dl className="stack card-pro">
              {service.stack.map((g) => (
                <div key={g.label.ja}>
                  <dt>{L(g.label)}</dt>
                  <dd>
                    <ul className="skill-tags">
                      {stackItems(g, lang).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section no={7} title={dict.service.notes}>
            <ul className="notes card-pro">
              {service.notes.map((n) => (
                <li key={n.ja}>{L(n)}</li>
              ))}
            </ul>
          </Section>

          <Section no={8} title={dict.service.faq}>
            <div className="faq">
              {service.faqs.map((f) => (
                <details key={f.q.ja} className="card-pro">
                  <summary>
                    <span className="faq__q">Q</span>
                    {L(f.q)}
                    <span className="faq__plus" aria-hidden="true">
                      <Icon name="plus" size={16} />
                    </span>
                  </summary>
                  <p>
                    <span className="faq__a">A</span>
                    {L(f.a)}
                  </p>
                </details>
              ))}
            </div>
          </Section>
        </div>

        <aside className="detail__aside">
          <div className="plans">
            <p className="plans__title">{dict.service.plansTitle}</p>
            {service.plans.map((p, i) => (
              <div key={p.name.ja} className={`plan card-pro${i === featured ? " plan--featured" : ""}`}>
                {i === featured && <span className="plan__badge">{dict.service.recommended}</span>}
                <p className="plan__name">{L(p.name)}</p>
                <p className="plan__price">
                  {formatPrice(p.price, lang)}
                  <small>{dict.services.from}</small>
                </p>
                <p className="plan__days">
                  {dict.service.deliveryShort} {formatDays(p.days, lang)}
                  {dict.services.from}
                </p>
                <p className="plan__summary">{L(p.summary)}</p>
                {i === featured && (
                  <a className="btn btn--brand btn--block" href={`${home}#contact`}>
                    {dict.service.consult} <span aria-hidden="true">→</span>
                  </a>
                )}
              </div>
            ))}
            <p className="plans__note">※ {L(priceNote)}</p>
          </div>
        </aside>
      </div>

      <section className="container">
        <Reveal className="cta-panel">
          <h2>{L(service.cta.title)}</h2>
          <p>{L(service.cta.body)}</p>
          <div className="cta-panel__actions">
            <a className="btn btn--light" href={`${home}#contact`}>
              {dict.service.consultGeneric} <span aria-hidden="true">→</span>
            </a>
            {site.channels
              .filter((c) => c.key !== "email")
              .map((c) => (
                <a key={c.key} className="btn btn--ghost" href={c.url} target="_blank" rel="noopener noreferrer">
                  <Icon name="chat" size={16} /> {L(c.label)}
                </a>
              ))}
          </div>
        </Reveal>
      </section>

      {related.length > 0 && (
        <section className="container related">
          <h2 className="related__title">{dict.service.related}</h2>
          <ul className="service-grid">
            {related.map((s) => (
              <li key={s.slug}>
                <ServiceCard
                  card={toServiceCard(s, lang)}
                  labels={{ from: dict.services.from, delivery: dict.services.delivery, more: dict.services.more }}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Shell>
  );
}
