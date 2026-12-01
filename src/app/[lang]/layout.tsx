import type { Metadata } from "next";
import { IBM_Plex_Mono, Noto_Sans_JP, Space_Grotesk, Yuji_Mai } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ThemeScript } from "@/components/ThemeScript";
import { site, siteUrl } from "@/content/site";
import { t } from "@/content/types";
import { LOCALES, LOCALE_HREFLANG, LOCALE_OG, isLocale, type Locale } from "@/i18n/config";
import "../globals.css";

/**
 * Type, after the reference design: Space Grotesk for display numerals and
 * Latin headings, Noto Sans JP for everything Japanese, IBM Plex Mono for the
 * small spaced-out labels. All self-hosted by next/font.
 */
const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-display",
});

const body = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
  preload: false,
  variable: "--font-body",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-mono",
});

/** Brush script for the vertical Japanese tagline in the hero. */
const brush = Yuji_Mai({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-brush",
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const title = `${site.name}｜${t(site.tagline, lang)}`;
  const description = t(site.description, lang);

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s｜${site.name}` },
    description,
    alternates: {
      canonical: `/${lang}`,
      languages: Object.fromEntries([
        ...LOCALES.map((locale) => [LOCALE_HREFLANG[locale], `/${locale}`]),
        ["x-default", `/${LOCALES[0]}`],
      ]),
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title,
      description,
      url: `/${lang}`,
      locale: LOCALE_OG[lang],
      alternateLocale: LOCALES.filter((locale) => locale !== lang).map(
        (locale) => LOCALE_OG[locale],
      ),
      images: [{ url: site.ogImage, width: 1200, height: 630, alt: site.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [site.ogImage],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3fa6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#061430" },
  ],
  width: "device-width",
  initialScale: 1,
};

/**
 * This is the root layout. Putting it behind `[lang]` is what lets `<html lang>`
 * be server-rendered per locale — the alternative, a static layout above the
 * segment, would have to correct `lang` from a script after load.
 *
 * The trade-off is that `app/not-found.tsx` then has no layout above it and
 * has to emit its own document; see the comment there.
 */
export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;

  return (
    <html lang={LOCALE_HREFLANG[locale]} className={`${display.variable} ${body.variable} ${mono.variable} ${brush.variable}`} suppressHydrationWarning>
      {/* suppressHydrationWarning on both elements: ThemeScript writes
          data-theme onto <html> before hydration, and extensions commonly
          stamp their own attributes onto <body>. */}
      <body suppressHydrationWarning>
        {/* Renders nothing — it injects its tag into the streamed <head>. */}
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
