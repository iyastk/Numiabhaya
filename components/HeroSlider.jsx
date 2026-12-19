'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BRAND } from '@/lib/constants';

export default function HeroSlider() {
  const { heroSlides } = useStore();
  const [index, setIndex] = useState(0);
  const touchStartX = useRef(null);

  const slides = heroSlides.length ? heroSlides : [];
  const current = slides[index % slides.length] || slides[0];

  if (!current) return null;

  const next = () => setIndex((i) => (i + 1) % slides.length);
  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45) next();
    if (diff < -45) prev();
    touchStartX.current = null;
  };

  const resolvedCta =
    current.ctaLink === '#custom-atelier'
      ? '/atelier'
      : current.ctaLink === '#collections' || !current.ctaLink
      ? '/collections'
      : current.ctaLink;

  return (
    <section
      aria-label="Editorial Campaign Hero"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-[100svh] min-h-[600px] max-h-[920px] w-full overflow-hidden bg-plum-deep text-alabaster"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0.35, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.35 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src={current.image}
            alt={`${current.headline} — ${BRAND.name} ${current.subtitle}`}
            className="h-full w-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-plum-deep/35 to-obsidian/30" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pt-6 pb-24 md:px-10 md:py-14">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-obsidian/45 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            {current.badge || 'NOOMI ATELIER'}
          </span>
          <span className="hidden sm:inline-block text-xs tracking-[0.22em] uppercase text-alabaster/75">
            {BRAND.shortLocation} &bull; Worldwide
          </span>
        </div>

        <div className="max-w-3xl">
          <p className="text-xs md:text-sm uppercase tracking-[0.3em] text-gold mb-2">
            {BRAND.secondaryTagline}
          </p>
          <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl font-semibold leading-[0.95] tracking-tight text-alabaster drop-shadow-lg">
            {current.headline}
          </h1>
          <p className="mt-4 max-w-xl text-base md:text-lg text-alabaster/85 leading-relaxed">
            {current.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={resolvedCta}
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-gold px-7 py-3 text-sm font-semibold uppercase tracking-wider text-obsidian hover:bg-gold-light transition-colors"
            >
              <span>{current.ctaLabel || 'Explore Collection'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/wardrobe"
              className="inline-flex min-h-[48px] items-center rounded-full border border-alabaster/35 bg-white/10 px-6 py-3 text-sm font-medium text-alabaster backdrop-blur-md hover:bg-white/20 transition-colors"
            >
              Watch Wardrobe Reels
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-20 md:bottom-8 right-5 md:right-10 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous Hero Slide"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-alabaster/25 bg-obsidian/45 text-alabaster backdrop-blur-md hover:bg-plum transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-1.5 px-2">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === index ? 'w-7 bg-gold' : 'w-2 bg-alabaster/40'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={next}
          aria-label="Next Hero Slide"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-alabaster/25 bg-obsidian/45 text-alabaster backdrop-blur-md hover:bg-plum transition-colors"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
