import type { Metadata } from "next";
import Image from "next/image";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import GallerySection from "@/components/sections/GallerySection";
import CollabSection from "@/components/sections/CollabSection";
import { getContent } from "@/lib/content";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const { gallery: g } = await getContent(lang);
  return { title: g.title, description: g.paragraphs[0] };
}

export default async function GalleryPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const { gallery: g } = await getContent(lang);
  return (
    <>
      <GallerySection lang={lang} full />
      <section className="band bx soft" aria-labelledby="pl-h">
        <div className="wrap two">
          <figure className="ph" style={{ aspectRatio: "4/5", margin: 0 }}>
            <Image src="/img/artiste-mur-rouge.jpg" alt={d.hero.eventAlt} fill sizes="(max-width: 900px) 100vw, 40vw" style={{ objectPosition: "50% 30%" }} />
          </figure>
          <div>
            <h2 id="pl-h">{g.placeTitle}</h2>
            <ul className="place">
              {g.place.map(([b, s], i) => (
                <li key={i}>
                  <b>{b}</b>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <CollabSection lang={lang} />
    </>
  );
}
