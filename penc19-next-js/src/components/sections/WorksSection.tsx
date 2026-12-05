import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { GRAINS } from "@/lib/mosaic";
import { R } from "@/lib/routes";
import type { MediaItem } from "@/sanity/queries";
import PhotoRail from "./PhotoRail";

/** Red band: photo strip of the place, then the artist in the media. */
export default function WorksSection({ lang, media, headingLevel = 2 }: { lang: Lang; media: MediaItem[]; headingLevel?: 1 | 2 }) {
  const w = getDict(lang).works;
  const H = headingLevel === 1 ? "h1" : "h2";
  const items: MediaItem[] = media.length
    ? media
    : w.fallback.map((f, i) => ({ _id: `f${i}`, title: f.title, kind: f.kind as MediaItem["kind"], mediaLanguage: f.lang, description: f.text }));

  return (
    <section className="band bx redb" id="oeuvres" aria-labelledby="oe-h" style={{ backgroundImage: GRAINS.red() }}>
      <div className="wrap">
        <PhotoRail
          photos={w.photos}
          label={w.rail}
          prev={w.prev}
          next={w.next}
          heading={
            <div>
              <H id="oe-h">
                {headingLevel === 2 ? (
                  <Link href={href(lang, R.oeuvres)} style={{ textDecoration: "none" }}>
                    {w.title}
                  </Link>
                ) : (
                  w.title
                )}
              </H>
              <p className="note">{w.note}</p>
            </div>
          }
        />
        <h3 className="sub">{w.mediaTitle}</h3>
        <div className="media">
          {items.map((m) => {
            const link = m.url || m.fileUrl;
            const langLabel = m.mediaLanguage ? w.langs[m.mediaLanguage] : "";
            return (
              <article className="m" key={m._id}>
                <p className="ty">
                  {w.kinds[m.kind] ?? m.kind}
                  {langLabel ? ` · ${langLabel}` : ""}
                </p>
                <h3>{m.title}</h3>
                {(m.dateLabel || m.description) && <p>{[m.dateLabel, m.description].filter(Boolean).join(". ")}</p>}
                {link && (
                  <a href={link} target="_blank" rel="noopener">
                    {w.links[m.kind] ?? w.links.article}
                    <span className="sr"> {w.externalNote}</span>
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
