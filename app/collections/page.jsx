import React from 'react';
import ProductCatalog from '@/components/ProductCatalog';
import JsonLd from '@/components/JsonLd';
import { BRAND } from '@/lib/constants';
import { buildBreadcrumbSchema } from '@/lib/schema';

export const metadata = {
  title: 'Collections — Luxury Imported Nidha Abayas',
  description:
    'Browse Noomi Abayas collections: New Arrivals, Bestsellers, Imported Nidha, Embroidered Bisht, and Custom Orders. Sizes 52–60 with worldwide shipping.',
  alternates: { canonical: '/collections' },
};

export default function CollectionsPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Collections', path: '/collections' },
  ]);

  return (
    <div className="min-h-screen bg-alabaster pb-24 md:pb-12">
      <JsonLd data={breadcrumb} />
      <section className="bg-plum text-alabaster py-12 md:py-16 px-4 md:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
            {BRAND.name} &bull; {BRAND.shortLocation}
          </p>
          <h1 className="font-editorial text-4xl md:text-6xl font-semibold mt-2">
            Abaya Collections
          </h1>
          <p className="mt-3 max-w-2xl text-sm md:text-base text-alabaster/80">
            Crafted from Premium Imported Nidha Fabric — soft, lightweight, breathable, and
            customisable in sizes 52 to 60.
          </p>
        </div>
      </section>
      <ProductCatalog />
    </div>
  );
}

