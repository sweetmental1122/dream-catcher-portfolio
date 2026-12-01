"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { LOCALES, LOCALE_HREFLANG, LOCALE_LABELS, isLocale } from "@/i18n/config";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  label: string;
};

/** Swaps the locale segment of the current path, keeping the reader in place. */
function swapLocale(pathname: string, next: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length && isLocale(segments[0]!)) {
    segments[0] = next;
  } else {
    segments.unshift(next);
  }
  return `/${segments.join("/")}`;
}

/** A single pill that flips to the other language (two locales only). */
export function LanguageSwitcher({ locale, label }: Props) {
  const pathname = usePathname();
  const next = LOCALES.find((code) => code !== locale) ?? locale;

  return (
    <Link
      className="lang-pill"
      href={swapLocale(pathname, next)}
      hrefLang={LOCALE_HREFLANG[next]}
      aria-label={`${label}: ${LOCALE_LABELS[next]}`}
    >
      <Icon name="globe" size={14} />
      <span>{LOCALE_LABELS[locale]}</span>
    </Link>
  );
}
