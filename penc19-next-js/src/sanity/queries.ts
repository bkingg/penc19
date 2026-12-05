import { groq } from "next-sanity";
import type { PortableTextBlock } from "next-sanity";
import type { SanityImage } from "./image";

export type EventAccess = "free" | "paid" | "premium";

export type EventSummary = {
  _id: string;
  title: string;
  slug: string;
  startDate: string;
  time?: string;
  location?: string;
  audience?: string;
  access: EventAccess;
  price?: string;
  capacity?: number;
  reserved?: number;
  excerpt?: string;
  image?: SanityImage;
};

export type EventDetail = EventSummary & {
  description?: PortableTextBlock[];
  translations?: { language: string; slug: string }[];
};

export type MediaItem = {
  _id: string;
  title: string;
  kind: "article" | "video" | "audio" | "writing" | "book";
  mediaLanguage?: string;
  dateLabel?: string;
  description?: string;
  url?: string;
  fileUrl?: string;
};

/** Raw shapes: text fields are {fr, en} (new) or plain (previous site). */
export type RawEvent = Omit<EventSummary, "title" | "excerpt" | "location" | "audience" | "image"> & {
  language?: string;
  title?: unknown;
  excerpt?: unknown;
  location?: unknown;
  audience?: unknown;
  image?: SanityImage & { alt?: unknown };
  description?: unknown;
  translations?: { language: string; slug: string }[];
};

export type RawMediaItem = Omit<MediaItem, "title" | "dateLabel" | "description"> & { title?: unknown; dateLabel?: unknown; description?: unknown };

/** Events of the current language (previous site) or bilingual (new). */
const EVENT_FILTER = groq`_type == "event" && (!defined(language) || language == $language) && defined(slug.current)`;

const EVENT_FIELDS = groq`
  _id,
  language,
  title,
  "slug": slug.current,
  startDate,
  time,
  location,
  audience,
  "access": coalesce(access, "free"),
  price,
  capacity,
  "reserved": coalesce(*[_id == "eventCounter-" + ^._id][0].reserved, 0),
  excerpt,
  image
`;

export const UPCOMING_EVENTS = groq`*[${EVENT_FILTER} && startDate >= $today]
  | order(startDate asc, time asc) [0...$limit] { ${EVENT_FIELDS} }`;

export const PAST_EVENTS = groq`*[${EVENT_FILTER} && startDate < $today]
  | order(startDate desc) [$offset...$end] { ${EVENT_FIELDS} }`;

export const LATEST_PAST_EVENT = groq`*[${EVENT_FILTER} && startDate < $today]
  | order(startDate desc) [0] { ${EVENT_FIELDS} }`;

export const EVENT_BY_SLUG = groq`*[${EVENT_FILTER} && slug.current == $slug][0] {
  ${EVENT_FIELDS},
  description,
  "translations": *[_type == "translation.metadata" && references(^._id)][0].translations[]{
    "language": coalesce(language, _key), "slug": value->slug.current
  }
}`;

/** An event of the previous site found under its other language's address: where it lives in $language. */
export const EVENT_TRANSLATION_SLUG = groq`*[_type == "event" && slug.current == $slug][0]{
  "slug": *[_type == "translation.metadata" && references(^._id)][0].translations[coalesce(language, _key) == $language][0].value->slug.current
}.slug`;

export const MEDIA_ITEMS = groq`*[_type == "mediaItem"] | order(coalesce(order, 999) asc, _createdAt desc) {
  _id,
  title,
  kind,
  mediaLanguage,
  dateLabel,
  description,
  url,
  "fileUrl": file.asset->url
}`;

/** New bilingual text page first, then the previous site's page in $language. */
export const LEGAL_PAGE = groq`coalesce(
  *[_type == "textPage" && slug.current == $slug][0]{ title, body },
  *[_type == "page" && language == $language && slug.current == $slug][0]{
    title,
    "body": sections[_type == "rich_text"].richText[]
  }
)`;
