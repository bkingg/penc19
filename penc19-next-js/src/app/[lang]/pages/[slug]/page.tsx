import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextBlock } from "next-sanity";
import type { Lang } from "@/lib/i18n";
import { sanityFetch } from "@/sanity/client";
import { LEGAL_PAGE } from "@/sanity/queries";
import PageIntro from "@/components/PageIntro";

export const revalidate = 300;

type Legal = { title: string; body?: PortableTextBlock[] } | null;
const get = (lang: Lang, slug: string) =>
  sanityFetch<Legal>({ query: LEGAL_PAGE, params: { language: lang, slug }, tags: ["page"] }).catch(() => null);

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = await get(lang, slug);
  return page ? { title: page.title } : {};
}

/** Text pages kept in Sanity (terms of use, privacy…): the page's text blocks only. */
export default async function TextPage({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params;
  const page = await get(lang, slug);
  if (!page) notFound();
  return (
    <>
      <PageIntro lang={lang} title={page.title} />
      <section className="band bx">
        <div className="wrap prose">{page.body?.length ? <PortableText value={page.body} /> : null}</div>
      </section>
    </>
  );
}
