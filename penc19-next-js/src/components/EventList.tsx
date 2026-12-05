import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { fmt } from "@/lib/dates";
import { chipClass, chipLabel, eventMeta, placesLeft } from "@/lib/events";
import type { EventSummary } from "@/sanity/queries";

export default function EventList({
  lang,
  events,
  empty,
  past = false,
}: {
  lang: Lang;
  events: EventSummary[];
  empty: string;
  past?: boolean;
}) {
  const p = getDict(lang).programme;
  if (!events.length) {
    return (
      <ol className="evs">
        <li>
          <span className="empty" style={{ gridColumn: "1 / -1" }}>
            {empty}
          </span>
        </li>
      </ol>
    );
  }
  return (
    <ol className="evs">
      {events.map((ev) => {
        const url = href(lang, `/programme/${ev.slug}`);
        const left = placesLeft(ev);
        const full = !past && left === 0;
        return (
          <li key={ev._id}>
            <time dateTime={ev.startDate}>
              <b>{fmt(lang, ev.startDate, { day: "numeric" })}</b>
              {fmt(lang, ev.startDate, { month: "short" })}
            </time>
            <div>
              <p className="tags">
                <span className={`chip ${chipClass[ev.access]}`}>{chipLabel(lang, ev)}</span>
                {full && <span className="chip">{p.full}</span>}
              </p>
              <h3>
                <Link href={url}>{ev.title}</Link>
              </h3>
              <p className="meta">{eventMeta(lang, ev)}</p>
            </div>
            {!past && (
              <Link className="btn ghost sm" href={`${url}#inscription`} aria-label={`${p.ctas[ev.access]} : ${ev.title}`}>
                {full ? p.full : p.ctas[ev.access]}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
