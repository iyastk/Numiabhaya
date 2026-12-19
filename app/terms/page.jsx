import React from 'react';
import { BRAND } from '@/lib/constants';

export const metadata = {
  title: 'Terms of Service',
  description: `Terms of Service, custom tailoring, and return terms for ${BRAND.name}.`,
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-alabaster py-12 md:py-16 px-4 md:px-8 pb-24">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-6 md:p-10 border border-plum/10 space-y-4">
        <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">
          {BRAND.name} &bull; Customer Care
        </p>
        <h1 className="font-editorial text-3xl md:text-5xl font-semibold text-plum">
          Terms of Service
        </h1>
        <ul className="space-y-2.5 text-sm text-obsidian/80 leading-relaxed">
          <li>&bull; Standard unworn abayas with tags intact are eligible for 7-day return or size exchange.</li>
          <li>&bull; Custom-tailored pieces (custom length, sleeve width, or bespoke colors) are crafted to order and eligible for alteration support rather than refund.</li>
          <li>&bull; Cash on Delivery (COD) is available across India; international orders dispatch prepaid via DHL Express.</li>
        </ul>
      </div>
    </div>
  );
}

