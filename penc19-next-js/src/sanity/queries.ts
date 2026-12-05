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

const EVENT_FIELDS = groq`
  _id,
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

export const UPCOMING_EVENTS = groq`*[
  _type == "event" && language == $language && defined(slug.current) && startDate >= $today
] | order(startDate asc, time asc) [0...$limit] { ${EVENT_FIELDS} }`;

export const PAST_EVENTS = groq`*[
  _type == "event" && language == $language && defined(slug.current) && startDate < $today
] | order(startDate desc) [$offset...$end] { ${EVENT_FIELDS} }`;

export const LATEST_PAST_EVENT = groq`*[
  _type == "event" && language == $language && defined(slug.current) && startDate < $today
] | order(startDate desc) [0] { ${EVENT_FIELDS} }`;

export const EVENT_BY_SLUG = groq`*[
  _type == "event" && language == $language && slug.current == $slug
][0] {
  ${EVENT_FIELDS},
  description,
  "translations": *[_type == "translation.metadata" && references(^._id)][0].translations[]{
    "language": coalesce(language, _key), "slug": value->slug.current
  }
}`;

export const MEDIA_ITEMS = groq`*[_type == "mediaItem"] | order(coalesce(order, 999) asc, _createdAt desc) {
  _id,
  "title": coalesce(title[$language], title.fr, title.en),
  kind,
  mediaLanguage,
  "dateLabel": coalesce(dateLabel[$language], dateLabel.fr),
  "description": coalesce(description[$language], description.fr),
  url,
  "fileUrl": file.asset->url
}`;

export const LEGAL_PAGE = groq`*[_type == "page" && language == $language && slug.current == $slug][0]{
  title,
  "body": sections[_type == "rich_text"].richText[]
}`;
