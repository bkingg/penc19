import Image from "next/image";
import type { Lang } from "@/lib/i18n";
import { GRAINS, PALETTES } from "@/lib/mosaic";
import Mosaic from "../Mosaic";
import GiveForm from "../GiveForm";
import { getContent } from "@/lib/content";

/** Yellow band: why contributions matter, and the contribution form. */
export default async function SupportSection({ lang, headingLevel = 2, cancelled = false }: { lang: Lang; headingLevel?: 1 | 2; cancelled?: boolean }) {
  const { support: s } = await getContent(lang);
  const H = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className="band bx sup has-mz" id="soutenir" aria-labelledby="so-h" style={{ backgroundImage: GRAINS.yellow() }}>
      <Mosaic cols={PALETTES.FULL} grout="#f4f1ea" seed={6} className="mz-sup" />
      <div className="wrap sg">
        <div>
          <H id="so-h">{s.title}</H>
          <p>{s.text}</p>
          <ul className="uses">
            {s.uses.map((u, i) => (
              <li key={i}>{u}</li>
            ))}
          </ul>
          <figure className="sfig">
            <div className="ph">
              <Image src={s.img.src} alt={s.img.alt} fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectPosition: s.img.pos }} />
            </div>
          </figure>
        </div>
        <GiveForm lang={lang} cancelled={cancelled} />
      </div>
    </section>
  );
}
