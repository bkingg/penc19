import type { Lang } from "../i18n";
import fr, { type Dict } from "./fr";
import en from "./en";

const dictionaries: Record<Lang, Dict> = { fr, en };

export function getDict(lang: Lang): Dict {
  return dictionaries[lang];
}

export type { Dict };
