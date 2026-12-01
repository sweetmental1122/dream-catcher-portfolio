import { BUDGETS, DEADLINES, PROJECT_TYPES } from "@/content/formOptions";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { paragraphs, t } from "@/content/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ContactForm } from "./ContactForm";
import { Icon, type IconName } from "./Icon";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";

type Props = { locale: Locale; dict: Dictionary };

const PRINCIPLE_ICONS: IconName[] = ["target", "sun", "code", "shield"];

export function ProcessSection({ locale, dict }: Props) {
  return (
    <section className="section" id="process" aria-labelledby="process-title">
      <div className="container">
        <SectionHead no="03" eyebrow={dict.process.eyebrow} title={dict.process.title} lead={dict.process.lead} id="process-title" />
        <ol className="principles">
          {profile.principles.map((p, i) => (
            <Reveal as="li" index={i} key={p.title.ja} className={`principle card-pro${i % 2 ? " principle--warm" : ""}`}>
              <span className="principle__icon" aria-hidden="true">
                <Icon name={PRINCIPLE_ICONS[i] ?? "check"} size={22} />
              </span>
              <span className="principle__no">{String(i + 1).padStart(2, "0")}</span>
              <h3>{t(p.title, locale)}</h3>
              <span className="principle__rule" aria-hidden="true" />
              <p>{t(p.body, locale)}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal className="flow card-pro">
          <h3 className="flow__title">{dict.process.flowTitle}</h3>
          <ol className="flow__steps">
            {profile.process.map((step, i) => (
              <li key={step.ja}>
                <span className="flow__no">{String(i + 1).padStart(2, "0")}</span>
                <span>{t(step, locale)}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

const SKILL_ICONS: Record<string, IconName> = {
  front: "monitor",
  back: "server",
  mobile: "phone",
  cloud: "cloud",
  cms: "cart",
  ai: "sparkles",
  design: "palette",
};

export function SkillsSection({ locale, dict }: Props) {
  const groups = profile.skillGroups;
  const last = groups[groups.length - 1]!;
  return (
    <section className="section" id="skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHead no="04" eyebrow={dict.skills.eyebrow} title={dict.skills.title} lead={dict.skills.lead} id="skills-title" />
        <div className="skills">
          {groups.slice(0, -1).map((g, i) => (
            <Reveal index={i % 3} key={g.key} className={`skill-card card-pro sk-${g.key}`}>
              <header>
                <span className="skill-card__icon" aria-hidden="true">
                  <Icon name={SKILL_ICONS[g.key] ?? "code"} size={20} />
                </span>
                <span>
                  <h3>{t(g.title, locale)}</h3>
                  <small>{t(g.sub, locale)}</small>
                </span>
              </header>
              <ul className="skill-tags">
                {g.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </Reveal>
          ))}
          <Reveal className={`skill-card skill-card--wide card-pro sk-${last.key}`}>
            <header>
              <span className="skill-card__icon" aria-hidden="true">
                <Icon name={SKILL_ICONS[last.key] ?? "code"} size={20} />
              </span>
              <span>
                <h3>{t(last.title, locale)}</h3>
                <small>{t(last.sub, locale)}</small>
              </span>
            </header>
            <ul className="skill-tags">
              {last.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function CareerSection({ locale, dict }: Props) {
  return (
    <section className="section" id="career" aria-labelledby="career-title">
      <div className="container">
        <SectionHead no="05" eyebrow={dict.career.eyebrow} title={dict.career.title} id="career-title" />
        <Reveal className="career__intro">
          {paragraphs(profile.intro, locale).map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </Reveal>

        <p className="rule-label">
          <span>{dict.career.experience}</span>
        </p>
        <div className="career">
          <ol className="timeline">
            {profile.experience.map((e, i) => (
              <Reveal as="li" index={i} key={e.period.ja} className="timeline__item">
                <span className={`timeline__dot${i === 0 ? " is-first" : ""}`} aria-hidden="true" />
                <article className="timeline__card card-pro">
                  <span className={`period${e.current ? " period--now" : ""}`}>{t(e.period, locale)}</span>
                  <h3>{t(e.title, locale)}</h3>
                  <p className="timeline__org">{t(e.org, locale)}</p>
                  <p>{t(e.body, locale)}</p>
                </article>
              </Reveal>
            ))}
          </ol>
          <aside className="career__aside">
            {profile.credentials.map((group, gi) => (
              <Reveal index={gi} key={group.title.ja} className="side-card card-pro">
                <header>
                  <span className="side-card__icon" aria-hidden="true">
                    <Icon name={gi === 0 ? "briefcase" : "award"} size={20} />
                  </span>
                  <h3>{t(group.title, locale)}</h3>
                </header>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.ja}>
                      <Icon name="check" size={16} />
                      <span>{t(item, locale)}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </aside>
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ locale, dict }: Props) {
  const opts = (list: { value: string; label: { ja: string; en: string } }[]) =>
    list.map((o) => ({ value: o.value, label: t(o.label, locale) }));
  const info: { icon: IconName; label: string; value: string }[] = [
    { icon: "user", label: dict.contact.infoName, value: site.name },
    { icon: "layers", label: dict.contact.infoRole, value: t(profile.role, locale) },
    { icon: "pin", label: dict.contact.infoBased, value: t(site.location, locale) },
    { icon: "monitor", label: dict.contact.infoWorks, value: dict.contact.worksValue },
  ];

  return (
    <section className="section section--contact" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <SectionHead no="06" eyebrow={dict.contact.eyebrow} title={dict.contact.title} lead={dict.contact.lead} id="contact-title" />

        <div className="contact">
          <Reveal className="contact__channels">
            <h3 className="contact__subtitle">{dict.contact.channelsTitle}</h3>
            {site.channels.map((c) => (
              <a
                key={c.key}
                className={`channel card-pro channel--${c.key}`}
                href={c.url}
                target={c.key === "email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                style={{ "--channel": c.accent } as React.CSSProperties}
              >
                <span className="channel__logo" aria-hidden="true">
                  {c.key === "line" ? "LINE" : c.key === "chatwork" ? "CW" : <Icon name="mail" size={20} />}
                </span>
                <span className="channel__text">
                  <strong>{t(c.label, locale)}</strong>
                  <span>{c.key === "line" ? `ID: ${c.detail}` : c.detail}</span>
                  {c.qr && <small>{dict.contact.scanQr}</small>}
                </span>
                {c.qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="channel__qr" src={c.qr} alt="" width={96} height={96} loading="lazy" />
                ) : (
                  <span className="round-arrow" aria-hidden="true">
                    <Icon name={c.key === "email" ? "arrow" : "external"} size={15} />
                  </span>
                )}
              </a>
            ))}
          </Reveal>

          <Reveal index={1} className="contact__form-wrap card-pro">
            <h3 className="contact__subtitle">{dict.contact.formTitle}</h3>
            <ContactForm
              locale={locale}
              dict={dict}
              email={site.email}
              options={{ projectTypes: opts(PROJECT_TYPES), budgets: opts(BUDGETS), deadlines: opts(DEADLINES) }}
            />
          </Reveal>
        </div>

        <Reveal as="dl" className="info-strip">
          {info.map((item) => (
            <div key={item.label}>
              <dt>
                <Icon name={item.icon} size={15} />
                {item.label}
              </dt>
              <dd>{item.value}</dd>
            </div>
          ))}
          <div>
            <dt>
              <Icon name="bolt" size={15} />
              {dict.contact.infoStatus}
            </dt>
            <dd>
              <span className="status-badge">
                <span className="status-pill__dot" aria-hidden="true" />
                {dict.contact.statusValue}
              </span>
            </dd>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
