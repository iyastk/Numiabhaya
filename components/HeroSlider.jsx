'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BRAND } from '@/lib/constants';

const CTA_ROUTES = { '#custom-atelier': '/atelier', '#collections': '/collections' };

export default function HeroSlider() {
  const { heroSlides: slides } = useStore();
  const [index, setIndex] = useState(0);
  const dragX = useRef(null);

  if (!slides.length) return null;
  const active = index % slides.length;
  const current = slides[active];
  const go = (step) => setIndex((active + step + slides.length) % slides.length);
  const href = CTA_ROUTES[current.ctaLink] || current.ctaLink || '/collections';
  const arrow =
    'flex h-11 w-11 items-center justify-center rounded-full border border-alabaster/25 text-alabaster hover:border-gold hover:text-gold transition-colors';

  return (
    <section aria-label="Editorial Campaign Hero" className="relative w-full bg-plum text-alabaster overflow-hidden">
      <div className="mx-auto max-w-7xl md:px-8 md:py-10 grid grid-cols-1 lg:grid-cols-12 lg:gap-10 items-center">
        {/* Slide photography: first on mobile, right column on desktop */}
        <div
          className="relative h-[46dvh] min-h-[300px] max-h-[520px] md:rounded-3xl overflow-hidden lg:order-2 lg:col-span-7 lg:h-[min(72vh,620px)] lg:max-h-none touch-pan-y"
          onPointerDown={(e) => (dragX.current = e.clientX)}
          onPointerUp={(e) => {
            const diff = e.clientX - (dragX.current ?? e.clientX);
            if (Math.abs(diff) > 45) go(diff < 0 ? 1 : -1);
            dragX.current = null;
          }}
        >
          {slides.map((slide, i) => (
            <img
              key={slide.id}
              src={slide.image}
              alt={i === active ? `${slide.headline} — ${BRAND.name}` : ''}
              aria-hidden={i !== active}
              draggable={false}
              fetchPriority={i === 0 ? 'high' : 'low'}
              loading={i === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 h-full w-full object-cover object-[60%_20%] transition-opacity duration-700 ${
                i === active ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-plum to-transparent md:hidden" />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-center gap-4 px-4 pb-7 pt-3 md:px-0 md:pb-0 md:pt-6 lg:order-1">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            <Sparkles className="h-3.5 w-3.5" />
            {current.badge || 'NEW ARRIVALS 2026'}
          </span>

          <p className="hidden md:block text-xs uppercase tracking-[0.28em] text-gold/90">{BRAND.secondaryTagline}</p>

          <div aria-live="polite" className="space-y-3 md:min-h-[13rem]">
            <h1 className="font-editorial text-[clamp(2.5rem,5.4vw,4.75rem)] font-semibold leading-[0.95] tracking-tight">
              {current.headline}
            </h1>
            <p className="text-sm md:text-base text-alabaster/80 leading-relaxed max-w-md">{current.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={href}
              className="inline-flex min-h-[48px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold uppercase tracking-wider text-plum hover:bg-gold-light active:scale-[0.98] transition"
            >
              <span>{current.ctaLabel || 'Explore Collection'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dressroom"
              className="inline-flex min-h-[48px] items-center rounded-full border border-alabaster/30 bg-white/5 px-5 py-3 text-sm font-medium hover:bg-white/15 transition-colors"
            >
              Try in 3D
            </Link>
          </div>

          <div className="flex items-center justify-start gap-3">
            <button type="button" onClick={() => go(-1)} aria-label="Previous Hero Slide" className={arrow}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === active}
                  className="flex h-8 min-w-6 items-center justify-center px-1"
                >
                  <span className={`block h-2 rounded-full transition-all ${i === active ? 'w-7 bg-gold' : 'w-2 bg-alabaster/35'}`} />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(1)} aria-label="Next Hero Slide" className={arrow}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
