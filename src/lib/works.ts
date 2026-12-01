import type { SiteCardData, SystemCardData } from "@/components/WorksExplorer";
import { siteWorks, subLabel, systemProjects, workCategories } from "@/content/siteWorks";
import { t } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** Everything the works explorer needs, flattened to strings for one locale. */
export function worksProps(locale: Locale, dict: Dictionary) {
  const catLabel = new Map(workCategories.map((c) => [c.no, t(c.label, locale)]));

  const sites: SiteCardData[] = siteWorks.map((s) => ({
    slug: s.slug,
    title: locale === "en" && s.titleEn ? s.titleEn : s.title,
    host: s.host,
    url: s.url,
    image: s.image,
    cat: `c${String(s.category).padStart(2, "0")}`,
    catLabel: catLabel.get(s.category) ?? "",
    sub: s.sub ? t(subLabel(s.sub), locale) : undefined,
    summary: s.summary ? t(s.summary, locale) : undefined,
  }));

  const systems: SystemCardData[] = systemProjects.map((p) => ({
    slug: p.slug,
    title: t(p.title, locale),
    summary: t(p.summary, locale),
    image: p.thumbnail.src,
    href: localePath(locale, `/works/${p.slug}`),
    stack: p.meta.stack ?? [],
    year: p.meta.year,
  }));

  const categories = workCategories.map((c) => ({ key: c.key, label: t(c.label, locale), count: c.count }));

  const labels = {
    all: dict.works.all,
    systems: dict.works.systems,
    filterLabel: dict.works.filterLabel,
    search: dict.works.search,
    showMore: dict.works.showMore,
    visit: dict.works.visit,
    detail: dict.works.detail,
    empty: dict.works.empty,
    noImage: dict.works.noImage,
    count: dict.works.count,
    viewAll: dict.works.viewAll,
  };

  return { sites, systems, categories, labels, total: sites.length + systems.length };
}
