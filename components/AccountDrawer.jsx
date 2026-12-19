'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  X,
  User,
  LogOut,
  MapPin,
  Ticket,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ORDER_STATUSES, formatPrice } from '@/lib/constants';

export default function AccountDrawer() {
  const {
    isAccountOpen,
    setIsAccountOpen,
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

  if (!isAccountOpen) return null;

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
    <div className="fixed inset-0 z-50 flex justify-end bg-obsidian/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-alabaster text-obsidian shadow-2xl">
        <div className="flex items-center justify-between border-b border-plum/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-plum" />
            <h2 className="font-editorial text-2xl font-semibold text-plum">
              {user ? `Welcome, ${user.name}` : 'Client Atelier Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsAccountOpen(false)}
            aria-label="Close Account Drawer"
            className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-plum/10"
          >
            <X className="h-5 w-5 text-plum" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!user ? (
            <div className="rounded-3xl bg-white p-6 border border-plum/10 space-y-4">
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
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
                  />
                )}
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
                />
                <input
                  required
                  type="password"
                  placeholder="Password"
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
            <>
              <div className="flex items-center justify-between rounded-2xl bg-plum p-4 text-alabaster">
                <div>
                  <p className="text-xs text-gold uppercase tracking-wider">{user.role}</p>
                  <p className="text-sm font-medium">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={logoutUser}
                  aria-label="Sign Out"
                  className="flex h-10 items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>

              <div className="flex gap-2">
                {[
                  { id: 'orders', label: 'Orders', icon: Package },
                  { id: 'wallet', label: 'Wallet', icon: Ticket },
                  { id: 'addresses', label: 'Addresses', icon: MapPin },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`flex-1 min-h-[48px] rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      tab === id ? 'bg-plum text-gold' : 'bg-white border border-plum/15 text-obsidian'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {tab === 'orders' && (
                <div className="space-y-3">
                  {orders.map((ord) => {
                    const stepIdx = ORDER_STATUSES.indexOf(ord.status);
                    return (
                      <div key={ord.id} className="rounded-2xl bg-white p-4 border border-plum/10 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-plum">{ord.id}</span>
                          <span className="rounded-full bg-plum/10 px-2.5 py-0.5 text-[11px] font-semibold text-plum">
                            {ord.status}
                          </span>
                        </div>
                        <p className="text-xs text-obsidian/70">
                          {ord.items?.[0]?.name} ({ord.items?.length} item) •{' '}
                          {formatPrice(ord.total, currency)}
                        </p>
                        <div className="grid grid-cols-4 gap-1 pt-1">
                          {ORDER_STATUSES.map((st, idx) => (
                            <div key={st} className="text-center">
                              <div
                                className={`h-1.5 rounded-full ${
                                  idx <= stepIdx ? 'bg-gold' : 'bg-plum/15'
                                }`}
                              />
                              <p className="mt-1 text-[9px] font-medium text-obsidian/65 leading-tight">
                                {st}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'wallet' && (
                <div className="space-y-2.5">
                  {walletCoupons.length === 0 ? (
                    <p className="text-sm text-obsidian/65 text-center py-8">
                      No saved coupons yet. Scratch the gold foil card on the homepage!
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
                <div className="space-y-2.5">
                  {addresses.map((a) => (
                    <div key={a.id} className="rounded-2xl bg-white p-4 border border-plum/10 text-xs space-y-1">
                      <p className="font-semibold text-plum">{a.label}</p>
                      <p>{a.name} • {a.phone}</p>
                      <p className="text-obsidian/70">
                        {a.street}, {a.city}, {a.state} {a.postalCode}, {a.country}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="pt-4 border-t border-plum/10">
            <Link
              href="/admin"
              onClick={() => setIsAccountOpen(false)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-plum/20 bg-white text-xs font-semibold text-plum hover:bg-plum/5"
            >
              <ShieldCheck className="h-4 w-4 text-gold" />
              Open Mobile Admin CMS (/admin)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

