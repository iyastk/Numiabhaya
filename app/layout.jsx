import React from 'react';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import HeaderNav from '@/components/HeaderNav';
import BagDrawer from '@/components/BagDrawer';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { BRAND } from '@/lib/constants';
import { buildOrganizationAndLocalBusinessSchema } from '@/lib/schema';

export const metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  icons: {
    icon: '/images/noomi-monogram.png',
    apple: '/images/noomi-monogram.png',
  },
  title: {
    default: `${BRAND.name} | ${BRAND.tagline} — Luxury Imported Nidha Abayas`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    'Noomi Abayas in Chemmad, Malappuram, Kerala. Luxury modest fashion crafted in Premium Imported Nidha Fabric. Soft, breathable, custom sizing (52–60), India COD & Worldwide Shipping.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      'Stay Modest... Stay Elegant... Premium Imported Nidha Abayas crafted in Chemmad, Kerala with custom sizing and worldwide shipping.',
    url: BRAND.siteUrl,
    siteName: BRAND.name,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: 'Luxury Imported Nidha Abayas from Chemmad, Malappuram, Kerala.',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1E0A13',
};

export default function RootLayout({ children }) {
  const orgSchema = buildOrganizationAndLocalBusinessSchema();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-alabaster text-obsidian antialiased"
      >
        <JsonLd data={orgSchema} />
        <StoreProvider>
          <HeaderNav />
          <main>{children}</main>
          <Footer />
          <BagDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
