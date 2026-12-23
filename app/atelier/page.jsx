import React from 'react';
import { Ruler, MessageCircle } from 'lucide-react';
import FabricExplorer from '@/components/FabricExplorer';
import JsonLd from '@/components/JsonLd';
import { BRAND, ABAYA_SIZES, buildWhatsAppUrl } from '@/lib/constants';
import { buildBreadcrumbSchema } from '@/lib/schema';

export const metadata = {
  title: 'Chemmad Bespoke Atelier & Custom Sizing Guide',
  description:
    'Explore Noomi Abayas Imported Nidha fabrics, view our height-to-abaya-length chart (52–60), and request custom tailoring from Chemmad, Malappuram.',
  alternates: { canonical: '/atelier' },
};

export default function AtelierPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Bespoke Atelier', path: '/atelier' },
  ]);

  return (
    <div className="min-h-screen bg-alabaster pb-24 md:pb-12">
      <JsonLd data={breadcrumb} />

      <section className="bg-plum text-alabaster py-12 md:py-16 px-4 md:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
            {BRAND.name} &bull; {BRAND.shortLocation}
          </p>
          <h1 className="font-editorial text-4xl md:text-6xl font-semibold mt-2">
            Chemmad Bespoke Atelier
          </h1>
          <p className="mt-3 max-w-2xl text-sm md:text-base text-alabaster/80 leading-relaxed">
            Weightless Imported Nidha tailored to your exact height, sleeve cut, and preference in
            our Malappuram workshop.
          </p>
        </div>
      </section>

      <FabricExplorer />

      <section className="py-12 md:py-16 px-4 md:px-8 mx-auto max-w-5xl space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.28em] text-gold-ink font-semibold">
            Precision Fit &bull; Sizes 52–60
          </p>
          <h2 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-2">
            Custom Sizing &amp; Height Guide
          </h2>
          <p className="mt-3 text-sm md:text-base text-obsidian/75">
            Every Noomi Abaya can be customised as per your preference — length, sleeve cut,
            nursing-friendly concealed zips, and matching Sheila borders.
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-plum/15 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-plum text-gold">
              <tr>
                <th className="px-3 md:px-5 py-3.5">Abaya Size</th>
                <th className="px-3 md:px-5 py-3.5">Recommended Height (ft)</th>
                <th className="px-3 md:px-5 py-3.5">Recommended Height (cm)</th>
                <th className="px-3 md:px-5 py-3.5">Garment Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-plum/10">
              {ABAYA_SIZES.map((row) => (
                <tr key={row.size} className="hover:bg-alabaster/60">
                  <td className="px-3 md:px-5 py-3.5 font-bold text-plum">Size {row.size}</td>
                  <td className="px-3 md:px-5 py-3.5">{row.heightFt}</td>
                  <td className="px-3 md:px-5 py-3.5">{row.heightCm}</td>
                  <td className="px-3 md:px-5 py-3.5 font-medium">{row.lengthIn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div id="custom" className="scroll-mt-24 rounded-3xl bg-plum p-6 md:p-10 text-alabaster flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-gold font-semibold">
              <Ruler className="h-4 w-4" />
              Chemmad Custom Tailoring Desk
            </span>
            <h2 className="font-editorial text-2xl md:text-3xl font-semibold">
              Need a Custom Length or Color?
            </h2>
            <p className="text-sm text-alabaster/80">
              Message our master tailors in Chemmad, Malappuram directly on WhatsApp with your
              measurements.
            </p>
          </div>
          <a
            href={buildWhatsAppUrl(
              'Assalamu Alaikum Noomi Abayas! I would like to request custom sizing / customisation.'
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-obsidian hover:bg-gold-light"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Atelier ({BRAND.phones[0]})
          </a>
        </div>
      </section>
    </div>
  );
}

