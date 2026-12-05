"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type HeroSlide = {
  img: { src: string; w: number; h: number; alt: string; pos?: string };
  tone: "" | "b" | "k";
  when: string;
  title: string;
  text: string;
  cta: { href: string; label: string };
  more?: { href: string; label: string };
  mosaic: string;
};

type Labels = { label: string; carousel: string; slide: string; of: string; prev: string; next: string };

export default function HeroCarousel({ slides, t }: { slides: HeroSlide[]; t: Labels }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const n = slides.length;

  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: (((i % n) + n) % n) * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setCur(Math.round(el.scrollLeft / el.clientWidth)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="hero" aria-roledescription={t.carousel} aria-label={t.label}>
      <div
        className="slides"
        ref={ref}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            go(cur + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
      >
        {slides.map((s, i) => {
          const H = i === 0 ? "h1" : "h2";
          return (
            <article key={i} className="slide" role="group" aria-roledescription={t.slide} aria-label={`${i + 1} ${t.of} ${n}`}>
              <figure className="ph">
                <Image
                  src={s.img.src}
                  alt={s.img.alt}
                  fill
                  sizes="(max-width: 760px) 100vw, 64vw"
                  priority={i === 0}
                  style={{ objectPosition: s.img.pos }}
                />
              </figure>
              <div className={`cap has-mz${s.tone ? ` ${s.tone}` : ""}`}>
                <div className="mz mz-cap" aria-hidden="true" dangerouslySetInnerHTML={{ __html: s.mosaic }} />
                <p className="when">{s.when}</p>
                <H>{s.title}</H>
                <p>{s.text}</p>
                <div className="row">
                  <Link className="btn y" href={s.cta.href}>
                    {s.cta.label}
                  </Link>
                  {s.more && (
                    <Link className="more" href={s.more.href}>
                      {s.more.label}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {n > 1 && (
        <div className="ctl">
          <button type="button" aria-label={t.prev} onClick={() => go(cur - 1)}>
            ←
          </button>
          <span aria-live="polite">
            {cur + 1} / {n}
          </span>
          <button type="button" aria-label={t.next} onClick={() => go(cur + 1)}>
            →
          </button>
        </div>
      )}
    </section>
  );
}
