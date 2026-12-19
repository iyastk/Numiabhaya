'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

const TILES = [
  {
    title: 'New Arrivals',
    category: 'New Arrivals',
    image: '/images/abaya-plum-studio.jpg',
    subtitle: '2026 Eid & Seasonal Edit',
  },
  {
    title: 'Imported Nidha',
    category: 'Imported Nidha',
    image: '/images/abaya-obsidian.jpg',
    subtitle: 'Breathable Korean Drape',
  },
  {
    title: 'Embroidered Bisht',
    category: 'Embroidered',
    image: '/images/abaya-alabaster.jpg',
    subtitle: 'Hand-Beaded Gold Zari',
  },
  {
    title: 'Custom Orders',
    category: 'Custom Orders',
    image: '/images/abaya-espresso-studio.jpg',
    subtitle: 'Tailored to Sizes 52–60',
  },
];

export default function CategoryTiles() {
  const { setSelectedCategory } = useStore();

  return (
    <section aria-label="Shop by Category" className="py-10 bg-white border-b border-plum/10">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {TILES.map((tile) => (
            <Link
              key={tile.title}
              href="/collections"
              onClick={() => setSelectedCategory(tile.category)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[#EFEBE5] border border-plum/10 shadow-sm hover:shadow-md transition-all"
            >
              <img
                src={tile.image}
                alt={tile.title}
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-plum/90 via-plum/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-alabaster">
                <p className="text-[10px] uppercase tracking-widest text-gold font-semibold">
                  {tile.subtitle}
                </p>
                <div className="flex items-center justify-between mt-0.5">
                  <h2 className="font-editorial text-xl font-semibold">{tile.title}</h2>
                  <ArrowRight className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

