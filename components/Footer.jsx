import React from 'react';
import Link from 'next/link';
import { Phone, MapPin, Instagram, MessageCircle } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '@/lib/constants';
import FloatingWhatsApp from './FloatingWhatsApp';
import HideOnRoute from './HideOnRoute';

export default function Footer() {
  const trustBadges = ['UPI', 'Visa / Mastercard', 'India COD', 'DHL Express'];

  return (
    <>
      <FloatingWhatsApp />

      <HideOnRoute path="/dressroom">
      <footer className="bg-plum text-alabaster pt-14 pb-28 md:pb-10 border-t border-gold/25">
        <div className="mx-auto max-w-7xl px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* 1. Brand */}
          <div className="space-y-3">
            <img
              src="/images/noomi-logo-gold.png"
              alt="Noomi Abayas — Modest & Elegant Wear"
              className="h-24 w-auto object-contain"
            />
            <p className="text-sm text-alabaster/80">
              {BRAND.tagline} &bull; {BRAND.secondaryTagline}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {BRAND.coreAttributes.slice(0, 3).map((attr) => (
                <span
                  key={attr}
                  className="rounded-full border border-gold/30 px-3 py-1 text-[11px] text-alabaster/80"
                >
                  {attr}
                </span>
              ))}
            </div>
          </div>

          {/* 2. Shop */}
          <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
              Shop
            </p>
            <ul className="space-y-0.5 text-alabaster/80 [&_a]:inline-block [&_a]:py-1.5">
              <li><Link href="/collections" className="hover:text-gold">All Collections</Link></li>
              <li><Link href="/wardrobe" className="hover:text-gold">From Her Wardrobe (Reels)</Link></li>
              <li><Link href="/atelier" className="hover:text-gold">Bespoke Atelier</Link></li>
              <li><Link href="/checkout" className="hover:text-gold">Express Checkout</Link></li>
              <li><Link href="/account" className="hover:text-gold">Client Account</Link></li>
            </ul>
          </div>

          {/* 3. Customer Care & Policies */}
          <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
              Customer Care &amp; Policies
            </p>
            <ul className="space-y-0.5 text-alabaster/80 [&_a]:inline-block [&_a]:py-1.5">
              <li><Link href="/atelier" className="hover:text-gold">Size Guide (52–60)</Link></li>
              <li><Link href="/atelier#custom" className="hover:text-gold">Customisation Guide</Link></li>
              <li><Link href="/about" className="hover:text-gold">Shipping &amp; COD</Link></li>
              <li><Link href="/about#returns" className="hover:text-gold">Returns &amp; Exchange</Link></li>
              <li><Link href="/privacy" className="hover:text-gold">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-gold">Terms of Service</Link></li>
            </ul>
          </div>

          {/* 4. Chemmad Atelier + WhatsApp */}
          <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
              Chemmad Atelier
            </p>
            <p className="flex items-start gap-2 text-alabaster/80">
              <MapPin className="h-4 w-4 text-gold shrink-0 mt-1" />
              {BRAND.location}
            </p>
            <div className="space-y-1">
              {BRAND.phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="flex min-h-[36px] items-center gap-2 text-alabaster/80 hover:text-gold"
                >
                  <Phone className="h-4 w-4 text-gold" />
                  {phone}
                </a>
              ))}
            </div>
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[36px] items-center gap-2 text-alabaster/80 hover:text-gold"
            >
              <Instagram className="h-4 w-4 text-gold" />
              {BRAND.instagram}
            </a>
            <a
              href={buildWhatsAppUrl('Assalamu Alaikum Noomi Abayas! I would like to place a custom order.')}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold px-4 text-xs font-semibold text-plum hover:bg-gold-light transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* Bottom Bar with Monochrome Payment & Trust Badges */}
        <div className="mx-auto max-w-7xl px-4 md:px-8 mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-alabaster/65">
          <p>© 2026 {BRAND.name}, Chemmad, Malappuram, Kerala. Worldwide Shipping Available.</p>
          <div className="flex flex-wrap items-center gap-2">
            {trustBadges.map((badge) => (
              <span
                key={badge}
                className="rounded-md border border-alabaster/20 bg-white/5 px-2.5 py-1 text-[11px] font-medium tracking-wide text-alabaster/85"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </footer>
      </HideOnRoute>
    </>
  );
}
