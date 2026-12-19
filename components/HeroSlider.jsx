'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BRAND } from '@/lib/constants';

export default function HeroSlider() {
  const { heroSlides } = useStore();
  const [index, setIndex] = useState(0);

  const slides = heroSlides.length ? heroSlides : [];
  const current = slides[index % slides.length] || slides[0];
  if (!current) return null;

  const covers = [
    { src: '/images/reel-plum.jpg', label: 'Al-Qamar Plum Nidha' },
    { src: '/images/reel-obsidian.jpg', label: 'Layla Obsidian Kaftan' },
    { src: '/images/reel-alabaster.jpg', label: 'Zayna Champagne Bisht' },
  ];

  const next = () => setIndex((i) => (i + 1) % slides.length);
  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);

  const resolvedCta =
    current.ctaLink === '#custom-atelier'
      ? '/atelier'
      : current.ctaLink === '#collections' || !current.ctaLink
      ? '/collections'
      : current.ctaLink;

  return (
    <section
      aria-label="Editorial Campaign Hero"
      className="relative w-full bg-plum text-alabaster overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-6 md:py-10 min-h-[560px] lg:h-[min(82vh,680px)] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left Editorial Copy & Above-the-Fold CTAs */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-4 z-10">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            <Sparkles className="h-3.5 w-3.5" />
            {current.badge || 'NEW ARRIVALS 2026'}
          </span>

          <p className="text-xs uppercase tracking-[0.28em] text-gold/90">
            {BRAND.secondaryTagline}
          </p>

          <h1 className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] font-semibold leading-[0.95] tracking-tight text-alabaster">
            {current.headline}
          </h1>

          <p className="text-sm md:text-base text-alabaster/80 leading-relaxed max-w-md">
            {current.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={resolvedCta}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold uppercase tracking-wider text-plum hover:bg-gold-light transition-colors"
            >
              <span>{current.ctaLabel || 'Explore Collection'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/wardrobe"
              className="inline-flex min-h-[48px] items-center rounded-full border border-alabaster/30 bg-white/5 px-5 py-3 text-sm font-medium text-alabaster hover:bg-white/15 transition-colors"
            >
              Watch Reels
            </Link>
          </div>

          {/* Inline Pagination Controls — always visible above the fold */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous Hero Slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-alabaster/25 text-alabaster hover:border-gold hover:text-gold transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === index % slides.length ? 'w-7 bg-gold' : 'w-2 bg-alabaster/35'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="Next Hero Slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-alabaster/25 text-alabaster hover:border-gold hover:text-gold transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right 9:16 3-Up Magazine-Cover Carousel */}
        <div className="lg:col-span-7 grid grid-cols-3 gap-3 md:gap-4 items-center">
          {covers.map((cov, idx) => {
            const isFeatured = idx === index % covers.length;
            return (
              <Link
                key={cov.src}
                href="/collections"
                className={`group relative aspect-[9/16] max-h-[460px] w-full overflow-hidden rounded-2xl md:rounded-3xl border transition-all duration-300 ${
                  isFeatured
                    ? 'border-gold shadow-2xl scale-[1.02]'
                    : 'border-white/15 opacity-85 hover:opacity-100'
                }`}
              >
                <img
                  src={cov.src}
                  alt={`${cov.label} — ${BRAND.name}`}
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-plum-deep/85 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 right-3 text-[11px] font-medium tracking-wider uppercase text-gold truncate">
                  {cov.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
