import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { Shell } from "@/components/Shell";
import { systemProjects } from "@/content/siteWorks";
import { paragraphs, t } from "@/content/types";
import { CATEGORIES } from "@/content/works";
import { LOCALES, isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

type Props = { params: Promise<{ lang: string; slug: string }> };

const getSystem = (slug: string) => systemProjects.find((p) => p.slug === slug);

/** Detail pages exist for the system-development projects; site works link out to the live site. */
export function generateStaticParams() {
  return LOCALES.flatMap((lang) => systemProjects.map((project) => ({ lang, slug: project.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const project = getSystem(slug);
  if (!project) return {};
  return {
    title: t(project.title, lang),
    description: t(project.summary, lang),
    alternates: { canonical: localePath(lang, `/works/${slug}`) },
    openGraph: { title: t(project.title, lang), description: t(project.summary, lang) },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const project = getSystem(slug);
  if (!project) notFound();

  const dict = getDictionary(lang);
  const category = CATEGORIES.find((item) => item.key === project.categoryKey);
  const index = systemProjects.indexOf(project);
  const next = systemProjects[(index + 1) % systemProjects.length]!;

  return (
    <Shell locale={lang} solidHeader>
      <article className="container project">
        <nav className="breadcrumb" aria-label="breadcrumb">
          <ol>
            <li>
              <Link href={localePath(lang)}>Dream_Catcher</Link>
            </li>
            <li>
              <Link href={localePath(lang, "/works")}>{dict.works.title.replace("。", "")}</Link>
            </li>
            <li aria-current="page">{dict.works.systems}</li>
          </ol>
        </nav>

        <div className="project__grid">
          <div>
            <p className="detail-hero__meta">
              <span className="chip-cat">{dict.works.systems}</span>
              {category && <span className="detail-hero__no">{t(category.label, lang)}</span>}
            </p>
            <h1 className="detail-hero__title">{t(project.title, lang)}</h1>
            <p className="detail-hero__sub">{t(project.summary, lang)}</p>
            <div className="project__description">
              {paragraphs(project.description, lang).map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>

          <aside className="side-card card-pro project__info">
            <header>
              <span className="side-card__icon" aria-hidden="true">
                <Icon name="briefcase" size={20} />
              </span>
              <h2>{dict.works.information}</h2>
            </header>
            <dl>
              {project.meta.client && (
                <div>
                  <dt>{dict.works.client}</dt>
                  <dd>{t(project.meta.client, lang)}</dd>
                </div>
              )}
              {project.meta.year && (
                <div>
                  <dt>{dict.works.year}</dt>
                  <dd>{project.meta.year}</dd>
                </div>
              )}
              {project.meta.role && (
                <div>
                  <dt>{dict.works.role}</dt>
                  <dd>{t(project.meta.role, lang)}</dd>
                </div>
              )}
              {project.meta.stack?.length ? (
                <div>
                  <dt>{dict.works.stack}</dt>
                  <dd>
                    <ul className="skill-tags">
                      {project.meta.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
            </dl>
          </aside>
        </div>

        <div className="project__images">
          {project.images.map((image) => (
            <Reveal key={image.src} className="card-pro project__figure">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.src} alt={t(image.alt, lang)} width={image.width} height={image.height} loading="lazy" decoding="async" />
            </Reveal>
          ))}
        </div>

        <div className="project__nav">
          <Link className="btn btn--glass" href={localePath(lang, "/works")}>
            ← {dict.works.back}
          </Link>
          <Link className="btn btn--brand" href={localePath(lang, `/works/${next.slug}`)}>
            {t(next.title, lang)} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </Shell>
  );
}
