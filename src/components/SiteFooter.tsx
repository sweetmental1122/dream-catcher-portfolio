import Link from "next/link";
import { site } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export function SiteFooter({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p>© {new Date().getFullYear()} {site.name}</p>
        <nav className="site-footer__links">
          <Link href={localePath(locale, "/privacy")}>{dict.footer.privacy}</Link>
          {site.social.map((item) => (
            <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">
              {item.label}
            </a>
          ))}
          <a href="#main">{dict.footer.top} ↑</a>
        </nav>
      </div>
    </footer>
  );
}
