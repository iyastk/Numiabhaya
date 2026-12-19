import React from 'react';
import { BRAND } from '@/lib/constants';

export const metadata = {
  title: 'Privacy Policy',
  description: `Privacy Policy for ${BRAND.name}, Chemmad, Malappuram, Kerala.`,
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-alabaster py-12 md:py-16 px-4 md:px-8 pb-24">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-6 md:p-10 border border-plum/10 space-y-4">
        <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">
          {BRAND.name} &bull; Customer Care
        </p>
        <h1 className="font-editorial text-3xl md:text-5xl font-semibold text-plum">
          Privacy Policy
        </h1>
        <p className="text-sm text-obsidian/80 leading-relaxed">
          {BRAND.name} ({BRAND.location}) collects only the contact, delivery, and custom sizing
          details required to tailor and dispatch your order via India Post/Courier or DHL Express.
        </p>
        <p className="text-sm text-obsidian/80 leading-relaxed">
          We never sell or share customer phone numbers, WhatsApp chats, or addresses with third-party
          marketers. For data requests, contact {BRAND.email} or {BRAND.phones[0]}.
        </p>
      </div>
    </div>
  );
}

