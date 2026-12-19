import React from 'react';
import Link from 'next/link';
import { Phone, MapPin, Instagram, Globe, ShieldCheck } from 'lucide-react';
import { BRAND } from '@/lib/constants';

export default function Footer() {
  return (
    <footer className="bg-obsidian text-alabaster pt-14 pb-28 md:pb-12 border-t border-gold/25">
      <div className="mx-auto max-w-7xl px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-3">
          <p className="font-editorial text-3xl tracking-[0.22em] text-gold">NOOMI ABAYAS</p>
          <p className="text-sm text-alabaster/80">
            {BRAND.tagline} &bull; {BRAND.secondaryTagline}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {BRAND.coreAttributes.slice(0, 4).map((attr) => (
              <span
                key={attr}
                className="rounded-full border border-gold/30 px-3 py-1 text-[11px] text-alabaster/80"
              >
                {attr}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Explore Pages
          </p>
          <ul className="space-y-2 text-alabaster/80">
            <li><Link href="/collections" className="hover:text-gold">Collections</Link></li>
            <li><Link href="/wardrobe" className="hover:text-gold">From Her Wardrobe (Reels)</Link></li>
            <li><Link href="/atelier" className="hover:text-gold">Bespoke Atelier &amp; 3D</Link></li>
            <li><Link href="/about" className="hover:text-gold">About &amp; Worldwide Shipping</Link></li>
            <li><Link href="/checkout" className="hover:text-gold">Express Checkout</Link></li>
            <li><Link href="/account" className="hover:text-gold">Client Account</Link></li>
          </ul>
        </div>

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
                className="flex items-center gap-2 text-alabaster/80 hover:text-gold"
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
            className="flex items-center gap-2 text-alabaster/80 hover:text-gold"
          >
            <Instagram className="h-4 w-4 text-gold" />
            {BRAND.instagram}
          </a>
        </div>

        <div className="space-y-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Discovery &amp; CMS
          </p>
          <ul className="space-y-2 text-alabaster/75">
            <li>
              <Link href="/admin" className="inline-flex items-center gap-1.5 hover:text-gold">
                <ShieldCheck className="h-4 w-4 text-gold" />
                Admin CMS (/admin)
              </Link>
            </li>
            <li>
              <a href="/llms.txt" className="inline-flex items-center gap-1.5 hover:text-gold">
                <Globe className="h-4 w-4 text-gold" />
                AI Catalog (/llms.txt)
              </a>
            </li>
            <li>
              <a href="/api/products.json" className="hover:text-gold">
                Live Inventory Feed (.json)
              </a>
            </li>
            <li>
              <a href="/sitemap.xml" className="hover:text-gold">
                Sitemap XML
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-alabaster/55">
        <p>© 2026 {BRAND.name}, Chemmad, Malappuram, Kerala. Worldwide Shipping Available.</p>
        <p>Customisation as per your preference &bull; Imported Nidha</p>
      </div>
    </footer>
  );
}
