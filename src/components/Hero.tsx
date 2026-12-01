import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { siteWorks, workCategories } from "@/content/siteWorks";
import { t } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Icon, type IconName } from "./Icon";

const STAT_ICONS: IconName[] = ["calendar", "globe", "grid", "layers", "bolt"];

/** Sakura petals drifting across the hero (fixed values so server and client render the same). */
const PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: -((i * 1.7) % 14),
  dur: 11 + ((i * 5) % 9),
  size: 13 + ((i * 7) % 12),
  sway: 40 + ((i * 13) % 70),
}));

/** One span per character, so the title can write itself in like a brush stroke. */
function Letters({ text, from }: { text: string; from: number }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span className="hero__ch" style={{ ["--i" as string]: from + i }} key={i} aria-hidden="true">
          {ch === " " ? String.fromCharCode(160) : ch}
        </span>
      ))}
    </>
  );
}

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const home = localePath(locale);
  const fill = (s: string) =>
    s.replace("{works}", String(siteWorks.length)).replace("{categories}", String(workCategories.length));

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__photo" />
        <span className="hero__veil" />
        <span className="hero__wave" />
        <span className="hero__glow hero__glow--a" />
        <span className="hero__glow hero__glow--c" />
        <span className="hero__petals">
          {PETALS.map((p, i) => (
            <i
              key={i}
              style={{
                left: `${p.left}%`,
                width: p.size,
                height: p.size * 0.72,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.dur}s`,
                ["--sway" as string]: `${p.sway}px`,
              }}
            />
          ))}
        </span>
      </div>

      <div className="hero__tate" aria-hidden="true">
        <span className="hero__tate-line" />
        <span className="hero__tate-col">想いを、</span>
        <span className="hero__tate-col hero__tate-col--gold">カタチに。</span>
        <span className="hero__seal">夢</span>
      </div>

      <div className="container hero__inner">
        <div className="hero__layout">
        <div className="hero__copy">
        <p className="hero__meta">
          <span className="hero__eyebrow">
            <span className="dot" aria-hidden="true" />
            {t(profile.eyebrow, locale)}
          </span>
          <span className="hero__rev">{dict.hero.rev}</span>
        </p>

        <h1 className="hero__title" id="hero-title" aria-label={`${dict.hero.titleBefore}${site.name}${dict.hero.titleAfter}`}>
          <span>
            <Letters text={dict.hero.titleBefore} from={0} />
          </span>
          <span>
            <em className="hero__name">
              <Letters text={site.name} from={dict.hero.titleBefore.length} />
            </em>
            <Letters text={dict.hero.titleAfter} from={dict.hero.titleBefore.length + site.name.length} />
          </span>
        </h1>

        <p className="hero__bio">{t(profile.heroBio, locale)}</p>

        <div className="hero__actions">
          <a className="btn btn--light" href={`${home}#services`}>
            {dict.hero.ctaServices} <span aria-hidden="true">→</span>
          </a>
          <a className="btn btn--ghost" href={`${home}#works`}>
            <Icon name="grid" size={16} /> {dict.hero.ctaWorks}
          </a>
          <a className="btn btn--ghost" href={`${home}#contact`}>
            <Icon name="mail" size={16} /> {dict.hero.ctaContact}
          </a>
        </div>

        <ul className="hero__chips">
          {profile.chips.map((chip) => (
            <li key={chip.ja}>{t(chip, locale)}</li>
          ))}
        </ul>
        </div>

        </div>

        <dl className="stats">
          {profile.stats.map((stat, i) => (
            <div className="stats__cell" key={stat.label.ja}>
              <dt>
                <span className={`stats__icon${i === 3 ? " stats__icon--accent" : ""}`}>
                  <Icon name={STAT_ICONS[i] ?? "check"} size={16} />
                </span>
                <span className="stats__value">{fill(stat.value)}</span>
                <span className="stats__unit">{t(stat.unit, locale)}</span>
              </dt>
              <dd>{fill(t(stat.label, locale))}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
