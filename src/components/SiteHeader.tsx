"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Icon, type IconName } from "./Icon";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  locale: Locale;
  nav: Dictionary["nav"];
  name: string;
  avatar: string;
};

const ITEMS: { id: string; key: keyof Dictionary["nav"]; icon: IconName }[] = [
  { id: "services", key: "services", icon: "layers" },
  { id: "works", key: "works", icon: "grid" },
  { id: "process", key: "process", icon: "flow" },
  { id: "skills", key: "skills", icon: "code" },
  { id: "career", key: "career", icon: "user" },
  { id: "contact", key: "contact", icon: "mail" },
];

/**
 * Transparent over the hero, then a floating glass bar once the page
 * scrolls. Links are home-page anchors, written as `/{lang}#id` so they also
 * work from the service and works pages.
 */
export function SiteHeader({ locale, nav, name, avatar }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section in view (home page only — elsewhere none match).
  useEffect(() => {
    const sections = ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.2, 0.5] },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
  }, [open]);

  const home = localePath(locale);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <a className="skip-link" href="#main">
        {nav.skipToContent}
      </a>
      <div className="site-header__bar">
        <Link className="brand" href={home} onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand__avatar" src={avatar} alt="" width={40} height={40} />
          <span className="brand__name">{name.replace(/_/g, " ").toUpperCase()}</span>
        </Link>

        <nav className="site-nav" aria-label={nav.primaryNav}>
          <ul>
            {ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`${home}#${item.id}`}
                  className={active === item.id ? "is-active" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <Icon name={item.icon} size={15} />
                  <span>{nav[item.key]}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__tools">
          <LanguageSwitcher locale={locale} label={nav.language} />
          <ThemeToggle toLightLabel={nav.toLight} toDarkLabel={nav.toDark} />
          <a className="status-pill" href={`${home}#contact`}>
            <span className="status-pill__dot" aria-hidden="true" />
            {nav.status}
          </a>
          <button
            type="button"
            className="menu-button"
            aria-expanded={open}
            aria-label={open ? nav.closeMenu : nav.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
