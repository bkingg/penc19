import "server-only";
import { sanityFetch } from "@/sanity/client";
import {
  EVENT_BY_SLUG,
  EVENT_TRANSLATION_SLUG,
  LATEST_PAST_EVENT,
  MEDIA_ITEMS,
  PAST_EVENTS,
  UPCOMING_EVENTS,
  type EventDetail,
  type EventSummary,
  type MediaItem,
  type RawEvent,
  type RawMediaItem,
} from "@/sanity/queries";
import { localize, localizeText } from "@/sanity/localize";
import type { PortableTextBlock } from "next-sanity";
import { todayInDakar } from "./dates";
import type { Lang } from "./i18n";

/**
 * Content reads. If Sanity can't be reached the page still renders, with
 * empty lists, rather than failing.
 */
async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return (await p) ?? fallback;
  } catch (err) {
    console.error("[sanity]", err);
    return fallback;
  }
}

/** One event in one language. Editors sometimes leave spaces around titles. */
function toEvent(ev: RawEvent, lang: Lang): EventSummary {
  const { language: _language, description: _description, translations: _translations, ...rest } = ev;
  void _language;
  void _description;
  void _translations;
  return {
    ...rest,
    title: localizeText(ev.title, lang),
    excerpt: localizeText(ev.excerpt, lang) || undefined,
    location: localizeText(ev.location, lang) || undefined,
    audience: localizeText(ev.audience, lang) || undefined,
    image: ev.image ? { ...ev.image, alt: localizeText(ev.image.alt, lang) || undefined } : undefined,
  };
}
const toEvents = (lang: Lang) => (l: RawEvent[]) => l.map((ev) => toEvent(ev, lang));

export const upcomingEvents = (lang: Lang, limit = 4) =>
  safe(sanityFetch<RawEvent[]>({ query: UPCOMING_EVENTS, params: { language: lang, today: todayInDakar(), limit }, tags: ["event"] }), []).then(toEvents(lang));

export const pastEvents = (lang: Lang, page: number, size: number) =>
  safe(
    sanityFetch<RawEvent[]>({
      query: PAST_EVENTS,
      params: { language: lang, today: todayInDakar(), offset: (page - 1) * size, end: page * size + 1 },
      tags: ["event"],
    }),
    [],
  ).then(toEvents(lang));

export const latestPastEvent = (lang: Lang) =>
  safe(sanityFetch<RawEvent | null>({ query: LATEST_PAST_EVENT, params: { language: lang, today: todayInDakar() }, tags: ["event"] }), null).then((ev) =>
    ev ? toEvent(ev, lang) : null,
  );

/** The event at /<lang>/programme/<slug>, with its address in each language. */
export const eventBySlug = (lang: Lang, slug: string) =>
  safe(sanityFetch<RawEvent | null>({ query: EVENT_BY_SLUG, params: { language: lang, slug }, tags: ["event"] }), null).then((ev): EventDetail | null => {
    if (!ev) return null;
    return {
      ...toEvent(ev, lang),
      description: localize<PortableTextBlock[]>(ev.description, lang),
      // Bilingual events share one address; the previous site's have one per language.
      translations: ev.language ? ev.translations : [{ language: "fr", slug: ev.slug }, { language: "en", slug: ev.slug }],
    };
  });

/** Address in `lang` of an event published under another language's address (previous site). */
export const eventTranslationSlug = (lang: Lang, slug: string) =>
  safe(sanityFetch<string | null>({ query: EVENT_TRANSLATION_SLUG, params: { language: lang, slug }, tags: ["event"] }), null);

export const mediaItems = (lang: Lang) =>
  safe(sanityFetch<RawMediaItem[]>({ query: MEDIA_ITEMS, tags: ["mediaItem"] }), []).then((l) =>
    l
      .map((m): MediaItem => ({
        ...m,
        title: localizeText(m.title, lang),
        dateLabel: localizeText(m.dateLabel, lang) || undefined,
        description: localizeText(m.description, lang) || undefined,
      }))
      .filter((m) => m.title),
  );
