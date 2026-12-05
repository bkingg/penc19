import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { longDay } from "@/lib/dates";
import { medal, PALETTES } from "@/lib/mosaic";
import { R } from "@/lib/routes";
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
  const [events, lastPast, media] = await Promise.all([upcomingEvents(lang, 4), latestPastEvent(lang), mediaItems(lang)]);
  const h = d.hero;
  const grout = "rgba(0,0,0,.18)";

  const slides: HeroSlide[] = [
    {
      img: { src: "/img/artiste-boubou-bleu.jpg", w: 1290, h: 860, alt: h.intro.alt, pos: "50% 35%" },
      tone: "",
      when: h.intro.when,
      title: h.intro.title,
      text: h.intro.text,
      cta: { href: href(lang, R.book), label: h.intro.cta },
      more: { href: href(lang, R.galerie), label: h.intro.more },
      mosaic: medal(PALETTES.RED, grout, 1),
    },
    {
      img: { src: "/img/ile-plage.jpg", w: 1000, h: 1778, alt: h.island.alt, pos: "50% 53%" },
      tone: "b",
      when: h.island.when,
      title: h.island.title,
      text: h.island.text,
      cta: { href: href(lang, R.visiter), label: h.island.cta },
      mosaic: medal(PALETTES.BLUE, grout, 2),
    },
  ];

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
      mosaic: medal(PALETTES.DARK, grout, 3),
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
