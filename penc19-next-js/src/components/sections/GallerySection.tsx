import Image from "next/image";
import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { R } from "@/lib/routes";

/** The meaning of the name, the artist's story and his timeline. */
export default function GallerySection({ lang, full = false }: { lang: Lang; full?: boolean }) {
  const g = getDict(lang).gallery;
  const H = full ? "h1" : "h2";
  return (
    <section className="band bx" id="galerie" aria-labelledby="ga-h">
      <div className="wrap gg">
        <div className="gt">
          <H id="ga-h">{g.title}</H>
          <p>{g.p1}</p>
          <p>{g.p2}</p>
          <p>{g.p3}</p>
          <Image className="sig" src="/img/signature.png" width={792} height={394} alt={g.sigAlt} />
          {!full && (
            <Link className="more" href={href(lang, R.galerie)}>
              {g.more}
            </Link>
          )}
        </div>
        <div>
          <h3>{g.timeline}</h3>
          <div className="bar" role="img" aria-label={g.bar}>
            <div className="seg" style={{ flex: 59, background: "#0b3d91" }}>
              {g.engineer}
            </div>
            <div className="seg" style={{ flex: 10, background: "#f6c21c" }} />
            <div className="seg" style={{ flex: 4, background: "#c8231b" }} />
          </div>
          <div className="ends">
            <span>1952</span>
            <span>2025</span>
          </div>
          <ol className="ms">
            {g.milestones.map(([color, year, text]) => (
              <li key={year}>
                <i style={{ background: color }} />
                <b>{year}</b>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <p className="note" style={{ marginTop: 22 }}>
            {g.sources}
          </p>
        </div>
      </div>
    </section>
  );
}
