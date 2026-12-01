import { redirect } from "next/navigation";
import { LOCALES, isLocale, localePath } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/** The profile now lives on the home page; old links land on its contact section. */
export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  redirect(`${localePath(isLocale(lang) ? lang : LOCALES[0])}#contact`);
}
