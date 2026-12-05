import Image from "next/image";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { GRAINS, PALETTES } from "@/lib/mosaic";
import Mosaic from "../Mosaic";
import GiveForm from "../GiveForm";

/** Yellow band: why contributions matter, and the contribution form. */
export default function SupportSection({ lang, headingLevel = 2, cancelled = false }: { lang: Lang; headingLevel?: 1 | 2; cancelled?: boolean }) {
  const s = getDict(lang).support;
  const H = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className="band bx sup has-mz" id="soutenir" aria-labelledby="so-h" style={{ backgroundImage: GRAINS.yellow() }}>
      <Mosaic cols={PALETTES.FULL} grout="#f4f1ea" seed={6} className="mz-sup" />
      <div className="wrap sg">
        <div>
          <H id="so-h">{s.title}</H>
          <p>{s.text}</p>
          <ul className="uses">
            {s.uses.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
          <figure className="sfig">
            <div className="ph">
              <Image src="/img/terrasse-ocean.jpg" alt={s.figAlt} fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectPosition: "50% 66%" }} />
            </div>
          </figure>
        </div>
        <GiveForm lang={lang} cancelled={cancelled} />
      </div>
    </section>
  );
}
