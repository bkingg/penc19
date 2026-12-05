import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";

/** Heading band at the top of inner pages. */
export default function PageIntro({
  lang,
  title,
  text,
  crumbs = [],
}: {
  lang: Lang;
  title: string;
  text?: string;
  crumbs?: [string, string][];
}) {
  return (
    <section className="pi bx">
      <div className="wrap">
        <nav className="crumb" aria-label={lang === "fr" ? "Fil d'Ariane" : "Breadcrumb"}>
          <Link href={href(lang)}>Pénc 1.9</Link>
          {crumbs.map(([path, label]) => (
            <span key={path}>
              {" / "}
              <Link href={href(lang, path)}>{label}</Link>
            </span>
          ))}
        </nav>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
