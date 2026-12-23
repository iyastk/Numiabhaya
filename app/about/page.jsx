import React from 'react';
import { MapPin, Phone, Globe, ShieldCheck, Sparkles, Instagram } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import { BRAND } from '@/lib/constants';
import { buildBreadcrumbSchema } from '@/lib/schema';

export const metadata = {
  title: 'About Noomi Abayas — Chemmad, Kerala & Worldwide Shipping',
  description:
    'Learn about Noomi Abayas in Chemmad, Malappuram, Kerala. Premium Imported Nidha fabric, custom sizing, India COD, and worldwide express shipping.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'About & Shipping', path: '/about' },
  ]);

  return (
    <div className="min-h-screen bg-alabaster pb-24 md:pb-16">
      <JsonLd data={breadcrumb} />

      <section className="bg-plum text-alabaster py-14 md:py-20 px-4 md:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
            {BRAND.secondaryTagline}
          </p>
          <h1 className="font-editorial text-4xl md:text-6xl font-semibold mt-2">
            Crafted in Chemmad. Worn Worldwide.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-alabaster/85 leading-relaxed">
            Born in Chemmad, Malappuram, Kerala, <strong>{BRAND.name}</strong> crafts timeless
            modest silhouettes from Premium Imported Nidha Fabric — soft, lightweight, breathable,
            and effortless across every season.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 md:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white p-6 border border-plum/10 space-y-3">
          <Sparkles className="h-6 w-6 text-gold" />
          <h2 className="font-editorial text-2xl font-semibold text-plum">
            Why Imported Nidha?
          </h2>
          <ul className="space-y-2 text-sm text-obsidian/80">
            {BRAND.coreAttributes.map((attr) => (
              <li key={attr}>&bull; {attr}</li>
            ))}
          </ul>
        </div>

        <div id="returns" className="scroll-mt-24 rounded-3xl bg-white p-6 border border-plum/10 space-y-3">
          <Globe className="h-6 w-6 text-gold" />
          <h2 className="font-editorial text-2xl font-semibold text-plum">
            India &amp; Worldwide Shipping
          </h2>
          <ul className="space-y-2 text-sm text-obsidian/80">
            <li>&bull; <strong>Kerala &amp; South India:</strong> 2–4 business days (COD &amp; Online).</li>
            <li>&bull; <strong>Rest of India:</strong> 4–6 business days via tracked courier.</li>
            <li>&bull; <strong>GCC &amp; Worldwide:</strong> 5–8 business days via DHL Express to UAE, KSA, Qatar, UK, USA &amp; Singapore.</li>
            <li>&bull; <strong>Returns:</strong> 7-day return/exchange on unworn standard pieces.</li>
          </ul>
        </div>

        <div className="md:col-span-2 rounded-3xl bg-plum-deep text-alabaster p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 text-sm">
            <p className="text-xs uppercase tracking-widest text-gold font-semibold">
              Boutique &amp; Direct Support
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gold" />
              {BRAND.location}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gold" />
              {BRAND.phones.join(' | ')}
            </p>
            <p className="flex items-center gap-2">
              <Instagram className="h-4 w-4 text-gold" />
              {BRAND.instagram}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gold">
            <ShieldCheck className="h-5 w-5" />
            <span>100% Authentic Imported Korean &amp; Dubai Nidha</span>
          </div>
        </div>
      </section>
    </div>
  );
}

