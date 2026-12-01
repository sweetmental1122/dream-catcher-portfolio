import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionHead } from "@/components/SectionHead";
import { Shell } from "@/components/Shell";
import { WorksExplorer } from "@/components/WorksExplorer";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { worksProps } from "@/lib/works";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.works.title.replace("。", ""),
    description: dict.works.lead,
    alternates: { canonical: localePath(lang, "/works") },
  };
}

export default async function WorksPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const works = worksProps(lang, dict);

  return (
    <Shell locale={lang} solidHeader>
      <section className="section section--page">
        <div className="container">
          <SectionHead no="02" eyebrow={dict.works.eyebrow} title={dict.works.title} lead={dict.works.lead} />
          <WorksExplorer sites={works.sites} systems={works.systems} categories={works.categories} labels={works.labels} />
        </div>
      </section>
    </Shell>
  );
}
