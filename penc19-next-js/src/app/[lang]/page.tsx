import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { longDay } from "@/lib/dates";
import { medal, PALETTES } from "@/lib/mosaic";
import { getContent } from "@/lib/content";
import { latestPastEvent, mediaItems, upcomingEvents } from "@/lib/data";
import { hotspotPosition, urlFor } from "@/sanity/image";
import HeroCarousel, { type HeroSlide } from "@/components/sections/HeroCarousel";
import QuickActions from "@/components/sections/QuickActions";
import ProgrammeSection from "@/components/sections/ProgrammeSection";
import WorksSection from "@/components/sections/WorksSection";
import VisitSection from "@/components/sections/VisitSection";
import GallerySection from "@/components/sections/GallerySection";
import SupportSection from "@/components/sections/SupportSection";
import CollabSection from "@/components/sections/CollabSection";

export const revalidate = 60;

export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const [events, lastPast, media, content] = await Promise.all([upcomingEvents(lang, 4), latestPastEvent(lang), mediaItems(lang), getContent(lang)]);
  const h = d.hero;
  const grout = "rgba(0,0,0,.18)";
  const MOSAIC = { "": PALETTES.RED, b: PALETTES.BLUE, k: PALETTES.DARK };

  const slides: HeroSlide[] = content.slides.map((sl, i) => ({
    ...sl,
    cta: { ...sl.cta, href: href(lang, sl.cta.href) },
    more: sl.more && { ...sl.more, href: href(lang, sl.more.href) },
    mosaic: medal(MOSAIC[sl.tone], grout, i + 1),
  }));

  // Third slide: the next event, when there is one.
  const next = events[0];
  if (next) {
    slides.push({
      img: next.image?.asset
        ? { src: urlFor(next.image).width(1400).fit("max").auto("format").url(), w: 1400, h: 933, alt: next.image.alt || next.title, pos: hotspotPosition(next.image) }
        : { src: "/img/artiste-mur-rouge.jpg", w: 1290, h: 861, alt: h.eventAlt, pos: "50% 30%" },
      tone: "k",
      when: `${longDay(lang, next.startDate)}${next.time ? ` · ${next.time}` : ""}`,
      title: next.title,
      text: next.excerpt || "",
      cta: { href: href(lang, `/programme/${next.slug}#inscription`), label: d.programme.ctas[next.access] },
      mosaic: medal(PALETTES.DARK, grout, slides.length + 1),
    });
  }

  return (
    <>
      <HeroCarousel slides={slides} t={{ label: h.label, carousel: h.carousel, slide: h.slide, of: h.of, prev: h.prev, next: h.next }} />
      <QuickActions lang={lang} />
      <ProgrammeSection lang={lang} events={events} lastPast={lastPast} />
      <WorksSection lang={lang} media={media} />
      <VisitSection lang={lang} />
      <GallerySection lang={lang} />
      <SupportSection lang={lang} />
      <CollabSection lang={lang} />
    </>
  );
}
