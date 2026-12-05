import "server-only";
import { sanityFetch } from "@/sanity/client";
import { LATEST_PAST_EVENT, MEDIA_ITEMS, PAST_EVENTS, UPCOMING_EVENTS, type EventSummary, type MediaItem } from "@/sanity/queries";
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

/** Editors sometimes leave spaces around titles. */
const tidy = <T extends EventSummary | null>(ev: T): T => (ev ? { ...ev, title: ev.title?.trim() ?? "" } : ev);

export const upcomingEvents = (lang: Lang, limit = 4) =>
  safe(sanityFetch<EventSummary[]>({ query: UPCOMING_EVENTS, params: { language: lang, today: todayInDakar(), limit }, tags: ["event"] }), []).then((l) => l.map(tidy));

export const pastEvents = (lang: Lang, page: number, size: number) =>
  safe(
    sanityFetch<EventSummary[]>({
      query: PAST_EVENTS,
      params: { language: lang, today: todayInDakar(), offset: (page - 1) * size, end: page * size + 1 },
      tags: ["event"],
    }),
    [],
  ).then((l) => l.map(tidy));

export const latestPastEvent = (lang: Lang) =>
  safe(sanityFetch<EventSummary | null>({ query: LATEST_PAST_EVENT, params: { language: lang, today: todayInDakar() }, tags: ["event"] }), null).then(tidy);

export const mediaItems = (lang: Lang) => safe(sanityFetch<MediaItem[]>({ query: MEDIA_ITEMS, params: { language: lang }, tags: ["mediaItem"] }), []);
