"use client";

import { useState } from "react";
import { imageSrcSet, imageUrl } from "@/lib/images";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const gallery = Array.from(new Set((images.length > 0 ? images : ["/images/brochure/p9-4.png"]).map(image => imageUrl(image))));
  const [index, setIndex] = useState(0);
  const current = gallery[Math.min(index, gallery.length - 1)];

  function step(direction: number) {
    setIndex((value) => (value + direction + gallery.length) % gallery.length);
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl bg-bone-deep">
        <div className="aspect-square w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={current}
            src={imageUrl(current, 1400)}
            srcSet={imageSrcSet(current)}
            sizes="(max-width: 1024px) 92vw, 46vw"
            alt={`${name} — view ${index + 1}`}
            className="product-gallery-image h-full w-full animate-fade"
          />
        </div>
        <div className="absolute top-4 left-4 rounded-full bg-bone/90 px-3 py-1.5 font-mono text-[9px] tracking-[0.16em] text-ink uppercase backdrop-blur">
          Fig. 0{index + 1} / 0{gallery.length}
        </div>
        {gallery.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-bone/85 text-ink backdrop-blur transition hover:bg-bone"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-bone/85 text-ink backdrop-blur transition hover:bg-bone"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        ) : null}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        {gallery.map((image, thumbIndex) => (
          <button
            key={`${image}-${thumbIndex}`}
            type="button"
            onClick={() => setIndex(thumbIndex)}
            aria-label={`View image ${thumbIndex + 1} of ${name}`}
            aria-pressed={thumbIndex === index}
            className={`relative overflow-hidden rounded-md border transition ${
              thumbIndex === index ? "border-ink" : "border-transparent hover:border-line"
            }`}
          >
            <div className="aspect-[4/3] bg-bone-deep">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl(image, 400)}
                alt=""
                aria-hidden
                loading="lazy"
                className="h-full w-full object-contain p-3"
              />
            </div>
          </button>
        ))}
      </div>
      <p className="mt-3 font-mono text-[9px] tracking-[0.14em] text-ink-soft/70 uppercase">
        Illustrative catalogue imagery · confirm model and configuration with our team
      </p>
    </div>
  );
}
