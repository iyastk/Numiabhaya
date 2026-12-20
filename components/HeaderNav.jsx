'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  ShoppingBag,
  Home,
  Sparkles,
  Grid,
  User,
  X,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { CURRENCIES } from '@/lib/constants';

export default function HeaderNav() {
  const pathname = usePathname();
  const {
    currency,
    setCurrency,
    bagCount,
    setIsBagOpen,
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    products,
  } = useStore();

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  const searchResults = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.fabric.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.color.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const navLinks = [
    { href: '/collections', label: 'Collections' },
    { href: '/wardrobe', label: 'Wardrobe' },
    { href: '/atelier', label: 'Atelier' },
    { href: '/dressroom', label: 'Dressroom' },
    { href: '/about', label: 'About' },
  ];

  return (
    <>
      {/* 36px Thin Announcement Bar */}
      <div className="h-9 bg-plum text-gold flex items-center justify-center px-4 text-[11px] sm:text-xs font-medium tracking-[0.18em] uppercase text-center">
        <span>World Wide Shipping &bull; Custom Sizing (52–60) &bull; India COD Available</span>
      </div>

      {/* Balanced 3-Column Sticky Header (72px Desktop / 56px Mobile) */}
      <header className="sticky top-0 z-40 border-b border-plum/10 backdrop-blur-md bg-alabaster/90">
        <div className="mx-auto grid h-14 md:h-[72px] max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 md:px-8 gap-2">
          {/* Left Column: 4 Concise Links (Desktop) / Currency (Mobile) */}
          <div className="flex items-center justify-start">
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-6 text-sm font-medium tracking-wide text-obsidian/80"
            >
              {navLinks.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`transition-colors hover:text-plum ${
                      active
                        ? 'text-plum font-semibold underline underline-offset-4 decoration-gold'
                        : ''
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="lg:hidden">
              <label htmlFor="currency-select-mobile" className="sr-only">
                Select Currency
              </label>
              <select
                id="currency-select-mobile"
                aria-label="Select Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="min-h-[40px] cursor-pointer rounded-full border border-plum/20 bg-white/80 px-2.5 text-xs font-semibold text-plum focus:outline-none focus:ring-2 focus:ring-gold"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Center Column: Monogram + True-Centered Tracked Uppercase Wordmark */}
          <Link
            href="/"
            className="flex items-center justify-center gap-2.5 text-center group"
            aria-label="Noomi Abayas Home"
          >
            <img
              src="/images/noomi-monogram.png"
              alt="Noomi Abayas Monogram"
              className="h-9 md:h-11 w-auto object-contain shrink-0"
            />
            <span className="font-editorial text-lg md:text-[24px] font-semibold tracking-[0.26em] uppercase text-plum group-hover:text-gold transition-colors whitespace-nowrap">
              NOOMI ABAYAS
            </span>
          </Link>

          {/* Right Column: INR ₹ + Search + Account + Bag */}
          <div className="flex items-center justify-end gap-1.5 md:gap-2.5">
            <div className="hidden lg:block">
              <label htmlFor="currency-select" className="sr-only">
                Select Currency
              </label>
              <select
                id="currency-select"
                aria-label="Select Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="min-h-[40px] cursor-pointer rounded-full border border-plum/20 bg-white/80 px-3 text-xs font-semibold tracking-wider text-plum focus:outline-none focus:ring-2 focus:ring-gold"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open Search"
              data-testid="open-search-btn"
              className="flex h-11 w-11 items-center justify-center rounded-full text-plum hover:bg-plum/5 transition-colors"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              href="/account"
              aria-label="Client Account"
              className="hidden md:flex h-11 w-11 items-center justify-center rounded-full text-plum hover:bg-plum/5 transition-colors"
            >
              <User className="h-5 w-5" />
            </Link>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label="Open Shopping Bag"
              data-testid="desktop-bag-btn"
              className="hidden md:flex relative h-11 items-center gap-2 rounded-full bg-plum px-4 text-sm font-medium text-alabaster hover:bg-plum-deep transition-colors tabular-nums"
            >
              <ShoppingBag className="h-4 w-4 text-gold" />
              <span>Bag ({bagCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Instant Search Overlay */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-obsidian/60 backdrop-blur-sm p-4 pt-16">
          <div className="w-full max-w-xl rounded-3xl bg-alabaster p-5 shadow-2xl border border-gold/30">
            <div className="flex items-center gap-3 border-b border-plum/15 pb-3">
              <Search className="h-5 w-5 text-plum" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Imported Nidha, Plum, Bisht, Kaftan..."
                aria-label="Search abayas"
                className="w-full bg-transparent text-base text-obsidian placeholder:text-obsidian/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close Search"
                className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-plum/10"
              >
                <X className="h-5 w-5 text-plum" />
              </button>
            </div>

            <div className="mt-4 max-h-80 overflow-y-auto space-y-2">
              {searchQuery.trim() === '' ? (
                <p className="text-sm text-obsidian/60 py-4 text-center">
                  Try searching &ldquo;Plum&rdquo;, &ldquo;Nidha&rdquo;, &ldquo;Bisht&rdquo;, or &ldquo;Trench&rdquo;.
                </p>
              ) : searchResults.length === 0 ? (
                <p className="text-sm text-obsidian/60 py-4 text-center">
                  No abayas matched &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                searchResults.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center gap-4 rounded-2xl p-2 hover:bg-plum/5 transition-colors"
                  >
                    <img
                      src={p.images?.[0]?.url}
                      alt={p.images?.[0]?.alt || p.name}
                      className="h-14 w-11 rounded-xl object-cover object-top"
                    />
                    <div className="flex-1">
                      <p className="font-editorial text-lg font-medium text-plum">{p.name}</p>
                      <p className="text-xs text-obsidian/60">{p.fabric}</p>
                    </div>
                    <span className="text-sm font-semibold text-plum tabular-nums">₹{p.price}</span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE FIXED BOTTOM THUMB-ZONE NAVIGATION BAR (< 768px) */}
      <nav
        aria-label="Mobile Thumb-Zone Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-plum/15 backdrop-blur-md bg-alabaster/90 pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center px-1">
          <Link
            href="/"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              pathname === '/' ? 'text-plum font-bold' : 'text-obsidian/70'
            }`}
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </Link>

          <Link
            href="/dressroom"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              pathname === '/dressroom' ? 'text-plum font-bold' : 'text-obsidian/70'
            }`}
          >
            <Sparkles className="h-5 w-5" />
            <span>Dressroom</span>
          </Link>

          <Link
            href="/collections"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              pathname === '/collections' ? 'text-plum font-bold' : 'text-obsidian/70'
            }`}
          >
            <Grid className="h-5 w-5" />
            <span>Collections</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            aria-label="Shopping Bag"
            data-testid="mobile-bag-btn"
            className="relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-obsidian/75 hover:text-plum"
          >
            <div className="relative">
              <ShoppingBag className="h-5 w-5" />
              {bagCount > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-plum px-1 text-[10px] font-bold text-gold tabular-nums">
                  {bagCount}
                </span>
              )}
            </div>
            <span>Bag</span>
          </button>

          <Link
            href="/account"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              pathname === '/account' ? 'text-plum font-bold' : 'text-obsidian/70'
            }`}
          >
            <User className="h-5 w-5" />
            <span>Account</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
