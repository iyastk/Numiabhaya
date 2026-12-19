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
    <section id="collections" className="py-12 md:py-20 bg-alabaster">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
              Curated Modesty
            </p>
            <h2 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-1">
              Signature Abaya Collections
            </h2>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[48px] shrink-0 rounded-full px-5 text-sm font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-plum text-gold shadow-md'
                    : 'border border-plum/20 bg-white text-obsidian/80 hover:border-plum'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-7">
          {filtered.map((product, idx) => {
            const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
            const primaryImg = product.images?.[0];

            return (
              <article
                key={product.id}
                className={`group flex flex-col rounded-3xl bg-white border border-plum/10 overflow-hidden shadow-sm hover:shadow-xl transition-all ${
                  idx % 2 === 1 ? 'md:translate-y-4' : ''
                }`}
              >
                <Link
                  href={`/products/${product.slug}`}
                  className="relative aspect-[3/4] w-full overflow-hidden bg-alabaster"
                >
                  <img
                    src={primaryImg?.url}
                    alt={primaryImg?.alt || product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {off > 0 && (
                    <span className="absolute top-3 left-3 rounded-full bg-plum px-2.5 py-1 text-[11px] font-bold text-gold">
                      {off}% OFF
                    </span>
                  )}
                  {product.customizable && (
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-plum">
                      <Sparkles className="h-3 w-3 text-gold" />
                      Custom Fit
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-3.5 md:p-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-gold font-semibold">
                      {product.fabric}
                    </p>
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="font-editorial text-lg md:text-xl font-semibold text-plum mt-1 group-hover:underline decoration-gold underline-offset-4">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="mt-1 text-xs text-obsidian/65 line-clamp-2">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-plum/10 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-base md:text-lg font-bold text-plum">
                        {formatPrice(product.price, currency)}
                      </span>
                      <span className="ml-1.5 text-xs line-through text-obsidian/40">
                        {formatPrice(product.mrp, currency)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => addToCart(product, '56', 1, '')}
                        aria-label={`Quick add ${product.name} to Shopping Bag`}
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-plum text-alabaster hover:bg-plum-deep transition-colors"
                      >
                        <ShoppingBag className="h-4 w-4 text-gold" />
                      </button>
                      <Link
                        href={`/products/${product.slug}`}
                        aria-label={`View ${product.name} details`}
                        className="hidden sm:flex h-12 w-12 items-center justify-center rounded-full border border-plum/20 text-plum hover:bg-plum/5"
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
      </div>
    </section>
  );
}

