import type { MetadataRoute } from "next";
import { services } from "@/content/services";
import { siteUrl } from "@/content/site";
import { systemProjects } from "@/content/siteWorks";
import { LOCALES } from "@/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entry = (path: string, priority: number) =>
    LOCALES.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority,
    }));

  return [
    ...entry("", 1),
    ...entry("/works", 0.8),
    ...services.flatMap((s) => entry(`/services/${s.slug}`, 0.8)),
    ...systemProjects.flatMap((p) => entry(`/works/${p.slug}`, 0.6)),
  ];
}
