import { type Lang, locale } from "./i18n";
import { SITE } from "./site";

/** Today's date in Dakar as YYYY-MM-DD. */
export function todayInDakar(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SITE.timeZone }).format(now);
}

/** Add days to a YYYY-MM-DD date. */
export function addDays(ymd: string, days: number) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** A YYYY-MM-DD date as a UTC Date (Dakar is UTC+0 all year). */
export function ymdToDate(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function fmt(lang: Lang, ymd: string, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale(lang), { timeZone: "UTC", ...opts }).format(ymdToDate(ymd));
}

export const cap1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Samedi 12 décembre" / "Saturday 12 December" */
export function longDay(lang: Lang, ymd: string) {
  return cap1(fmt(lang, ymd, { weekday: "long", day: "numeric", month: "long" }));
}

/** "12 décembre 2026" */
export function fullDate(lang: Lang, ymd: string) {
  return fmt(lang, ymd, { day: "numeric", month: "long", year: "numeric" });
}
