import React from 'react';
import Link from 'next/link';
import { Star, MapPin, ArrowRight } from 'lucide-react';
import { BRAND } from '@/lib/constants';

const REVIEWS = [
  {
    name: 'Fathima N.',
    city: 'Malappuram, Kerala',
    rating: 5,
    quote:
      'The Imported Korean Nidha feels weightless even in afternoon heat. My custom 55" Al-Qamar arrived in 3 days with flawless bell sleeves.',
  },
  {
    name: 'Aisha Al-Mansoor',
    city: 'Dubai, UAE',
    rating: 5,
    quote:
      'Ordered the Zayna Champagne Bisht for Eid. The pearl dabka border looks truly couture and DHL Express delivered right to Jumeirah.',
  },
  {
    name: 'Mariyam S.',
    city: 'Bengaluru, India',
    rating: 5,
    quote:
      'Layla Obsidian Kaftan is my daily go-to. Completely opaque, zero static cling, and the concealed front zip is so thoughtful.',
  },
];

export default function ReviewsSection() {
  return (
    <section className="py-12 md:py-16 bg-alabaster">
      <div className="mx-auto max-w-7xl px-4 md:px-8 space-y-10">
        {/* Atelier Story Banner */}
        <div className="rounded-3xl bg-plum text-alabaster p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.26em] text-gold font-semibold">
              <MapPin className="h-3.5 w-3.5" />
              {BRAND.location}
            </span>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold">
              Tailored with Grace in Chemmad. Shipped Across the Globe.
            </h2>
            <p className="text-sm text-alabaster/80 max-w-2xl leading-relaxed">
              Every Noomi Abaya is cut and hand-finished by our master tailors in Malappuram using
              breathable Imported Nidha — customised to your exact height and sleeve preference.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              href="/atelier"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gold px-6 text-xs font-semibold uppercase tracking-wider text-plum hover:bg-gold-light"
            >
              Visit Bespoke Atelier <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Verified Reviews */}
        <div>
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-ink">
              4.9 / 5 Verified Client Rating
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-plum mt-1">
              Loved by Women Worldwide
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {REVIEWS.map((rev) => (
              <div
                key={rev.name}
                className="rounded-3xl bg-white p-6 border border-plum/10 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-gold mb-3" aria-label="5 out of 5 stars">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-obsidian/80 leading-relaxed">&ldquo;{rev.quote}&rdquo;</p>
                </div>
                <div className="mt-5 pt-3 border-t border-plum/10">
                  <p className="font-semibold text-sm text-plum">{rev.name}</p>
                  <p className="text-xs text-obsidian/55">{rev.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

