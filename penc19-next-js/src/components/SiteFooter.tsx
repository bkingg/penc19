import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { R } from "@/lib/routes";
import { getContent } from "@/lib/content";
import NewsletterForm from "./NewsletterForm";

export default async function SiteFooter({ lang }: { lang: Lang }) {
  const d = getDict(lang);
  const { site: SITE } = await getContent(lang);
  const f = d.footer;
  const h = (p: string) => href(lang, p);
  const visit = [R.book, `${R.visiter}#acces`, `${R.visiter}#regles`, `${R.visiter}#questions`];
  const gallery = [R.galerie, R.oeuvres, R.programme, R.collaborer];
  const support = [R.give, R.collaborer, R.contact];

  return (
    <footer className="ft bx" id="contact">
      <div className="wrap news">
        <div>
          <h3>{f.newsTitle}</h3>
          <p className="fine">{f.newsText}</p>
        </div>
        <NewsletterForm lang={lang} />
      </div>
      <div className="wrap fg">
        <div>
          <p className="logo" style={{ margin: 0 }}>
            <b>Pénc 1.9</b>
            <span>{d.brand.tagline}</span>
          </p>
          <p>
            {SITE.address[0]}
            <br />
            {SITE.address[1]}
          </p>
          <p>
            {f.phone}{" "}
            <a className="tel" href={`tel:${SITE.phoneTel}`}>
              {SITE.phoneDisplay}
            </a>
            <br />
            {f.instagram}{" "}
            <a className="tel" href={SITE.instagramUrl} rel="noopener" target="_blank">
              {SITE.instagramHandle}
            </a>
          </p>
        </div>
        <div>
          <h3>{f.visit}</h3>
          {f.visitLinks.map((label, i) => (
            <Link key={label} href={h(visit[i])}>
              {label}
            </Link>
          ))}
        </div>
        <div>
          <h3>{f.gallery}</h3>
          {f.galleryLinks.map((label, i) => (
            <Link key={label} href={h(gallery[i])}>
              {label}
            </Link>
          ))}
        </div>
        <div>
          <h3>{f.support}</h3>
          {f.supportLinks.map((label, i) => (
            <Link key={label} href={h(support[i])}>
              {label}
            </Link>
          ))}
        </div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} Atelier Pénc 1.9</span>
        <Link href={h(R.terms)}>{f.terms}</Link>
        <Link href={h(R.privacy)}>{f.privacy}</Link>
      </div>
    </footer>
  );
}
