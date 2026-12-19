import React from 'react';
import WardrobeReels from '@/components/WardrobeReels';
import JsonLd from '@/components/JsonLd';
import { BRAND } from '@/lib/constants';
import { buildBreadcrumbSchema } from '@/lib/schema';

export const metadata = {
  title: 'From Her Wardrobe — Shoppable 9:16 Reels & Lookbook',
  description:
    'Watch Noomi Abayas Imported Nidha silhouettes in motion. Tap any 9:16 vertical lookbook reel to select your size and shop instantly.',
  alternates: { canonical: '/wardrobe' },
};

export default function WardrobePage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'From Her Wardrobe', path: '/wardrobe' },
  ]);

  return (
    <div className="min-h-screen bg-alabaster pb-24 md:pb-12">
      <JsonLd data={breadcrumb} />
      <section className="bg-plum-deep text-alabaster py-12 md:py-16 px-4 md:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
            {BRAND.instagram} &bull; Shoppable Motion
          </p>
          <h1 className="font-editorial text-4xl md:text-6xl font-semibold mt-2">
            From Her Wardrobe
          </h1>
          <p className="mt-3 max-w-2xl text-sm md:text-base text-alabaster/80">
            See how our Korean &amp; Dubai Nidha drapes in real movement. Tap any lookbook card
            for instant size selection and 1-tap bag checkout.
          </p>
        </div>
      </section>
      <WardrobeReels />
    </div>
  );
}

