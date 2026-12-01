import generated from "./siteWorks.generated.json";
import { projects } from "./works";
import type { Localized } from "./types";

/**
 * ─────────────────────────────────────────────────────────────
 *  Site works (制作実績), grouped by industry.
 *
 *  The list itself is scripts/site-works.txt. `npm run capture` screenshots
 *  each site's first view and writes siteWorks.generated.json, which this
 *  file reads. To fix a card title by hand, add "titleOverride" to that
 *  entry in the JSON — the next capture keeps it.
 * ─────────────────────────────────────────────────────────────
 */

export type SiteWork = {
  slug: string;
  url: string;
  category: number;
  sub: string | null;
  title: string;
  /** English title, where the old portfolio had one. */
  titleEn?: string;
  image: string | null;
  host: string;
  /** Written description, where the old portfolio had one for this site. */
  summary?: Localized;
};

export type WorkCategory = {
  no: number;
  key: string;
  label: Localized;
  count: number;
};

/** English names for the categories in site-works.txt, by number. */
const CATEGORY_EN: Record<number, string> = {
  1: "Education & schools",
  2: "Nursery & kids",
  3: "Medical & clinics",
  4: "Welfare & care",
  5: "Recruiting & HR",
  6: "Construction & real estate",
  7: "Home services",
  8: "Travel, hotels & tourism",
  9: "Bridal & photo studios",
  10: "Food & drink",
  11: "Agriculture & fisheries",
  12: "Games, entertainment & publishing",
  13: "Web & creative studios",
  14: "Marketing & events",
  15: "IT, SaaS & tech",
  16: "Manufacturing & B2B",
  17: "Automotive",
  18: "Law & professional services",
  19: "Finance & investment",
  20: "Beauty & cosmetics",
  21: "Fashion & eyewear",
  22: "E-commerce & retail",
  23: "Portals, media & matching",
  24: "Public & cultural",
  25: "Sports & racing",
  26: "Web3 & NFT",
  27: "International corporate",
  28: "Corporate, LP & apps",
};

/** Sub-category labels in English (the Japanese comes from the list file). */
const SUB_EN: Record<string, string> = {
  "病院・一般クリニック": "Hospitals & clinics",
  歯科: "Dental",
  "整骨院・接骨院": "Osteopathy",
  動物病院: "Veterinary",
  美容医療: "Aesthetic medicine",
  "飲食店・カフェ": "Restaurants & cafés",
  "食品・菓子・飲料メーカー／食品EC": "Food makers & food e-commerce",
  "マッチング・恋活": "Matching & dating",
  "メディア・ポータル": "Media & portals",
};

type GeneratedSite = {
  slug: string;
  url: string;
  category: number;
  categoryName: string;
  sub: string | null;
  title: string;
  image: string | null;
};

// Only sites whose top page actually loaded and was captured (scripts/capture-sites.mjs);
// a site that did not load is left out of the portfolio.
const raw = (generated as { sites: (GeneratedSite & { ok?: boolean })[] }).sites.filter((s) => s.image && s.ok !== false);

const key = (url: string) => {
  const u = new URL(url);
  return (u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, "")).toLowerCase();
};
const legacy = new Map(projects.filter((p) => p.liveUrl).map((p) => [key(p.liveUrl!), p]));

export const siteWorks: SiteWork[] = raw.map((site) => {
  const old = legacy.get(key(site.url));
  return {
    slug: site.slug,
    url: site.url,
    category: site.category,
    sub: site.sub,
    // A title written for the old portfolio beats a scraped <title>.
    title: old ? old.title.ja : site.title,
    titleEn: old?.title.en,
    image: site.image,
    host: new URL(site.url).host.replace(/^www\./, ""),
    summary: old?.summary,
  };
});

export const workCategories: WorkCategory[] = (() => {
  const byNo = new Map<number, WorkCategory>();
  for (const site of raw) {
    const existing = byNo.get(site.category);
    if (existing) {
      existing.count += 1;
      continue;
    }
    byNo.set(site.category, {
      no: site.category,
      key: `c${String(site.category).padStart(2, "0")}`,
      label: { ja: site.categoryName, en: CATEGORY_EN[site.category] ?? site.categoryName },
      count: 1,
    });
  }
  return [...byNo.values()].sort((a, b) => a.no - b.no);
})();

export function subLabel(sub: string): Localized {
  return { ja: sub, en: SUB_EN[sub] ?? sub };
}

/** The career projects (system development), shown as their own category. */
export const systemProjects = projects.filter((p) => !p.liveUrl).sort((a, b) => a.order - b.order);
