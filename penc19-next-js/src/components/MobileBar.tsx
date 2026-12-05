"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { R } from "@/lib/routes";

/** Sticky "book a visit" bar on phones; hides while the booking form is on screen. */
export default function MobileBar({ lang }: { lang: Lang }) {
  const d = getDict(lang);
  const pathname = usePathname();
  const [off, setOff] = useState(false);

  useEffect(() => {
    const target = document.getElementById("visiter");
    if (!target) return setOff(false);
    const io = new IntersectionObserver((es) => es.forEach((en) => setOff(en.isIntersecting)), { threshold: 0 });
    io.observe(target);
    return () => io.disconnect();
  }, [pathname]);

  return (
    <div className={`mbar${off ? " off" : ""}`} aria-hidden={off || undefined}>
      <Link className="btn wide" href={href(lang, R.book)} tabIndex={off ? -1 : undefined}>
        {d.cta.bookFree}
      </Link>
    </div>
  );
}
