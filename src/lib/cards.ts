import type { ServiceCardData } from "@/components/ServiceCard";
import { formatDays, formatPrice, groupLabel, serviceImage, serviceTech, type Service } from "@/content/services";
import { t } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";

/** Flattens a service to the plain strings a card needs (keeps client bundles small). */
export function toServiceCard(service: Service, locale: Locale): ServiceCardData {
  return {
    slug: service.slug,
    no: service.no,
    group: service.group,
    groupLabel: t(groupLabel(service.group), locale),
    title: t(service.title, locale),
    subtitle: t(service.subtitle, locale),
    tech: serviceTech(service, locale),
    price: formatPrice(service.price, locale),
    days: formatDays(service.days, locale),
    href: localePath(locale, `/services/${service.slug}`),
    image: serviceImage(service.slug),
  };
}
