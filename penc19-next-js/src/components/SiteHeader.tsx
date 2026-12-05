"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { href, languages, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { R } from "@/lib/routes";
import type { SiteInfo } from "@/lib/content";

/** Utility bar, sticky header with mobile drawer, and the free-admission strip. */
export default function SiteHeader({ lang, site }: { lang: Lang; site: SiteInfo }) {
  const d = getDict(lang);
  const pathname = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const nav: [string, string][] = [
    [R.programme, d.nav.programme],
    [R.oeuvres, d.nav.oeuvres],
    [R.visiter, d.nav.visiter],
    [R.galerie, d.nav.galerie],
    [R.collaborer, d.nav.collaborer],
  ];
  const isCurrent = (p: string) => pathname === href(lang, p) || pathname.startsWith(href(lang, p) + "/");
  const rest = pathname.split("/").slice(2);
  // Event pages keep their address: the event page finds the translation when it differs.
  const otherLangPath = (l: Lang) => `/${l}${rest.length ? "/" + rest.join("/") : ""}`;

  return (
    <>
      <div className="util bx">
        <div className="wrap">
          <p className="msg">
            <span className="dot" />
            {site.utilMessage}
          </p>
          <nav aria-label={d.util.label}>
            <Link href={href(lang, R.soutenir)}>{d.nav.soutenir}</Link>
            <Link href={href(lang, R.contact)}>{d.nav.contact}</Link>
            {languages.map((l) => (
              <Link key={l} href={otherLangPath(l)} lang={l} hrefLang={l} aria-current={l === lang ? "true" : undefined}>
                {l.toUpperCase()}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <header className="hd bx">
        <div className="wrap hd-in">
          <Link className="logo" href={href(lang)} aria-label={d.brand.home}>
            <b>Pénc 1.9</b>
            <span>{d.brand.tagline}</span>
          </Link>
          <nav className="main" aria-label={d.nav.main}>
            {nav.map(([p, label]) => (
              <Link key={p} href={href(lang, p)} aria-current={isCurrent(p) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="hd-ctas">
            <Link className="btn" href={href(lang, R.book)}>
              {d.cta.book}
            </Link>
            <Link className="btn b" href={href(lang, R.give)}>
              {d.cta.donate}
            </Link>
          </div>
          <button ref={menuRef} className="menu" aria-expanded={open} aria-controls="drawer" onClick={() => setOpen((o) => !o)}>
            {open ? d.nav.close : d.nav.menu}
          </button>
        </div>
        <nav className="wrap" id="drawer" aria-label={d.nav.drawer} hidden={!open} onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          {[...nav, [R.soutenir, d.nav.soutenir] as [string, string], [R.contact, d.nav.contact] as [string, string]].map(([p, label]) => (
            <Link key={p} href={href(lang, p)} aria-current={isCurrent(p) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="freebar bx">
        <div className="wrap">
          <p>
            <b>{site.freeStrong}</b> {site.freeText}
          </p>
          <Link href={href(lang, R.visiter)}>{d.freebar.link}</Link>
        </div>
      </div>
    </>
  );
}
