'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Play, X, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice, ABAYA_SIZES } from '@/lib/constants';
import useOverlay from './useOverlay';

function ReelMedia({ reel, className = '' }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || reel.mediaType !== 'video') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.play().catch(() => {});
          } else {
            el.pause();
          }
        });
      },
      { threshold: 0.55 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reel.mediaType]);

  if (reel.mediaType === 'video') {
    return (
      <video
        ref={videoRef}
        src={reel.mediaUrl}
        poster={reel.posterUrl}
        muted
        loop
        playsInline
        preload="metadata"
        className={className}
      />
    );
  }

  return (
    <img
      src={reel.mediaUrl}
      alt={reel.title}
      className={className}
      loading="lazy"
    />
  );
}

export default function WardrobeReels() {
  const { reels, products, currency, activeReel, setActiveReel, addToCart } = useStore();
  const [reelSize, setReelSize] = useState('56');
  const viewerRef = useOverlay(Boolean(activeReel), () => setActiveReel(null));

  const visibleReels = reels.filter((r) => !r.archived);
  const getProduct = (id) => products.find((p) => p.id === id) || products[0];

  return (
    <section id="wardrobe" className="py-12 md:py-20 bg-alabaster">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-ink">
              Shoppable Lookbook
            </p>
            <h2 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-1">
              From Her Wardrobe
            </h2>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-obsidian/65">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            Tap any 9:16 look to shop instantly
          </span>
        </div>

        <div className="-mx-4 flex scroll-px-4 gap-3 md:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 pb-4 md:mx-0 md:scroll-px-0 md:px-0">
          {visibleReels.map((reel) => {
            const prod = getProduct(reel.productId);
            if (!prod) return null;
            const off = Math.round(((prod.mrp - prod.price) / prod.mrp) * 100);

            return (
              <div
                key={reel.id}
                onClick={() => setActiveReel(reel)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' && e.key !== ' ') return;
                  e.preventDefault();
                  setActiveReel(reel);
                }}
                aria-label={`Watch ${reel.title} and shop ${prod.name}`}
                className="relative snap-start shrink-0 w-[72vw] sm:w-[270px] aspect-[9/16] rounded-3xl overflow-hidden bg-plum-deep shadow-lg cursor-pointer group border border-plum/10"
              >
                <ReelMedia
                  reel={reel}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/20" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="rounded-full bg-obsidian/55 px-3 py-1 text-[11px] font-medium text-alabaster backdrop-blur-md">
                    {reel.mediaType === 'video' ? 'Reel' : 'Lookbook'}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-alabaster backdrop-blur-md">
                    <Play className="h-4 w-4 fill-current" />
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-white/95 backdrop-blur-md p-2.5 shadow-xl flex items-center gap-2.5">
                  <img
                    src={prod.images?.[0]?.url}
                    alt={prod.images?.[0]?.alt || prod.name}
                    className="h-12 w-10 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-obsidian">
                      {prod.name}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-plum">
                        {formatPrice(prod.price, currency)}
                      </span>
                      <span className="text-[11px] line-through text-obsidian/45">
                        {formatPrice(prod.mrp, currency)}
                      </span>
                      {off > 0 && (
                        <span className="rounded-full bg-plum/10 px-1.5 py-0.5 text-[10px] font-bold text-plum">
                          {off}% OFF
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {activeReel && (
        <div className="anim-fade fixed inset-0 z-50 flex items-center justify-center bg-obsidian/90 backdrop-blur-md p-0 sm:p-6">
          <div
            ref={viewerRef}
            role="dialog"
            aria-modal="true"
            aria-label={activeReel.title}
            tabIndex={-1}
            className="relative h-full w-full sm:h-[88vh] sm:max-w-[420px] sm:rounded-3xl overflow-hidden bg-plum-deep shadow-2xl">
            <ReelMedia reel={activeReel} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/40" />

            <button
              type="button"
              onClick={() => setActiveReel(null)}
              aria-label="Close Reel Viewer"
              className="absolute top-4 right-4 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-obsidian/60 text-alabaster backdrop-blur-md"
            >
              <X className="h-5 w-5" />
            </button>

            {(() => {
              const prod = getProduct(activeReel.productId);
              if (!prod) return null;
              return (
                <div className="absolute bottom-0 inset-x-0 z-20 p-4 md:p-5 pb-safe text-alabaster">
                  <p className="text-xs uppercase tracking-widest text-gold font-semibold">
                    {activeReel.title}
                  </p>
                  <p className="text-sm text-alabaster/85 mt-1 mb-4">{activeReel.caption}</p>

                  <div className="rounded-2xl bg-alabaster text-obsidian p-4 shadow-2xl">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-editorial text-lg font-semibold text-plum">
                          {prod.name}
                        </p>
                        <p className="text-xs text-obsidian/65">{prod.fabric}</p>
                      </div>
                      <span className="text-base font-bold text-plum">
                        {formatPrice(prod.price, currency)}
                      </span>
                    </div>

                    <div className="mt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-obsidian/60 mb-1.5">
                        Quick Size Selection
                      </p>
                      <div className="flex gap-2">
                        {ABAYA_SIZES.map((s) => (
                          <button
                            key={s.size}
                            type="button"
                            onClick={() => setReelSize(s.size)}
                            aria-label={`Select Size ${s.size}`}
                            className={`h-12 flex-1 rounded-xl text-sm font-semibold transition-colors ${
                              reelSize === s.size
                                ? 'bg-plum text-gold'
                                : 'border border-plum/20 bg-white text-obsidian'
                            }`}
                          >
                            {s.size}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addToCart(prod, reelSize, 1, '');
                        setActiveReel(null);
                      }}
                      aria-label="Add to Shopping Bag"
                      className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-plum text-sm font-semibold text-alabaster hover:bg-plum-deep"
                    >
                      <ShoppingBag className="h-4 w-4 text-gold" />
                      Add Size {reelSize} to Bag
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
}

