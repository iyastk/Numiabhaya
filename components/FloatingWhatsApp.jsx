'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/constants';

export default function FloatingWhatsApp() {
  const pathname = usePathname();
  // Dressroom has its own dedicated WhatsApp Custom Order controls and bottom bar
  // Product, checkout and admin pages have their own actions in this corner.
  if (['/dressroom', '/checkout', '/admin'].includes(pathname) || pathname.startsWith('/products/')) return null;

  return (
    <a
      href={buildWhatsAppUrl(
        'Assalamu Alaikum Noomi Abayas! I would like help with sizing or placing an order.'
      )}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Noomi Abayas on WhatsApp"
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 right-4 md:right-6 z-30 flex h-12 items-center gap-2 rounded-full bg-emerald-700 px-4 text-xs font-semibold text-white shadow-2xl hover:bg-emerald-800 transition-colors"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Order</span>
    </a>
  );
}

