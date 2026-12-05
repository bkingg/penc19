import "server-only";
import { cache } from "react";
import { groq } from "next-sanity";
import { sanityFetch } from "@/sanity/client";
import { hotspotPosition, urlFor, type SanityImage } from "@/sanity/image";
import { getDict } from "./dictionaries";
import type { Lang } from "./i18n";
import { R } from "./routes";
import { SITE } from "./site";

/**
 * Editable content from the Sanity "Site content" documents, in one language.
 * Anything staff leave empty falls back to the text built into the website
 * (lib/dictionaries), so the site never shows a blank.
 * Plain data only: safe to pass to client components.
 */

export type Img = { src: string; w: number; h: number; alt: string; pos?: string };
export type Pair = [string, string];

export type SiteInfo = {
  phoneDisplay: string;
  phoneTel: string;
  whatsapp: string;
  email?: string;
  instagramHandle: string;
  instagramUrl: string;
  address: Pair;
  utilMessage: string;
  freeStrong: string;
  freeText: string;
};

export type Slide = {
  img: Img;
  tone: "" | "b" | "k";
  when: string;
  title: string;
  text: string;
  cta: { href: string; label: string };
  more?: { href: string; label: string };
};

export type Content = {
  site: SiteInfo;
  slides: Slide[];
  featured: { img: Img; when: string; title: string; text: string; cta: string };
  works: { title: string; note: string; mediaTitle: string; photos: (Img & { title: string; text: string })[] };
  visit: { title: string; lead: string; img: Img; caption: string; facts: Pair[]; faq: Pair[] };
  gallery: {
    title: string;
    paragraphs: string[];
    timeline: string;
    milestones: [string, string, string][];
    sources: string;
    placeTitle: string;
    place: Pair[];
  };
  support: { title: string; text: string; uses: string[]; img: Img };
  collab: { title: string; text: string; fine: string; formats: Pair[] };
};

type L = { fr?: string; en?: string } | undefined;
type LImage = (SanityImage & { alt?: L | string }) | undefined;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = Record<string, any> | null;

const CONTENT = groq`{
  "settings": *[_id == "settings"][0],
  "home": *[_id == "homePage"][0],
  "works": *[_id == "worksPage"][0],
  "visit": *[_id == "visitPage"][0],
  "gallery": *[_id == "galleryPage"][0],
  "support": *[_id == "supportPage"][0],
  "collab": *[_id == "collabPage"][0]
}`;

const LINKS: Record<string, string> = {
  book: R.book,
  visit: R.visiter,
  programme: R.programme,
  gallery: R.galerie,
  works: R.oeuvres,
  support: R.give,
  collab: R.collaborer,
};
const TONES: Record<string, Slide["tone"]> = { red: "", blue: "b", dark: "k" };

const fetchRaw = cache(async () => {
  try {
    return await sanityFetch<Record<string, Raw>>({ query: CONTENT, tags: ["siteContent"] });
  } catch (err) {
    console.error("[sanity] site content", err);
    return {} as Record<string, Raw>;
  }
});

/** Text in `lang`; else the built-in text; else the French text from Sanity. */
const pick = (v: L, lang: Lang, fallback?: string) => v?.[lang]?.trim() || fallback || v?.fr?.trim() || "";

/** A Sanity list when staff filled it, otherwise the built-in one. */
function list<T>(items: unknown, map: (item: Raw, i: number) => T | null, fallback: T[]): T[] {
  if (!Array.isArray(items) || !items.length) return fallback;
  const out = items.map((x, i) => map(x as Raw, i)).filter((x): x is T => x !== null);
  return out.length ? out : fallback;
}

/** Width and height are part of the asset ID: image-<hash>-1290x860-jpg. */
function dims(ref?: string) {
  const m = ref?.match(/-(\d+)x(\d+)-[a-z]+$/);
  return m ? { w: +m[1], h: +m[2] } : { w: 1200, h: 800 };
}

function image(v: LImage, lang: Lang, fallback: Img, width = 1400): Img {
  if (!v?.asset?._ref) return fallback;
  const { w, h } = dims(v.asset._ref);
  const alt = typeof v.alt === "string" ? v.alt : pick(v.alt, lang, fallback.alt);
  return {
    src: urlFor(v).width(Math.min(width, w)).fit("max").auto("format").url(),
    w: Math.min(width, w),
    h: Math.round((h * Math.min(width, w)) / w),
    alt,
    pos: hotspotPosition(v) ?? "50% 50%",
  };
}

export const getContent = cache(async (lang: Lang): Promise<Content> => {
  const d = getDict(lang);
  const raw = await fetchRaw();
  const s = raw.settings ?? {};
  const home = raw.home ?? {};
  const wo = raw.works ?? {};
  const vi = raw.visit ?? {};
  const ga = raw.gallery ?? {};
  const su = raw.support ?? {};
  const co = raw.collab ?? {};

  const phone = (s.phone as string | undefined)?.trim() || SITE.phoneDisplay;
  const digits = phone.replace(/\D/g, "");
  const insta = ((s.instagram as string | undefined)?.trim().replace(/^@/, "") || SITE.instagramHandle.slice(1)).replace(/\/$/, "");

  const site: SiteInfo = {
    phoneDisplay: phone,
    phoneTel: `+${digits}`,
    whatsapp: `https://wa.me/${digits}`,
    email: (s.email as string | undefined)?.trim() || undefined,
    instagramHandle: `@${insta}`,
    instagramUrl: `https://www.instagram.com/${insta}/`,
    address: [pick(s.address1, lang, SITE.address[0]), pick(s.address2, lang, SITE.address[1])],
    utilMessage: pick(s.utilMessage, lang, d.util.message),
    freeStrong: pick(s.freeStrong, lang, d.freebar.strong),
    freeText: pick(s.freeText, lang, d.freebar.text),
  };

  const h = d.hero;
  const defaultSlides: Slide[] = [
    {
      img: { src: "/img/artiste-boubou-bleu.jpg", w: 1290, h: 860, alt: h.intro.alt, pos: "50% 35%" },
      tone: "",
      when: h.intro.when,
      title: h.intro.title,
      text: h.intro.text,
      cta: { href: R.book, label: h.intro.cta },
      more: { href: R.galerie, label: h.intro.more },
    },
    {
      img: { src: "/img/ile-plage.jpg", w: 1000, h: 1778, alt: h.island.alt, pos: "50% 53%" },
      tone: "b",
      when: h.island.when,
      title: h.island.title,
      text: h.island.text,
      cta: { href: R.visiter, label: h.island.cta },
    },
  ];
  const slides = list<Slide>(
    home.slides,
    (x, i) => {
      const title = pick(x?.title, lang);
      if (!x || !title) return null;
      const fb = defaultSlides[i] ?? defaultSlides[0];
      const moreLabel = pick(x.moreLabel, lang);
      return {
        img: image(x.image, lang, fb.img),
        tone: TONES[x.tone as string] ?? "",
        when: pick(x.when, lang),
        title,
        text: pick(x.text, lang),
        cta: { href: LINKS[x.ctaLink as string] ?? R.book, label: pick(x.ctaLabel, lang, d.cta.book) },
        more: moreLabel ? { href: LINKS[x.moreLink as string] ?? R.galerie, label: moreLabel } : undefined,
      };
    },
    defaultSlides,
  );

  const f = d.programme.featured;
  const w = d.works;
  const v = d.visit;
  const g = d.gallery;
  const sp = d.support;
  const c = d.collab;

  return {
    site,
    slides,
    featured: {
      img: image(home.featuredImage, lang, { src: "/img/escalier-rouge.jpg", w: 576, h: 1024, alt: f.alt, pos: "50% 20%" }),
      when: pick(home.featuredWhen, lang, f.when),
      title: pick(home.featuredTitle, lang, f.title),
      text: pick(home.featuredText, lang, f.text),
      cta: pick(home.featuredCta, lang, f.cta),
    },
    works: {
      title: pick(wo.title, lang, w.title),
      note: pick(wo.note, lang, w.note),
      mediaTitle: pick(wo.mediaTitle, lang, w.mediaTitle),
      photos: list(
        wo.photos,
        (x) => (x?.image?.asset ? { ...image(x.image, lang, { src: "", w: 0, h: 0, alt: "" }, 600), title: pick(x.title, lang), text: pick(x.text, lang) } : null),
        w.photos.map(({ src, w: pw, h: ph, alt, title, text }) => ({ src, w: pw, h: ph, alt, title, text })),
      ),
    },
    visit: {
      title: pick(vi.title, lang, v.title),
      lead: pick(vi.lead, lang, v.lead),
      img: image(vi.image, lang, { src: "/img/pirogues-ngor.jpg", w: 576, h: 1024, alt: v.figAlt, pos: "50% 66%" }),
      caption: pick(vi.caption, lang, v.figCaption),
      facts: list<Pair>(vi.facts, (x, i) => (pick(x?.label, lang) ? [pick(x?.label, lang), pick(x?.text, lang, v.facts[i]?.[1])] : null), v.facts),
      faq: list<Pair>(vi.faq, (x) => (pick(x?.question, lang) ? [pick(x?.question, lang), pick(x?.answer, lang)] : null), v.faq),
    },
    gallery: {
      title: pick(ga.title, lang, g.title),
      paragraphs: list<string>(ga.paragraphs, (x) => pick(x as L, lang) || null, [g.p1, g.p2, g.p3]),
      timeline: pick(ga.timelineTitle, lang, g.timeline),
      milestones: list<[string, string, string]>(
        ga.milestones,
        (x) => (x?.year ? [(x.color as string) || "#121418", x.year as string, pick(x.text, lang)] : null),
        g.milestones,
      ),
      sources: pick(ga.sources, lang, g.sources),
      placeTitle: pick(ga.placeTitle, lang, g.placeTitle),
      place: list<Pair>(ga.place, (x) => (pick(x?.title, lang) ? [pick(x?.title, lang), pick(x?.text, lang)] : null), g.place),
    },
    support: {
      title: pick(su.title, lang, sp.title),
      text: pick(su.text, lang, sp.text),
      uses: list<string>(su.uses, (x) => pick(x as L, lang) || null, sp.uses),
      img: image(su.image, lang, { src: "/img/terrasse-ocean.jpg", w: 576, h: 1024, alt: sp.figAlt, pos: "50% 66%" }),
    },
    collab: {
      title: pick(co.title, lang, c.title),
      text: pick(co.text, lang, c.text),
      fine: pick(co.fine, lang, c.fine),
      formats: list<Pair>(co.formats, (x) => (pick(x?.title, lang) ? [pick(x?.title, lang), pick(x?.text, lang)] : null), c.formats),
    },
  };
});
