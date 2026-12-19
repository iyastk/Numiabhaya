import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Film, Ruler, Globe } from 'lucide-react';
import HeroSlider from '@/components/HeroSlider';
import WardrobeReels from '@/components/WardrobeReels';
import ProductCatalog from '@/components/ProductCatalog';
import ScratchCardWidget from '@/components/ScratchCardWidget';

export default function HomePage() {
  const pillars = [
    {
      href: '/collections',
      title: 'Signature Collections',
      desc: 'Imported Korean & Silk-Touch Nidha Abayas in sizes 52–60.',
      icon: Sparkles,
    },
    {
      href: '/wardrobe',
      title: 'From Her Wardrobe',
      desc: '9:16 vertical lookbook reels with instant size & bag checkout.',
      icon: Film,
    },
    {
      href: '/atelier',
      title: 'Bespoke Atelier & 3D',
      desc: 'Interactive 3D drape physics and custom tailoring from Chemmad.',
      icon: Ruler,
    },
    {
      href: '/about',
      title: 'Heritage & Shipping',
      desc: 'India COD & DHL Express worldwide shipping from Kerala.',
      icon: Globe,
    },
  ];

  return (
    <>
      <HeroSlider />

      {/* Multi-Page Editorial Directory Strip */}
      <section className="py-10 bg-white border-b border-plum/10">
        <div className="mx-auto max-w-7xl px-4 md:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map(({ href, title, desc, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group rounded-3xl border border-plum/10 bg-alabaster p-5 hover:border-gold hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div>
                <Icon className="h-5 w-5 text-gold mb-3" />
                <h2 className="font-editorial text-xl font-semibold text-plum group-hover:text-gold transition-colors">
                  {title}
                </h2>
                <p className="mt-1 text-xs text-obsidian/70 leading-relaxed">{desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-plum">
                Explore Page <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <WardrobeReels />
      <ProductCatalog />
      <ScratchCardWidget />
    </>
  );
}
