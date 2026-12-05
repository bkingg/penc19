export const languages = ["fr", "en"] as const;
export type Lang = (typeof languages)[number];
export const defaultLanguage: Lang = "fr";

export function isValidLanguage(language: string): language is Lang {
  return (languages as readonly string[]).includes(language);
}

/** Locale used for Intl formatting. */
export function locale(lang: Lang) {
  return lang === "fr" ? "fr-FR" : "en-GB";
}

/** Build a site path for a language: href("fr", "/visiter") → "/fr/visiter". */
export function href(lang: Lang, path = "") {
  if (!path || path === "/") return `/${lang}`;
  return `/${lang}${path.startsWith("/") || path.startsWith("#") ? "" : "/"}${path}`;
}
