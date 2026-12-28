"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export interface Promo { image: string; alt: string }

/** Carrusel de promociones con scroll nativo: se arrastra con el dedo y funciona sin JavaScript. */
export function PromoCarousel({ slides }: { slides: Promo[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go((index + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [index, paused, slides.length]);

  return (
    <section
      className="ir-promos" aria-roledescription="carrusel" aria-label="Promociones"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
    >
      <div
        ref={track} className="ir-promos-track" tabIndex={0} role="group" aria-label="Diapositivas"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
      >
        {slides.map((s, i) => (
          <Image
            key={s.image} src={s.image} alt={s.alt} width={1170} height={282}
            sizes="(max-width:1200px) 100vw, 1170px"
            {...(i === 0 ? { preload: true, fetchPriority: "high" as const } : {})}
          />
        ))}
      </div>
      <div className="ir-promos-dots">
        {slides.map((s, i) => (
          <button key={s.image} type="button" aria-label={`Promoción ${i + 1} de ${slides.length}`} aria-current={i === index || undefined} onClick={() => go(i)} />
        ))}
      </div>
    </section>
  );
}
