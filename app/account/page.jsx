'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { User, LogOut, MapPin, Ticket, Package, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ORDER_STATUSES, formatPrice } from '@/lib/constants';

export default function AccountPage() {
  const {
    user,
    loginClient,
    loginWithGoogle,
    logoutUser,
    addresses,
    walletCoupons,
    orders,
    currency,
  } = useStore();

  const [tab, setTab] = useState('orders');
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await loginClient(email, password, isSignUp, name);
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-alabaster pb-28 md:pb-16">
      <div className="mx-auto max-w-4xl px-4 md:px-8 pt-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-gold-ink font-semibold">
              Client Atelier
            </p>
            <h1 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-1">
              {user ? `Welcome, ${user.name}` : 'Your Account'}
            </h1>
          </div>
          {user && (
            <button
              type="button"
              onClick={logoutUser}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-plum/20 bg-white px-5 text-xs font-semibold text-plum"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          )}
        </div>

        {!user ? (
          <div className="rounded-3xl bg-white p-6 md:p-8 border border-plum/10 max-w-lg space-y-4">
            <p className="text-sm text-obsidian/75">
              Sign in to track custom tailoring, view saved addresses, and access your scratch-card
              coupon wallet.
            </p>
            <form onSubmit={handleAuth} className="space-y-3">
              {isSignUp && (
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  autoComplete="name"
                  aria-label="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
                />
              )}
              <input
                required
                type="email"
                placeholder="Email Address"
                autoComplete="email"
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
              />
              <input
                required
                type="password"
                placeholder="Password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                aria-label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
              />
              {authError && <p className="text-xs text-red-600">{authError}</p>}
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-full bg-plum text-sm font-semibold text-gold"
              >
                {isSignUp ? 'Create Account' : 'Sign In'}
              </button>
            </form>
            <button
              type="button"
              onClick={loginWithGoogle}
              className="min-h-[48px] w-full rounded-full border border-plum/25 bg-alabaster text-sm font-semibold text-plum"
            >
              Continue with Google
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp((v) => !v)}
              className="w-full text-center text-xs text-plum underline"
            >
              {isSignUp ? 'Already have an account? Sign In' : 'New to Noomi Abayas? Create Account'}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
              {[
                { id: 'orders', label: 'Orders', icon: Package },
                { id: 'wallet', label: 'Coupon Wallet', icon: Ticket },
                { id: 'addresses', label: 'Addresses', icon: MapPin },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`min-h-[48px] shrink-0 whitespace-nowrap rounded-full px-4 md:px-5 text-xs font-semibold flex items-center gap-2 ${
                    tab === id ? 'bg-plum text-gold' : 'bg-white border border-plum/15 text-obsidian'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>

            {tab === 'orders' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.map((ord) => {
                  const stepIdx = ORDER_STATUSES.indexOf(ord.status);
                  return (
                    <div key={ord.id} className="rounded-2xl bg-white p-5 border border-plum/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-plum">{ord.id}</span>
                        <span className="rounded-full bg-plum/10 px-3 py-0.5 text-xs font-semibold text-plum">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-xs text-obsidian/70">
                        {ord.items?.[0]?.name} &bull; {formatPrice(ord.total, currency)}
                      </p>
                      <div className="grid grid-cols-4 gap-1 pt-1">
                        {ORDER_STATUSES.map((st, idx) => (
                          <div key={st} className="text-center">
                            <div
                              className={`h-1.5 rounded-full ${
                                idx <= stepIdx ? 'bg-gold' : 'bg-plum/15'
                              }`}
                            />
                            <p className="mt-1 text-[10px] font-medium text-obsidian/65">{st}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'wallet' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {walletCoupons.length === 0 ? (
                  <p className="text-sm text-obsidian/65">
                    No saved coupons yet. Scratch the gold foil card on the home page!
                  </p>
                ) : (
                  walletCoupons.map((c) => (
                    <div
                      key={c.code}
                      className="rounded-2xl bg-white p-4 border border-gold/40 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-editorial text-xl font-bold text-plum">{c.code}</p>
                        <p className="text-xs text-obsidian/65">{c.label}</p>
                      </div>
                      <span className="rounded-full bg-plum px-3 py-1 text-xs font-semibold text-gold">
                        Min ₹{c.minSpend}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'addresses' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((a) => (
                  <div key={a.id} className="rounded-2xl bg-white p-4 border border-plum/10 text-xs space-y-1">
                    <p className="font-semibold text-plum">{a.label}</p>
                    <p>{a.name} &bull; {a.phone}</p>
                    <p className="text-obsidian/70">
                      {a.street}, {a.city}, {a.state} {a.postalCode}, {a.country}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="pt-4">
          <Link
            href="/admin"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-plum/20 bg-white px-6 text-xs font-semibold text-plum hover:bg-plum/5"
          >
            <ShieldCheck className="h-4 w-4 text-gold" />
            Admin CMS (/admin)
          </Link>
        </div>
      </div>
    </div>
  );
}

