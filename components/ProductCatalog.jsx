'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Sparkles, ArrowUpRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { CATEGORIES, formatPrice } from '@/lib/constants';

export default function ProductCatalog() {
  const {
    products,
    selectedCategory,
    setSelectedCategory,
    currency,
    addToCart,
  } = useStore();

  const filtered =
    selectedCategory === 'All'
      ? products
      : products.filter(
          (p) =>
            p.category === selectedCategory ||
            (p.tags && p.tags.includes(selectedCategory))
        );

  return (
    <section id="collections" className="py-12 md:py-16 bg-alabaster">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-ink">
              Curated Modesty
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-plum mt-1">
              Signature Abaya Collections
            </h2>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 text-xs sm:text-sm font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-plum text-gold shadow-sm'
                    : 'border border-plum/20 bg-white text-obsidian/80 hover:border-plum'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Aligned 4-Column 3:4 Portrait Grid — No Vertical Stagger */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 items-stretch">
          {filtered.map((product) => {
            const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
            const primaryImg = product.images?.[0];

            return (
              <article
                key={product.id}
                className="group flex flex-col h-full rounded-3xl bg-white border border-plum/10 overflow-hidden shadow-sm hover:shadow-xl transition-all"
              >
                <Link
                  href={`/products/${product.slug}`}
                  className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFEBE5]"
                >
                  <img
                    src={primaryImg?.url}
                    decoding="async"
                    alt={primaryImg?.alt || product.name}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {off > 0 && (
                    <span className="absolute top-3 left-3 rounded-full bg-plum px-2.5 py-1 text-[11px] font-bold text-gold tabular-nums">
                      {off}% OFF
                    </span>
                  )}
                  {product.customizable && (
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-plum">
                      <Sparkles className="h-3 w-3 text-gold" />
                      Custom Fit
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-3 md:p-5">
                  <p className="line-clamp-1 text-[10px] md:text-[11px] uppercase tracking-wider text-gold-ink font-semibold">
                    {product.fabric}
                  </p>
                  <Link href={`/products/${product.slug}`}>
                    <h3 className="font-editorial text-lg md:text-xl font-semibold text-plum mt-1 group-hover:underline decoration-gold underline-offset-4">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="mt-1 hidden text-xs text-obsidian/65 sm:line-clamp-2">
                    {product.shortDescription}
                  </p>

                  <div className="mt-auto pt-3 md:pt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                      <span className="text-base md:text-lg font-bold text-plum">
                        {formatPrice(product.price, currency)}
                      </span>
                      <span className="text-xs line-through text-obsidian/50">
                        {formatPrice(product.mrp, currency)}
                      </span>
                    </div>

                    <div className="flex w-full items-center gap-1.5 sm:w-auto">
                      <button
                        type="button"
                        onClick={() => addToCart(product, '56', 1, '')}
                        aria-label={`Quick add ${product.name} to Shopping Bag`}
                        className="flex h-11 flex-1 sm:w-11 sm:flex-none items-center justify-center gap-2 rounded-full bg-plum text-xs font-semibold text-alabaster hover:bg-plum-deep active:scale-95 transition"
                      >
                        <ShoppingBag className="h-4 w-4 text-gold" />
                        <span className="sm:hidden">Add</span>
                      </button>
                      <Link
                        href={`/products/${product.slug}`}
                        aria-label={`View ${product.name} details`}
                        className="hidden sm:flex h-11 w-11 items-center justify-center rounded-full border border-plum/20 text-plum hover:bg-plum/5"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-3xl border border-plum/10 bg-white p-10 text-center">
            <p className="font-editorial text-2xl text-plum">Nothing in this edit yet</p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-4 min-h-[44px] rounded-full bg-plum px-6 text-sm font-semibold text-gold"
            >
              View all abayas
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
