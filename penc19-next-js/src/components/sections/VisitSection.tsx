import Image from "next/image";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { frieze, GRAINS, PALETTES } from "@/lib/mosaic";
import { getContent } from "@/lib/content";
import Mosaic from "../Mosaic";
import BookingForm from "../BookingForm";

const FACT_IDS = ["", "acces", "", "", "", "regles", ""];

/** Blue band: practical facts and the booking form. */
export default async function VisitSection({ lang, headingLevel = 2 }: { lang: Lang; headingLevel?: 1 | 2 }) {
  const v = getDict(lang).visit;
  const { visit: c, site: SITE } = await getContent(lang);
  const H = headingLevel === 1 ? "h1" : "h2";
  return (
    <>
      <div className="frieze" aria-hidden="true" style={{ backgroundImage: frieze() }} />
      <section className="band bx visit has-mz" id="visiter" aria-labelledby="vi-h" style={{ backgroundImage: GRAINS.blue() }}>
        <Mosaic cols={PALETTES.BLUE} grout="#08327a" seed={5} className="mz-visit" />
        <div className="wrap vg">
          <div>
            <H id="vi-h">{c.title}</H>
            <p className="lead">{c.lead}</p>
            <figure className="vfig">
              <div className="ph">
                <Image src={c.img.src} alt={c.img.alt} fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectPosition: c.img.pos }} />
              </div>
              <figcaption>{c.caption}</figcaption>
            </figure>
            <dl className="facts">
              {c.facts.map(([dt, dd], i) => (
                <div key={`${i}-${dt}`} id={FACT_IDS[i] || undefined}>
                  <dt>{dt}</dt>
                  <dd>{dd}</dd>
                </div>
              ))}
              <div>
                <dt>{v.questions}</dt>
                <dd>
                  {v.questionsText} <a href={`tel:${SITE.phoneTel}`}>{SITE.phoneDisplay}</a>
                </dd>
              </div>
            </dl>
          </div>
          <BookingForm lang={lang} />
        </div>
      </section>
    </>
  );
}
