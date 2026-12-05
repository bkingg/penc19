import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import SupportSection from "@/components/sections/SupportSection";
import CollabSection from "@/components/sections/CollabSection";
import { getContent } from "@/lib/content";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const s = getDict(lang).support;
  const { support: c } = await getContent(lang);
  return { title: c.title, description: s.intro };
}

export default async function SupportPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ annule?: string }>;
}) {
  const { lang } = await params;
  const { annule } = await searchParams;
  return (
    <>
      <SupportSection lang={lang} headingLevel={1} cancelled={annule === "1"} />
      <CollabSection lang={lang} />
    </>
  );
}
