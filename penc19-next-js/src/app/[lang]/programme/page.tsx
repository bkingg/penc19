import type { Metadata } from "next";
import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { R } from "@/lib/routes";
import { pastEvents, upcomingEvents } from "@/lib/data";
import PageIntro from "@/components/PageIntro";
import EventList from "@/components/EventList";
import { Featured } from "@/components/sections/ProgrammeSection";

export const revalidate = 60;
const PAGE_SIZE = 10;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const p = getDict(lang).programme;
  return { title: p.title, description: p.intro };
}

export default async function ProgrammePage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ periode?: string; page?: string }>;
}) {
  const { lang } = await params;
  const { periode, page: pageParam } = await searchParams;
  const p = getDict(lang).programme;
  const past = periode === "passes";
  const page = Math.max(1, parseInt(pageParam || "1", 10) || 1);

  const events = past ? await pastEvents(lang, page, PAGE_SIZE) : await upcomingEvents(lang, 50);
  const hasMore = past && events.length > PAGE_SIZE;
  const shown = past ? events.slice(0, PAGE_SIZE) : events;
  const base = href(lang, R.programme);

  return (
    <>
      <PageIntro lang={lang} title={p.title} text={p.intro} />
      <section className="band bx" id="programme" aria-label={p.title}>
        <div className="wrap prog">
          <Featured lang={lang} />
          <div>
            <nav className="tabs" aria-label={p.tabs}>
              <Link href={base} aria-current={!past ? "page" : undefined}>
                {p.upcoming}
              </Link>
              <Link href={`${base}?periode=passes`} aria-current={past ? "page" : undefined}>
                {p.past}
              </Link>
            </nav>
            <EventList lang={lang} events={shown} empty={past ? p.emptyPast : p.emptyUpcoming} past={past} />
            {past && (page > 1 || hasMore) && (
              <nav className="pager" aria-label={p.tabs}>
                {page > 1 ? (
                  <Link className="more" href={`${base}?periode=passes${page > 2 ? `&page=${page - 1}` : ""}`}>
                    {p.prevPage}
                  </Link>
                ) : (
                  <span />
                )}
                {hasMore && (
                  <Link className="more" href={`${base}?periode=passes&page=${page + 1}`}>
                    {p.nextPage}
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
