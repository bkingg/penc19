import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { GRAINS } from "@/lib/mosaic";
import { R } from "@/lib/routes";

/** Dark band: collaboration formats. `withForm`: the Collaborate page, where the form follows. */
export default function CollabSection({ lang, withForm = false }: { lang: Lang; withForm?: boolean }) {
  const c = getDict(lang).collab;
  const H = withForm ? "h1" : "h2";
  return (
    <section className="band bx collab" id="collaborer" aria-labelledby="co-h" style={{ backgroundImage: GRAINS.dark() }}>
      <div className="wrap cg">
        <div>
          <H id="co-h">{c.title}</H>
          <p>{c.text}</p>
          {!withForm && (
            <Link className="btn y" href={href(lang, `${R.collaborer}#proposer`)}>
              {c.cta}
            </Link>
          )}
          <p className="fine">{c.fine}</p>
        </div>
        <ul className="formats">
          {c.formats.map(([b, s]) => (
            <li key={b}>
              <b>{b}</b>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
