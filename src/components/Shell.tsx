import type { ReactNode } from "react";
import { site } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Motion, Splash } from "./Motion";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type Props = {
  locale: Locale;
  children: ReactNode;
  /** Pages without a dark hero start the header in its glass state. */
  solidHeader?: boolean;
};

/** Page frame: the sky backdrop, the header, the page, the footer. */
export function Shell({ locale, children, solidHeader = false }: Props) {
  const dict = getDictionary(locale);
  return (
    <div className={`page${solidHeader ? " page--solid" : ""}`}>
      <Splash name={site.name} />
      <Motion />
      <div className="sky" aria-hidden="true">
        <span className="sky__cloud sky__cloud--1" />
        <span className="sky__cloud sky__cloud--2" />
        <span className="sky__cloud sky__cloud--3" />
        <span className="sky__cloud sky__cloud--4" />
        <span className="sky__cloud sky__cloud--5" />
      </div>
      <SiteHeader locale={locale} nav={dict.nav} name={site.name} avatar={site.avatar} />
      <main id="main">{children}</main>
      <SiteFooter locale={locale} />
    </div>
  );
}
