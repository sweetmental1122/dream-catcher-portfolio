import type { SiteConfig } from "./types";

/**
 * ─────────────────────────────────────────────────────────────
 *  Site-wide identity: name, contact details and chat channels.
 * ─────────────────────────────────────────────────────────────
 */
export const site: SiteConfig = {
  name: "Dream_Catcher",
  avatar: "/images/avatar.webp",
  jobTitle: "Full-Stack Engineer",
  email: "zibojurotoj98@gmail.com",
  // The live site. Drives canonical URLs, hreflang, OGP and the sitemap.
  url: "https://dream-catcher.senior.workers.dev",
  ogImage: "/images/ogp.svg",

  /**
   * Offered beside the contact form. Japanese clients often prefer LINE or
   * Chatwork to email, so these get equal weight with the form.
   */
  channels: [
    {
      key: "line",
      label: { ja: "LINEで相談する", en: "Message on LINE" },
      detail: "Mir@cle",
      url: "https://line.me/ti/p/M35rfMMUaF",
      qr: "/images/contact/line-qr.svg",
      accent: "#06C755",
    },
    {
      key: "chatwork",
      label: { ja: "Chatworkで相談する", en: "Message on Chatwork" },
      detail: "chatwork.com/dream_catcher",
      url: "https://www.chatwork.com/dream_catcher",
      accent: "#F5A623",
    },
    {
      key: "email",
      label: { ja: "メールで相談する", en: "Send an email" },
      detail: "zibojurotoj98@gmail.com",
      url: "mailto:zibojurotoj98@gmail.com",
      accent: "#1565f5",
    },
  ],

  tagline: {
    ja: "フルスタックエンジニア / Webシステム・業務システム開発",
    en: "Full-Stack Engineer — Web & Business Systems",
  },

  location: {
    ja: "日本 / シンガポール",
    en: "Japan / Singapore",
  },

  description: {
    ja: "2019年からシンガポールと日本の受託開発の現場で、Webシステム・業務システム・モバイルアプリを開発してきたフルスタックエンジニアのポートフォリオです。ホームページ制作からAI活用・業務システム開発・インフラまで、21のサービスを料金と納期つきでご案内しています。",
    en: "Portfolio of a full-stack engineer building web systems, business systems and mobile apps at software agencies in Singapore and Japan since 2019. Twenty-one services — from websites to AI and business systems — each with prices and timelines up front.",
  },

  social: [{ label: "GitHub", href: "https://github.com/sweetmental1122" }],
};

/** Absolute site origin — env var wins so preview deploys resolve correctly. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? site.url).replace(/\/$/, "");
