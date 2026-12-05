"use client";

import Image from "next/image";
import { useRef } from "react";

type Photo = { src: string; w: number; h: number; alt: string; title: string; text: string };

/** Section heading with arrow buttons, and the horizontally scrolling photo strip. */
export default function PhotoRail({
  photos,
  label,
  prev,
  next,
  heading,
}: {
  photos: Photo[];
  label: string;
  prev: string;
  next: string;
  heading: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const step = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <>
      <div className="sh">
        {heading}
        <div className="rb">
          <button type="button" aria-label={prev} onClick={() => step(-1)}>
            ←
          </button>
          <button type="button" aria-label={next} onClick={() => step(1)}>
            →
          </button>
        </div>
      </div>
      <div
        className="rail"
        ref={ref}
        tabIndex={0}
        aria-label={label}
        role="region"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            step(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {photos.map((p) => (
          <figure className="w" key={p.src}>
            <div className="ph">
              <Image src={p.src} alt={p.alt} fill sizes="290px" />
            </div>
            <figcaption>
              <b>{p.title}</b>
              <span>{p.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
