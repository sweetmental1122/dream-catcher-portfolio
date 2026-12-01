"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Site-wide motion, in a Japanese register:
 *  - cards, headings and images rise in as they scroll into view (staggered),
 *    card images open like a sliding door (a clip-path wipe),
 *    section titles get a brush stroke sweeping underneath;
 *  - numbers in the stats count up;
 *  - a thin gold-to-vermilion scroll progress line at the top;
 *  - the opening splash (rendered by <Splash/>) is removed once it has played.
 *  - every section enters like a shoji door sliding open, with a gold line drawn across;
 *  - cards tilt toward the cursor and catch a gold light; buttons shine as the cursor
 *    passes; a click on a button, link or card scatters cherry petals and a ripple;
 *  - a few petals drift down the page; each new page rises in after a gold wipe.
 * Cards added later (filters, "show more") are picked up by a MutationObserver.
 */
const SECTIONS = "main section, main > div > section";
const PRESSABLE = "a, button, .btn, [data-lift], [role=button]";
const PETAL_COLORS = ["#ffb7d0", "#ff9ec2", "#ffd4e3", "#f7c86b", "#ffffff"];

/** Cherry petals and a ripple where the visitor clicked. */
function burst(x: number, y: number) {
  const host = document.createElement("div");
  host.className = "burst";
  host.style.left = `${x}px`;
  host.style.top = `${y}px`;
  host.innerHTML = `<i class="burst__ring"></i>` +
    Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.5;
      const d = 46 + Math.random() * 46;
      const c = PETAL_COLORS[i % PETAL_COLORS.length];
      return `<i class="burst__petal" style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 18}px;--r:${Math.random() * 540 - 270}deg;--c:${c};animation-delay:${Math.random() * 60}ms"></i>`;
    }).join("");
  document.body.appendChild(host);
  window.setTimeout(() => host.remove(), 1100);
}

const TARGETS = [
  ".section-head",
  ".service-card",
  ".site-card",
  ".system-card",
  ".skill-card",
  ".principle",
  ".timeline__item",
  ".side-card",
  ".flow",
  ".info-strip",
  ".stats__cell",
  ".detail-hero__media",
  ".plan",
  ".faq__item",
].join(",");

export function Motion() {
  const pathname = usePathname();

  // each new page: a gold wipe, then the page rises in
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    main.classList.remove("page-in");
    void main.offsetWidth;
    main.classList.add("page-in");
    const wipe = document.createElement("div");
    wipe.className = "page-wipe";
    document.body.appendChild(wipe);
    const t = window.setTimeout(() => wipe.remove(), 1000);
    return () => window.clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;

    // Splash: mark the session as seen and take it out of the page when done.
    const splash = document.querySelector<HTMLElement>(".splash");
    let splashTimer: number | undefined;
    if (splash) {
      try {
        sessionStorage.setItem("dc-intro", "1");
      } catch {}
      splashTimer = window.setTimeout(() => splash.remove(), 2900);
    }

    root.classList.add("motion");

    // Sections: shoji wipe + gold line as each one comes into view ---------
    const secIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("sec-in");
          secIo.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.04 },
    );
    const seenSec = new WeakSet<Element>();
    const scanSections = () =>
      document.querySelectorAll(SECTIONS).forEach((el) => {
        if (seenSec.has(el)) return;
        seenSec.add(el);
        el.classList.add("sec");
        secIo.observe(el);
      });
    scanSections();

    // Card tilt toward the cursor, button shine following it ---------------
    const onMove = (ev: PointerEvent) => {
      const t = ev.target as Element | null;
      const card = t?.closest<HTMLElement>("[data-lift]");
      if (card) {
        const r = card.getBoundingClientRect();
        const px = (ev.clientX - r.left) / r.width - 0.5;
        const py = (ev.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--ry", `${px * 7}deg`);
        card.style.setProperty("--rx", `${-py * 7}deg`);
        card.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
        card.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
      }
      const btn = t?.closest<HTMLElement>(".btn");
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--mx", `${ev.clientX - r.left}px`);
        btn.style.setProperty("--my", `${ev.clientY - r.top}px`);
      }
    };
    const onLeave = (ev: PointerEvent) => {
      const card = (ev.target as Element | null)?.closest<HTMLElement>("[data-lift]");
      if (card && !card.contains(ev.relatedTarget as Node)) {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      }
    };
    // Petals on click (buttons, links, cards) --------------------------------
    const onDown = (ev: PointerEvent) => {
      const el = (ev.target as Element | null)?.closest<HTMLElement>(PRESSABLE);
      if (!el || ev.button !== 0) return;
      burst(ev.clientX, ev.clientY);
      el.classList.remove("pressed");
      void el.offsetWidth;
      el.classList.add("pressed");
      window.setTimeout(() => el.classList.remove("pressed"), 450);
    };
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerout", onLeave, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });

    // A few petals drifting down the page ------------------------------------
    const drift = document.createElement("div");
    drift.className = "drift";
    drift.setAttribute("aria-hidden", "true");
    drift.innerHTML = Array.from({ length: 12 }, (_, i) =>
      `<i style="left:${(i * 8.3 + Math.random() * 6).toFixed(1)}%;--d:${(14 + Math.random() * 12).toFixed(1)}s;--delay:${(-Math.random() * 24).toFixed(1)}s;--s:${(0.6 + Math.random() * 0.7).toFixed(2)};--sway:${(30 + Math.random() * 60).toFixed(0)}px"></i>`,
    ).join("");
    document.body.appendChild(drift);

    // Scroll reveals ------------------------------------------------------
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          const t = e.target;
          window.setTimeout(() => t.classList.add("mo-done"), 1700); // hand transitions back to hover
          io.unobserve(e.target);
          const n = e.target.querySelector<HTMLElement>(".stats__value");
          if (n) countUp(n);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll(TARGETS).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // stagger by position among its siblings in the same row
        const idx = Array.prototype.indexOf.call(el.parentElement?.children ?? [], el);
        (el as HTMLElement).style.setProperty("--mo-i", String(Math.max(0, idx) % 6));
        el.classList.add("mo");
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(() => {
      scan();
      scanSections();
    });
    mo.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });

    // Scroll progress -----------------------------------------------------
    const bar = document.querySelector<HTMLElement>(".scroll-line");
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar?.style.setProperty("transform", `scaleX(${max > 0 ? scrollY / max : 0})`);
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.clearTimeout(splashTimer);
      io.disconnect();
      secIo.disconnect();
      mo.disconnect();
      drift.remove();
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerout", onLeave);
      removeEventListener("pointerdown", onDown);
      removeEventListener("scroll", onScroll);
      root.classList.remove("motion");
    };
  }, []);

  return <span className="scroll-line" aria-hidden="true" />;
}

/** Counts a number like "374" or "2" up from zero, keeping any text around it. */
function countUp(el: HTMLElement) {
  const text = el.textContent ?? "";
  const m = text.match(/\d[\d,]*/);
  if (!m) return;
  const target = Number(m[0].replace(/,/g, ""));
  const start = performance.now();
  const dur = 1400;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const v = Math.round(target * (1 - Math.pow(1 - t, 3)));
    el.textContent = text.replace(m[0], v.toLocaleString("ja-JP"));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Opening splash, once per visit: an ensō brush circle draws itself, 「夢」 and the
 * name appear, then two shoji panels slide apart to reveal the page.
 * The inline script hides it straight away on later pages of the same visit.
 */
export function Splash({ name }: { name: string }) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{if(sessionStorage.getItem('dc-intro')){document.documentElement.classList.add('intro-seen')}else{document.documentElement.style.setProperty('--intro','2.2s')}}catch(e){}",
        }}
      />
      <div className="splash" aria-hidden="true">
        <span className="splash__door splash__door--l" />
        <span className="splash__door splash__door--r" />
        <div className="splash__mark">
          <svg viewBox="0 0 200 200" className="splash__enso">
            <path d="M100 22 C 150 20, 182 58, 178 104 C 174 150, 134 180, 92 176 C 48 172, 20 136, 24 94 C 27 60, 52 34, 88 26" />
          </svg>
          <span className="splash__kanji">夢</span>
        </div>
        <p className="splash__name">{name}</p>
      </div>
    </>
  );
}
