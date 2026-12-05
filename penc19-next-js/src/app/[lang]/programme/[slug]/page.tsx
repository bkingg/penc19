import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { longDay, todayInDakar } from "@/lib/dates";
import { chipClass, chipLabel, placesLeft } from "@/lib/events";
import { R } from "@/lib/routes";
import { sanityFetch } from "@/sanity/client";
import { EVENT_BY_SLUG, type EventDetail } from "@/sanity/queries";
import { hotspotPosition, urlFor } from "@/sanity/image";
import PageIntro from "@/components/PageIntro";
import EventRegistrationForm from "@/components/EventRegistrationForm";

export const revalidate = 60;

async function getEvent(lang: Lang, slug: string) {
  return sanityFetch<EventDetail | null>({ query: EVENT_BY_SLUG, params: { language: lang, slug }, tags: ["event"] })
    .then((ev) => (ev ? { ...ev, title: ev.title?.trim() ?? "" } : null))
    .catch(() => null);
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const ev = await getEvent(lang, slug);
  if (!ev) return {};
  return {
    title: ev.title,
    description: ev.excerpt,
    openGraph: ev.image?.asset ? { images: [urlFor(ev.image).width(1200).height(630).fit("crop").url()] } : undefined,
    alternates: {
      languages: Object.fromEntries((ev.translations || []).filter((t) => t.slug).map((t) => [t.language, `/${t.language}/programme/${t.slug}`])),
    },
  };
}

export default async function EventPage({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params;
  const ev = await getEvent(lang, slug);
  if (!ev) notFound();

  const d = getDict(lang);
  const p = d.programme;
  const isPast = ev.startDate < todayInDakar();
  const left = placesLeft(ev);
  const img = ev.image?.asset
    ? { src: urlFor(ev.image).width(1400).fit("max").auto("format").url(), alt: ev.image.alt || ev.title, pos: hotspotPosition(ev.image) }
    : { src: "/img/artiste-mur-rouge.jpg", alt: d.hero.eventAlt, pos: "50% 30%" };

  const facts: [string, string | undefined][] = [
    [p.detail.when, `${longDay(lang, ev.startDate)}${ev.time ? ` · ${ev.time}` : ""}`],
    [p.detail.where, ev.location],
    [p.detail.audience, ev.audience],
    [p.detail.access, chipLabel(lang, ev)],
    [p.detail.capacity, left !== null && !isPast ? (left > 0 ? p.detail.left(left) : p.full) : undefined],
  ];

  return (
    <>
      <PageIntro lang={lang} title={ev.title} crumbs={[[R.programme, p.title]]} />
      <section className="band bx">
        <div className="wrap ev-hero">
          <div style={{ display: "grid", gap: 24 }}>
            <figure className="ph" style={{ aspectRatio: "4/3" }}>
              <Image src={img.src} alt={img.alt} fill sizes="(max-width: 900px) 100vw, 55vw" style={{ objectPosition: img.pos }} priority />
            </figure>
            {ev.description && (
              <div className="prose">
                <PortableText value={ev.description} />
              </div>
            )}
          </div>
          <div style={{ display: "grid", gap: 24 }}>
            <p className="tags">
              <span className={`chip ${chipClass[ev.access]}`}>{chipLabel(lang, ev)}</span>
            </p>
            {ev.excerpt && <p className="lead" style={{ marginTop: 0 }}>{ev.excerpt}</p>}
            <dl className="ev-facts">
              {facts
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
            {isPast ? (
              <p className="alert">{p.detail.past}</p>
            ) : left === 0 ? (
              <p className="alert">
                {p.detail.fullText}{" "}
                <Link href={href(lang, R.contact)}>{d.nav.contact}</Link>
              </p>
            ) : (
              <EventRegistrationForm lang={lang} eventId={ev._id} access={ev.access} max={left === null ? 20 : Math.min(20, left)} />
            )}
            <Link className="more" href={href(lang, R.programme)} style={{ justifySelf: "start" }}>
              {p.detail.back}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
