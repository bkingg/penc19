import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { R } from "@/lib/routes";

const ICONS = {
  visit: (
    <>
      <rect x="4" y="7" width="24" height="21" />
      <path d="M4 13h24M10 4v6M22 4v6" />
    </>
  ),
  programme: <path d="M5 8h22M5 16h22M5 24h14" />,
  works: (
    <>
      <rect x="5" y="5" width="22" height="22" />
      <path d="M9 23l6-8 4 5 3-3 3 6" />
      <circle cx="20" cy="11" r="2" />
    </>
  ),
  support: <path d="M16 27S5 20 5 12a5.5 5.5 0 0 1 11-2 5.5 5.5 0 0 1 11 2c0 8-11 15-11 15z" />,
  collab: (
    <>
      <circle cx="12" cy="16" r="8" />
      <circle cx="20" cy="16" r="8" />
    </>
  ),
};

export default function QuickActions({ lang }: { lang: Lang }) {
  const a = getDict(lang).acts;
  const items = [
    ["visit", R.book, a.visit],
    ["programme", R.programme, a.programme],
    ["works", R.oeuvres, a.works],
    ["support", R.give, a.support],
    ["collab", R.collaborer, a.collab],
  ] as const;
  return (
    <nav className="acts bx" aria-label={a.label}>
      <div className="wrap acts-g">
        {items.map(([key, path, [title, sub]]) => (
          <Link key={key} href={href(lang, path)}>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              {ICONS[key]}
            </svg>
            <div>
              <b>{title}</b>
              <span>{sub}</span>
            </div>
            <i aria-hidden="true">→</i>
          </Link>
        ))}
      </div>
    </nav>
  );
}
