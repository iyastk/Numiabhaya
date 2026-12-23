'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  CheckCircle2,
  CreditCard,
  Banknote,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice, buildWhatsAppUrl } from '@/lib/constants';

export default function CheckoutPage() {
  const {
    cart,
    bagSubtotal,
    bagDiscount,
    bagTotal,
    currency,
    appliedCoupon,
    placeOrder,
    user,
  } = useStore();

  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerName: user?.name || '',
    phone: '',
    email: user?.email || '',
    address: '',
    country: 'India',
    paymentMethod: 'COD',
    gateway: 'Razorpay',
    customNotes: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName || !form.phone || !form.address || cart.length === 0) return;
    setSubmitting(true);

    // No payment gateway is wired up yet, so an online order is never marked paid.
    const paymentStatus =
      form.paymentMethod === 'Online'
        ? `Awaiting payment (${form.gateway})`
        : 'Pending on Delivery';

    const order = await placeOrder({
      customerName: form.customerName,
      phone: form.phone,
      email: form.email,
      address: form.address,
      country: form.country,
      paymentMethod: form.paymentMethod,
      paymentStatus,
      currency,
      subtotal: bagSubtotal,
      discount: bagDiscount,
      total: bagTotal,
      couponCode: appliedCoupon?.code || '',
      customNotes: form.customNotes,
      items: cart.map((i) => ({
        productId: i.productId,
        name: i.name,
        size: i.size,
        qty: i.qty,
        price: i.price,
        customNotes: i.customNotes,
      })),
    });

    setConfirmedOrder(order);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-alabaster pb-28 md:pb-16">
      <div className="mx-auto max-w-5xl px-4 md:px-8 pt-8">
        <Link
          href="/collections"
          className="inline-flex min-h-[48px] items-center gap-2 text-sm font-medium text-plum hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>

        <h1 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-2 mb-6">
          Express Checkout
        </h1>

        {confirmedOrder ? (
          <div className="rounded-3xl bg-white p-8 border border-gold/40 text-center space-y-4 max-w-xl mx-auto">
            <CheckCircle2 className="h-14 w-14 text-emerald-700 mx-auto" />
            <p className="text-xs uppercase tracking-widest text-gold-ink font-semibold">
              Shukran, {confirmedOrder.customerName}
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-plum">
              Order {confirmedOrder.id} Confirmed
            </h2>
            <p className="text-sm text-obsidian/75">
              Status: <strong>{confirmedOrder.status}</strong> ({confirmedOrder.paymentMethod})
            </p>
            <a
              href={buildWhatsAppUrl(
                `Assalamu Alaikum Noomi Abayas! I placed order ${confirmedOrder.id} for ${formatPrice(confirmedOrder.total, 'INR')}.`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-emerald-700 px-7 text-sm font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Confirm via WhatsApp
            </a>
          </div>
        ) : cart.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center border border-plum/10 space-y-4">
            <ShoppingBag className="h-12 w-12 text-plum/30 mx-auto" />
            <p className="font-editorial text-2xl text-plum">Your shopping bag is empty</p>
            <Link
              href="/collections"
              className="inline-flex min-h-[48px] items-center rounded-full bg-plum px-7 text-sm font-semibold text-gold"
            >
              Browse Abayas
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 rounded-3xl bg-white p-6 border border-plum/10 space-y-4"
            >
              <h2 className="font-editorial text-2xl font-semibold text-plum">
                Delivery &amp; Payment Details
              </h2>
              <input
                required
                type="text"
                placeholder="Full Name *"
                autoComplete="name"
                aria-label="Full name"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  type="tel"
                  placeholder="WhatsApp / Mobile *"
                  autoComplete="tel"
                inputMode="tel"
                aria-label="WhatsApp or mobile number"
                value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  autoComplete="email"
                aria-label="Email address"
                value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
                />
              </div>
              <select
                value={form.country}
                aria-label="Shipping country"
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
              >
                <option value="India">India (Kerala 2–4d / Pan-India 4–6d)</option>
                <option value="UAE">UAE (DHL Express 5–7d)</option>
                <option value="Saudi Arabia">Saudi Arabia (Express 5–8d)</option>
                <option value="Qatar">Qatar / GCC (Express 5–8d)</option>
                <option value="Worldwide">UK / USA / Singapore / Worldwide</option>
              </select>
              <textarea
                required
                rows={3}
                placeholder="Full Delivery Address & PIN/Postal Code *"
                autoComplete="street-address"
                aria-label="Delivery address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-plum/20 p-3.5 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Customisation Notes (Length, sleeve cut, color preference)"
                value={form.customNotes}
                onChange={(e) => setForm({ ...form, customNotes: e.target.value })}
                className="w-full rounded-xl border border-plum/20 p-3.5 text-sm"
              />

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'COD' })}
                  className={`min-h-[48px] rounded-2xl border p-3 text-xs font-semibold flex items-center justify-center gap-2 ${
                    form.paymentMethod === 'COD'
                      ? 'border-plum bg-plum text-gold'
                      : 'border-plum/20 bg-alabaster text-obsidian'
                  }`}
                >
                  <Banknote className="h-4 w-4" />
                  Cash on Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'Online' })}
                  className={`min-h-[48px] rounded-2xl border p-3 text-xs font-semibold flex items-center justify-center gap-2 ${
                    form.paymentMethod === 'Online'
                      ? 'border-plum bg-plum text-gold'
                      : 'border-plum/20 bg-alabaster text-obsidian'
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  Online (UPI / Card)
                </button>
              </div>

              {form.paymentMethod === 'Online' && (
                <p className="text-xs text-obsidian/70">
                  You won&apos;t be charged now. We&apos;ll arrange payment with you on WhatsApp.
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[52px] w-full rounded-full bg-plum text-sm font-semibold text-gold hover:bg-plum-deep"
              >
                {submitting
                  ? 'Placing Order...'
                  : form.paymentMethod === 'Online'
                  ? `Place Order (${formatPrice(bagTotal, currency)})`
                  : `Place COD Order (${formatPrice(bagTotal, currency)})`}
              </button>
            </form>

            <div className="lg:col-span-5 rounded-3xl bg-white p-6 border border-plum/10 h-fit space-y-4">
              <h2 className="font-editorial text-2xl font-semibold text-plum">
                Order Summary
              </h2>
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.key} className="flex items-center gap-3 text-sm">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-plum truncate">{item.name}</p>
                      <p className="text-xs text-obsidian/60">
                        Size {item.size} &times; {item.qty}
                      </p>
                    </div>
                    <span className="font-semibold text-plum">
                      {formatPrice(item.price * item.qty, currency)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-plum/10 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-obsidian/70">
                  <span>Subtotal</span>
                  <span>{formatPrice(bagSubtotal, currency)}</span>
                </div>
                {bagDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-{formatPrice(bagDiscount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-plum pt-1">
                  <span>Total</span>
                  <span>{formatPrice(bagTotal, currency)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

