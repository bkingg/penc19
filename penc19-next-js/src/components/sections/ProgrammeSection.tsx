import Image from "next/image";
import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { fullDate } from "@/lib/dates";
import { R } from "@/lib/routes";
import type { EventSummary } from "@/sanity/queries";
import EventList from "../EventList";

/** Home page programme: the permanent exhibition, the next events and the latest past one. */
export default function ProgrammeSection({
  lang,
  events,
  lastPast,
}: {
  lang: Lang;
  events: EventSummary[];
  lastPast: EventSummary | null;
}) {
  const p = getDict(lang).programme;
  return (
    <section className="band bx" id="programme" aria-labelledby="prog-h">
      <div className="wrap">
        <div className="sh">
          <div>
            <h2 id="prog-h">{p.title}</h2>
          </div>
          <Link className="more" href={href(lang, R.programme)}>
            {p.all}
          </Link>
        </div>
        <div className="prog">
          <Featured lang={lang} />
          <div>
            <EventList lang={lang} events={events} empty={p.emptyUpcoming} />
            {lastPast && (
              <p className="past">
                <b>{p.pastLabel}</b>{" "}
                <Link href={href(lang, `/programme/${lastPast.slug}`)}>{lastPast.title}</Link>, {fullDate(lang, lastPast.startDate)}.{" "}
                <Link href={href(lang, `${R.programme}?periode=passes`)}>{p.archives}</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Featured({ lang }: { lang: Lang }) {
  const f = getDict(lang).programme.featured;
  return (
    <article className="feat">
      <figure className="ph">
        <Image src="/img/escalier-rouge.jpg" alt={f.alt} fill sizes="(max-width: 900px) 100vw, 40vw" style={{ objectPosition: "50% 20%" }} />
      </figure>
      <p className="when">{f.when}</p>
      <h3>{f.title}</h3>
      <p>{f.text}</p>
      <Link className="btn" href={href(lang, R.book)}>
        {f.cta}
      </Link>
    </article>
  );
}
