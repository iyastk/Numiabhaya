'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  CreditCard,
  Banknote,
  MessageCircle,
  Tag,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice, buildWhatsAppUrl } from '@/lib/constants';
import useOverlay from './useOverlay';

export default function BagDrawer() {
  const {
    isBagOpen,
    setIsBagOpen,
    cart,
    bagSubtotal,
    bagDiscount,
    bagTotal,
    currency,
    updateCartQty,
    removeFromCart,
    walletCoupons,
    appliedCoupon,
    applyCouponCode,
    setAppliedCoupon,
    placeOrder,
    user,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState('');
  const [step, setStep] = useState('bag');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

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
  const [submitting, setSubmitting] = useState(false);

  const close = () => {
    setIsBagOpen(false);
    setStep('bag');
  };
  const panelRef = useOverlay(isBagOpen, close);

  if (!isBagOpen) return null;

  const handleApplyPromo = (code) => {
    const res = applyCouponCode(code || promoInput, bagSubtotal);
    if (res.ok) {
      setPromoMsg(`Applied ${res.coupon.code}!`);
      setPromoInput(res.coupon.code);
    } else {
      setPromoMsg(res.error);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName || !form.phone || !form.address) return;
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
    setStep('confirmed');
  };

  return (
    <div
      className="anim-fade fixed inset-0 z-50 flex justify-end bg-obsidian/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        tabIndex={-1}
        className="anim-drawer relative flex h-full w-full max-w-md flex-col bg-alabaster text-obsidian shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-plum/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-plum" />
            <h2 className="font-editorial text-2xl font-semibold text-plum">
              {step === 'bag'
                ? 'Your Shopping Bag'
                : step === 'checkout'
                ? 'Express Checkout'
                : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close Shopping Bag"
            className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-plum/10"
          >
            <X className="h-5 w-5 text-plum" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 md:p-5 space-y-4">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="rounded-3xl bg-white p-6 border border-gold/40 text-center space-y-4">
              <CheckCircle2 className="h-12 w-12 text-emerald-700 mx-auto" />
              <div>
                <p className="text-xs uppercase tracking-widest text-gold-ink font-semibold">
                  Shukran, {confirmedOrder.customerName}
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-plum mt-1">
                  Order {confirmedOrder.id} Placed
                </h3>
                <p className="text-sm text-obsidian/70 mt-1">
                  Status: <strong>{confirmedOrder.status}</strong> ({confirmedOrder.paymentMethod})
                </p>
              </div>
              <div className="rounded-2xl bg-alabaster p-4 text-left text-xs space-y-1">
                <p>
                  <strong>Delivery:</strong> {confirmedOrder.address}, {confirmedOrder.country}
                </p>
                <p>
                  <strong>Total:</strong> {formatPrice(confirmedOrder.total, currency)}
                </p>
              </div>
              <a
                href={buildWhatsAppUrl(
                  `Assalamu Alaikum Noomi Abayas! I just placed order ${confirmedOrder.id} (${confirmedOrder.paymentMethod}) for ${formatPrice(confirmedOrder.total, 'INR')}.`
                )}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-emerald-700 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Send Order Confirmation on WhatsApp
              </a>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="h-12 w-12 text-plum/30 mx-auto" />
              <p className="font-editorial text-2xl text-plum">Your bag is empty</p>
              <p className="text-sm text-obsidian/65">
                Explore our Imported Nidha abayas and custom-tailored silhouettes.
              </p>
              <Link
                href="/collections"
                onClick={close}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-plum px-7 text-sm font-semibold text-gold hover:bg-plum-deep transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : step === 'bag' ? (
            <>
              {cart.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3.5 rounded-2xl bg-white p-3.5 border border-plum/10"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-editorial text-base font-semibold text-plum truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-obsidian/60">Size {item.size}</p>
                    {item.customNotes && (
                      <p className="text-[11px] text-plum/80 mt-0.5 italic">
                        Note: {item.customNotes}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                      <span className="text-sm font-bold text-plum">
                        {formatPrice(item.price * item.qty, currency)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-plum/20"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-plum/20"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label="Remove item"
                          className="flex h-10 w-10 items-center justify-center rounded-full text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="rounded-2xl bg-white p-4 border border-plum/10 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-plum flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-gold" />
                  Promo Code
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter code (e.g. NOOMI15)"
                    aria-label="Promo code"
                    className="min-w-0 flex-1 rounded-xl border border-plum/20 px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className="min-h-[48px] rounded-xl bg-plum px-4 text-xs font-semibold text-gold"
                  >
                    Apply
                  </button>
                </div>
                {walletCoupons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {walletCoupons.map((wc) => (
                      <button
                        key={wc.code}
                        type="button"
                        onClick={() => handleApplyPromo(wc.code)}
                        className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-[11px] font-semibold text-plum"
                      >
                        Tap to apply {wc.code}
                      </button>
                    ))}
                  </div>
                )}
                {promoMsg && <p role="status" className="text-xs text-plum font-medium">{promoMsg}</p>}
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-emerald-800">
                    <span>Active: {appliedCoupon.code}</span>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-3.5">
              <input
                required
                type="text"
                placeholder="Full Name *"
                autoComplete="name"
                aria-label="Full name"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 bg-white px-4 text-sm"
              />
              <input
                required
                type="tel"
                placeholder="WhatsApp / Mobile Number *"
                autoComplete="tel"
                inputMode="tel"
                aria-label="WhatsApp or mobile number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 bg-white px-4 text-sm"
              />
              <input
                type="email"
                placeholder="Email (for tracking updates)"
                autoComplete="email"
                aria-label="Email address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 bg-white px-4 text-sm"
              />
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                aria-label="Shipping Country"
                className="w-full min-h-[48px] rounded-xl border border-plum/20 bg-white px-4 text-sm"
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
                className="w-full rounded-xl border border-plum/20 bg-white p-3.5 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Customisation Notes (Length, sleeve cut, color preference)"
                value={form.customNotes}
                onChange={(e) => setForm({ ...form, customNotes: e.target.value })}
                className="w-full rounded-xl border border-plum/20 bg-white p-3.5 text-sm"
              />

              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-plum">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: 'COD' })}
                    className={`min-h-[48px] rounded-2xl border p-3 text-left text-xs font-semibold flex items-center gap-2 ${
                      form.paymentMethod === 'COD'
                        ? 'border-plum bg-plum text-gold'
                        : 'border-plum/20 bg-white text-obsidian'
                    }`}
                  >
                    <Banknote className="h-4 w-4 shrink-0" />
                    Cash on Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: 'Online' })}
                    className={`min-h-[48px] rounded-2xl border p-3 text-left text-xs font-semibold flex items-center gap-2 ${
                      form.paymentMethod === 'Online'
                        ? 'border-plum bg-plum text-gold'
                        : 'border-plum/20 bg-white text-obsidian'
                    }`}
                  >
                    <CreditCard className="h-4 w-4 shrink-0" />
                    Online (UPI/Card)
                  </button>
                </div>
                {form.paymentMethod === 'Online' && (
                  <p className="text-xs text-obsidian/70">
                    You won&apos;t be charged now. We&apos;ll arrange payment with you on WhatsApp.
                  </p>
                )}
                {form.paymentMethod === 'Online' && (
                  <div className="flex gap-2">
                    {['Razorpay', 'Cashfree'].map((gw) => (
                      <button
                        key={gw}
                        type="button"
                        onClick={() => setForm({ ...form, gateway: gw })}
                        className={`flex-1 min-h-[40px] rounded-xl text-xs font-semibold border ${
                          form.gateway === gw
                            ? 'border-gold bg-gold/20 text-plum'
                            : 'border-plum/15 bg-white text-obsidian/70'
                        }`}
                      >
                        {gw}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </form>
          )}
        </div>

        {cart.length > 0 && step !== 'confirmed' && (
          <div className="border-t border-plum/15 bg-white px-4 pt-3 md:px-5 md:pt-4 space-y-3 pb-safe">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-obsidian/70">
                <span>Subtotal</span>
                <span>{formatPrice(bagSubtotal, currency)}</span>
              </div>
              {bagDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Privilege Discount</span>
                  <span>-{formatPrice(bagDiscount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-plum pt-1 border-t border-plum/10">
                <span>Total</span>
                <span>{formatPrice(bagTotal, currency)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="min-h-[48px] w-full rounded-full bg-plum text-sm font-semibold text-gold hover:bg-plum-deep transition-colors"
                >
                  Express Checkout
                </button>
                <Link
                  href="/checkout"
                  onClick={close}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-plum/20 text-xs font-semibold text-plum hover:bg-plum/5"
                >
                  Open Full-Page Checkout
                </Link>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="min-h-[48px] rounded-full border border-plum/20 px-5 text-sm font-semibold text-plum"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="min-h-[48px] flex-1 rounded-full bg-plum text-sm font-semibold text-gold hover:bg-plum-deep disabled:opacity-60"
                >
                  {submitting
                    ? 'Processing...'
                    : form.paymentMethod === 'Online'
                    ? `Place Order (${formatPrice(bagTotal, currency)})`
                    : `Place COD Order (${formatPrice(bagTotal, currency)})`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

