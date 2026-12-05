import type { Lang } from "@/lib/i18n";

/**
 * Sanity fields are either the new {fr, en} pairs or, on documents from the
 * previous site, plain values (one document per language). Returns the value
 * in `lang`, falling back to French, then English.
 */
export function localize<T>(value: unknown, lang: Lang): T | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "object" && !Array.isArray(value) && ("fr" in value || "en" in value)) {
    const v = value as { fr?: T; en?: T };
    const ok = (x?: T) => x !== undefined && x !== null && (typeof x !== "string" || x.trim() !== "") && (!Array.isArray(x) || x.length > 0);
    return ok(v[lang]) ? v[lang] : ok(v.fr) ? v.fr : ok(v.en) ? v.en : undefined;
  }
  return value as T;
}

/** Same, for text: trimmed, never undefined. */
export const localizeText = (value: unknown, lang: Lang) => (localize<string>(value, lang) ?? "").trim();
