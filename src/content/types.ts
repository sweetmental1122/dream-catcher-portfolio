import type { Locale } from "@/i18n/config";

/** A string that exists in every supported language. */
export type Localized = Record<Locale, string>;

/** Optional localized string — falls back to the default locale when partial. */
export type PartialLocalized = Partial<Record<Locale, string>>;

export function t(value: Localized | PartialLocalized | string, locale: Locale): string {
  if (typeof value === "string") return value;
  return value[locale] ?? value.ja ?? value.en ?? "";
}

/** Multi-paragraph localized copy. Each entry is one paragraph. */
export type LocalizedParagraphs = Record<Locale, string[]>;

export function paragraphs(value: LocalizedParagraphs, locale: Locale): string[] {
  return value[locale] ?? value.ja ?? [];
}

/** An alternative way to reach you, offered beside the contact form. */
export type ContactChannel = {
  key: "line" | "chatwork" | "email";
  label: Localized;
  /** Shown under the label — the handle or a short instruction. */
  detail: string;
  url: string;
  /** Path to a QR SVG, shown on the card when present. */
  qr?: string;
  /** Brand tint for the card's accent, any CSS colour. */
  accent: string;
};

export type SiteConfig = {
  /** Shown in the header, the footer and metadata. */
  name: string;
  avatar: string;
  channels: ContactChannel[];
  /** Short tagline appended to the page title. */
  tagline: Localized;
  description: Localized;
  email: string;
  location: Localized;
  /** Absolute origin. Overridden by NEXT_PUBLIC_SITE_URL when set. */
  url: string;
  /** Path to the Open Graph image inside /public. */
  ogImage: string;
  jobTitle: string;
  social: { label: string; href: string }[];
};

export type ExperienceEntry = {
  period: Localized;
  title: Localized;
  org: Localized;
  body: Localized;
  current?: boolean;
};

/** A titled list rendered beside the career timeline. */
export type CredentialGroup = {
  title: Localized;
  items: Localized[];
};

export type SkillGroup = {
  key: string;
  title: Localized;
  sub: Localized;
  skills: string[];
};

export type Stat = { value: string; unit: Localized; label: Localized };

export type Profile = {
  role: Localized;
  eyebrow: Localized;
  heroBio: Localized;
  chips: Localized[];
  stats: Stat[];
  intro: LocalizedParagraphs;
  credentials: CredentialGroup[];
  experience: ExperienceEntry[];
  skillGroups: SkillGroup[];
  principles: { title: Localized; body: Localized }[];
  process: Localized[];
};

export type ProjectImage = {
  src: string;
  alt: Localized;
  width: number;
  height: number;
  video?: boolean;
};

export type Project = {
  slug: string;
  title: Localized;
  /** Must match a `key` in the CATEGORIES list. */
  categoryKey: string;
  summary: Localized;
  description: LocalizedParagraphs;
  thumbnail: { src: string; width: number; height: number };
  images: ProjectImage[];
  meta: {
    client?: Localized;
    role?: Localized;
    year?: string;
    stack?: string[];
  };
  liveUrl?: string;
  order: number;
};

export type Category = {
  key: string;
  label: Localized;
};
