import type { Locale } from "@/i18n/config";
import data from "./services.json";
import type { Localized } from "./types";

/**
 * ─────────────────────────────────────────────────────────────
 *  The 21 service packages and their price tables.
 *
 *  Content lives in services.json (ja + en for every string). Prices are
 *  plain numbers: `price` / `days` on the service are the starting figures
 *  shown on the card, and each plan carries its own. Edit the JSON, then run
 *  `npm run banners` so the card artwork shows the same figures.
 * ─────────────────────────────────────────────────────────────
 */

export type ServiceGroup = "site" | "app" | "ai" | "infra";

export type Service = {
  slug: string;
  no: string;
  group: ServiceGroup;
  title: Localized;
  subtitle: Localized;
  lead: Localized;
  price: number;
  days: number;
  pains: Localized[];
  reasons: { title: Localized; body: Localized }[];
  plans: { name: Localized; price: number; days: number; summary: Localized }[];
  rows: { label: Localized; values: (boolean | Localized)[] }[];
  options: { name: Localized; desc: Localized; days: Localized; price: Localized }[];
  process: { title: Localized; body: Localized }[];
  deliverables: Localized[];
  /** `itemsEn` only where the English names differ from the Japanese ones. */
  stack: { label: Localized; items: string[]; itemsEn?: string[] }[];
  notes: Localized[];
  faqs: { q: Localized; a: Localized }[];
  cta: { title: Localized; body: Localized };
};

export const services = data as Service[];

export const SERVICE_GROUPS: { key: ServiceGroup; label: Localized }[] = [
  { key: "site", label: { ja: "サイト・EC", en: "Sites & e-commerce" } },
  { key: "app", label: { ja: "アプリ・システム", en: "Apps & systems" } },
  { key: "ai", label: { ja: "AI・自動化", en: "AI & automation" } },
  { key: "infra", label: { ja: "インフラ・品質", en: "Infrastructure & quality" } },
];

export function groupLabel(group: ServiceGroup): Localized {
  return SERVICE_GROUPS.find((g) => g.key === group)!.label;
}

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function serviceImage(slug: string): string {
  return `/images/services/${slug}.webp`;
}

/** Every technology a service uses, flattened in display order. */
export function serviceTech(service: Service, locale: Locale): string[] {
  return service.stack.flatMap((group) => stackItems(group, locale));
}

export function stackItems(group: Service["stack"][number], locale: Locale): string[] {
  return locale === "en" && group.itemsEn ? group.itemsEn : group.items;
}

export function formatPrice(value: number, locale: Locale): string {
  return locale === "ja" ? `${value.toLocaleString("ja-JP")}円` : `¥${value.toLocaleString("en-US")}`;
}

export function formatDays(value: number, locale: Locale): string {
  return locale === "ja" ? `${value}日` : `${value} day${value === 1 ? "" : "s"}`;
}

export const priceNote: Localized = {
  ja: "表示している料金は、標準的な内容での目安です。ご希望を伺ったうえで、作業を始める前に正式なお見積りをお出しします。お見積りから増える作業が出た場合は、必ず先にご相談します。",
  en: "Prices are guides for the standard scope. After a short chat about your needs, I send a fixed quote before any work starts — and anything that would add to it is agreed with you first.",
};
