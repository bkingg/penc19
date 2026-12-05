import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextBlock } from "next-sanity";
import type { Lang } from "@/lib/i18n";
import { sanityFetch } from "@/sanity/client";
import { LEGAL_PAGE } from "@/sanity/queries";
import { localize, localizeText } from "@/sanity/localize";
import PageIntro from "@/components/PageIntro";

export const revalidate = 300;

type Legal = { title: unknown; body?: unknown } | null;
const get = (lang: Lang, slug: string) =>
  sanityFetch<Legal>({ query: LEGAL_PAGE, params: { language: lang, slug }, tags: ["page", "textPage"] })
    .then((p) => (p ? { title: localizeText(p.title, lang), body: localize<PortableTextBlock[]>(p.body, lang) } : null))
    .catch(() => null);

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
