import { notFound } from "next/navigation";
import { Hero } from "@/components/Hero";
import { CareerSection, ContactSection, ProcessSection, SkillsSection } from "@/components/HomeSections";
import { SectionHead } from "@/components/SectionHead";
import { ServiceFilter } from "@/components/ServiceFilter";
import { Shell } from "@/components/Shell";
import { WorksExplorer } from "@/components/WorksExplorer";
import { profile } from "@/content/profile";
import { priceNote, SERVICE_GROUPS, services } from "@/content/services";
import { site, siteUrl } from "@/content/site";
import { t } from "@/content/types";
import { LOCALES, isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { toServiceCard } from "@/lib/cards";
import { worksProps } from "@/lib/works";

type Props = { params: Promise<{ lang: string }> };

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const works = worksProps(lang, dict);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": `${siteUrl}/#organization`,
        name: site.name,
        url: siteUrl,
        email: site.email,
        description: t(site.description, lang),
        areaServed: t(site.location, lang),
        knowsLanguage: [...LOCALES],
        sameAs: site.social.map((item) => item.href),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: dict.services.title,
          itemListElement: services.map((s) => ({
            "@type": "Offer",
            name: t(s.title, lang),
            price: s.price,
            priceCurrency: "JPY",
            url: `${siteUrl}${localePath(lang, `/services/${s.slug}`)}`,
          })),
        },
      },
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: site.name,
        jobTitle: site.jobTitle,
        knowsAbout: profile.skillGroups.flatMap((group) => group.skills),
        worksFor: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: site.name,
        url: siteUrl,
        inLanguage: lang,
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <Shell locale={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero locale={lang} dict={dict} />

      <section className="section" id="services" aria-labelledby="services-title">
        <div className="container">
          <SectionHead no="01" eyebrow={dict.services.eyebrow} title={dict.services.title} lead={dict.services.lead} id="services-title" />
          <ServiceFilter
            cards={services.map((s) => toServiceCard(s, lang))}
            groups={SERVICE_GROUPS.map((g) => ({
              key: g.key,
              label: t(g.label, lang),
              count: services.filter((s) => s.group === g.key).length,
            }))}
            labels={{
              all: dict.services.all,
              filterLabel: dict.services.filterLabel,
              from: dict.services.from,
              delivery: dict.services.delivery,
              more: dict.services.more,
            }}
          />
          <p className="footnote">※ {t(priceNote, lang)}</p>
        </div>
      </section>

      <section className="section" id="works" aria-labelledby="works-title">
        <div className="container">
          <SectionHead no="02" eyebrow={dict.works.eyebrow} title={dict.works.title} lead={dict.works.lead} id="works-title" />
          <WorksExplorer
            sites={works.sites}
            systems={works.systems}
            categories={works.categories}
            labels={works.labels}
            preview={{ href: localePath(lang, "/works"), total: works.total }}
          />
        </div>
      </section>

      <ProcessSection locale={lang} dict={dict} />
      <SkillsSection locale={lang} dict={dict} />
      <CareerSection locale={lang} dict={dict} />
      <ContactSection locale={lang} dict={dict} />
    </Shell>
  );
}
