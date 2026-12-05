import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { mediaItems } from "@/lib/data";
import WorksSection from "@/components/sections/WorksSection";
import GallerySection from "@/components/sections/GallerySection";
import { getContent } from "@/lib/content";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const w = getDict(lang).works;
  const { works: c } = await getContent(lang);
  return { title: c.title, description: w.intro };
}

export default async function WorksPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const media = await mediaItems(lang);
  return (
    <>
      <WorksSection lang={lang} media={media} headingLevel={1} />
      <GallerySection lang={lang} />
    </>
  );
}
