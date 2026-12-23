'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Wind, Feather, ShieldCheck, ArrowRight } from 'lucide-react';

const FABRICS = [
  {
    id: 'korean',
    name: 'Korean Nidha',
    tag: 'Signature Everyday Luxury',
    weight: 'Ultra-Lightweight (165 GSM)',
    finish: 'Smooth fluid drape with subtle satin sheen',
    bestFor: 'Kerala humidity, daily wear & effortless movement',
    icon: Wind,
  },
  {
    id: 'matte',
    name: 'Matte Nidha',
    tag: 'Zero-Glare Elegance',
    weight: 'Opaque Mid-Light (180 GSM)',
    finish: 'Rich velvet-matte black with crisp knife-pleat hold',
    bestFor: 'Office, university & architectural kaftans',
    icon: ShieldCheck,
  },
  {
    id: 'silktouch',
    name: 'Silk-Touch Nidha',
    tag: 'Occasion & Bridal Edit',
    weight: 'Airy Silky Flow (175 GSM)',
    finish: 'Luminous liquid drape ideal for gold dabka & pearl work',
    bestFor: 'Eid, Nikah & evening Bisht silhouettes',
    icon: Sparkles,
  },
  {
    id: 'structured',
    name: 'Structured Nidha',
    tag: 'Travel & Trench Tailoring',
    weight: 'Wrinkle-Resistant (200 GSM)',
    finish: 'Clean tailored fall that holds collars & storm flaps',
    bestFor: 'Flights, modest trench coats & workwear',
    icon: Feather,
  },
];

export default function FabricExplorer() {
  const [activeId, setActiveId] = useState('korean');
  const active = FABRICS.find((f) => f.id === activeId) || FABRICS[0];

  return (
    <section className="py-12 md:py-16 bg-white border-y border-plum/10">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-ink">
              Material Intelligence
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-plum mt-1">
              Fabric &amp; Craft Explorer
            </h2>
          </div>
          <Link
            href="/atelier"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum hover:text-gold-ink"
          >
            Sizing &amp; Customisation Guide <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 grid grid-cols-2 gap-3">
            {FABRICS.map((fab) => {
              const Icon = fab.icon;
              const isSelected = fab.id === activeId;
              return (
                <button
                  key={fab.id}
                  type="button"
                  onClick={() => setActiveId(fab.id)}
                  aria-pressed={isSelected}
                  className={`text-left rounded-2xl p-4 md:p-5 border transition-all ${
                    isSelected
                      ? 'bg-plum text-alabaster border-gold shadow-lg'
                      : 'bg-alabaster text-obsidian border-plum/10 hover:border-plum/35'
                  }`}
                >
                  <Icon className="h-5 w-5 text-gold mb-2" />
                  <p className="font-editorial text-xl md:text-2xl font-semibold leading-tight">{fab.name}</p>
                  <p
                    className={`text-xs mt-1 ${
                      isSelected ? 'text-gold' : 'text-obsidian/65'
                    }`}
                  >
                    {fab.tag}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-alabaster border border-plum/15 p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-gold-ink">
                Selected Weave
              </span>
              <h3 className="font-editorial text-3xl font-semibold text-plum mt-1">
                {active.name}
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-obsidian/55">Weight</dt>
                  <dd className="font-medium text-plum">{active.weight}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-obsidian/55">Finish</dt>
                  <dd className="text-obsidian/85">{active.finish}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-obsidian/55">Best For</dt>
                  <dd className="text-obsidian/85">{active.bestFor}</dd>
                </div>
              </dl>
            </div>
            <Link
              href="/collections"
              className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-plum px-6 text-xs font-semibold uppercase tracking-wider text-gold hover:bg-plum-deep"
            >
              Shop {active.name} Abayas
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

