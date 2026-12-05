"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isValidLanguage, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";

export default function NotFound() {
  const seg = usePathname()?.split("/")[1] || "fr";
  const lang: Lang = isValidLanguage(seg) ? seg : "fr";
  const t = getDict(lang).notFound;
  return (
    <section className="band bx">
      <div className="wrap center-msg">
        <h1>{t.title}</h1>
        <p className="lead">{t.text}</p>
        <Link className="btn" href={`/${lang}`}>
          {t.home}
        </Link>
      </div>
    </section>
  );
}
