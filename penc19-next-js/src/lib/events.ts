import type { Lang } from "./i18n";
import { getDict } from "./dictionaries";
import { cap1, fmt } from "./dates";
import type { EventSummary } from "@/sanity/queries";

export const chipClass = { free: "free", paid: "paid", premium: "prem" } as const;

export function chipLabel(lang: Lang, ev: EventSummary) {
  const c = getDict(lang).programme.chips;
  if (ev.access === "paid") return ev.price ? `${c.paid} · ${ev.price}` : c.paidDefault;
  if (ev.access === "premium") return ev.price ? `${c.premium} · ${ev.price}` : c.premium;
  return c.free;
}

export function placesLeft(ev: EventSummary) {
  return typeof ev.capacity === "number" ? Math.max(0, ev.capacity - (ev.reserved ?? 0)) : null;
}

/** "Sam. 12 déc. · 16:30 · Bibliothèque · 20 places" */
export function eventMeta(lang: Lang, ev: EventSummary) {
  const p = getDict(lang).programme;
  const parts = [cap1(fmt(lang, ev.startDate, { weekday: "short", day: "numeric", month: "short" }))];
  if (ev.time) parts.push(ev.time);
  if (ev.location) parts.push(ev.location);
  if (ev.audience) parts.push(ev.audience);
  if (typeof ev.capacity === "number") parts.push(ev.access === "premium" ? p.upTo(ev.capacity) : p.places(ev.capacity));
  return parts.join(" · ");
}
