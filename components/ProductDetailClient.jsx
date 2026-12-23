'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  MessageCircle,
  ZoomIn,
  ChevronDown,
  Sparkles,
  Check,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ABAYA_SIZES, formatPrice, buildWhatsAppUrl } from '@/lib/constants';

export default function ProductDetailClient({ product: initialProduct }) {
  const { products, currency, addToCart } = useStore();
  const product =
    products.find((p) => p.slug === initialProduct.slug || p.id === initialProduct.id) ||
    initialProduct;

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[2] || '56');
  const [customNotes, setCustomNotes] = useState('');
  const [loupeActive, setLoupeActive] = useState(false);
  const [loupePos, setLoupePos] = useState({ x: 50, y: 50 });
  const [openFaq, setOpenFaq] = useState(0);

  const images = product.images || [];
  const activeImg = images[activeImgIdx] || images[0];
  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  const gesture = useRef(null);

  const locate = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupePos({ x, y });
  };

  const showImage = (idx) => {
    setActiveImgIdx((idx + images.length) % images.length);
    setLoupeActive(false);
  };

  // Mouse: hover loupe. Touch: tap to zoom then drag to pan, swipe to change photo.
  const onPointerDown = (e) => {
    gesture.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e) => {
    if (e.pointerType === 'mouse') setLoupeActive(true);
    if (e.pointerType === 'mouse' || loupeActive) locate(e);
  };
  const onPointerUp = (e) => {
    const start = gesture.current;
    gesture.current = null;
    if (!start || e.pointerType === 'mouse') return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!loupeActive && images.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      showImage(activeImgIdx + (dx < 0 ? 1 : -1));
    } else if (Math.hypot(dx, dy) < 8) {
      locate(e);
      setLoupeActive((v) => !v);
    }
  };

  const whatsappMsg = `Assalamu Alaikum Noomi Abayas! I would like to order:\n• ${product.name}\n• Size: ${selectedSize}\n• Price: ${formatPrice(product.price, currency)}\n${customNotes ? `• Customisation: ${customNotes}` : ''}`;

  return (
    <div className="bg-alabaster pb-28 md:pb-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8 pt-6">
        <Link
          href="/collections"
          className="inline-flex min-h-[48px] items-center gap-2 text-sm font-medium text-plum hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Collections
        </Link>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-6 space-y-4">
            <div
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={(e) => e.pointerType === 'mouse' && setLoupeActive(false)}
              style={{ touchAction: loupeActive ? 'none' : 'pan-y' }}
              className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl bg-white border border-plum/10 shadow-md cursor-crosshair select-none"
            >
              <img
                src={activeImg?.url}
                alt={activeImg?.alt || product.name}
                className="h-full w-full object-cover"
                draggable={false}
              />

              {loupeActive && (
                <div
                  aria-hidden="true"
                  style={{
                    left: `calc(${loupePos.x}% - 72px)`,
                    top: `calc(${loupePos.y}% - 72px)`,
                    backgroundImage: `url(${activeImg?.url})`,
                    backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
                    backgroundSize: '260%',
                  }}
                  className="pointer-events-none absolute h-36 w-36 rounded-full border-2 border-gold shadow-2xl bg-no-repeat"
                />
              )}

              <div className="absolute bottom-3 right-3 rounded-full bg-obsidian/70 px-3 py-1.5 text-[11px] font-medium text-alabaster backdrop-blur-md flex items-center gap-1.5">
                <ZoomIn className="h-3.5 w-3.5 text-gold" />
                <span className="md:hidden">{loupeActive ? 'Tap to close zoom' : 'Tap to zoom'}</span>
                <span className="hidden md:inline">Hover to zoom</span>
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => showImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`h-24 w-20 rounded-2xl overflow-hidden border-2 transition-all ${
                      activeImgIdx === idx ? 'border-plum scale-105' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-ink">
                {product.fabric} &bull; {product.color}
              </p>
              <h1 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-2">
                {product.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-plum">
                  {formatPrice(product.price, currency)}
                </span>
                <span className="text-lg line-through text-obsidian/45">
                  {formatPrice(product.mrp, currency)}
                </span>
                {off > 0 && (
                  <span className="rounded-full bg-plum px-3 py-1 text-xs font-bold text-gold">
                    {off}% OFF
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-emerald-800 font-medium">
                {product.inStock ? 'In Stock — Ready for 24h Dispatch or Custom Tailoring' : 'Currently Out of Stock'}
              </p>
            </div>

            <p className="text-base text-obsidian/80 leading-relaxed">{product.description}</p>

            <div className="rounded-2xl bg-white p-4 border border-plum/10 text-sm space-y-1.5">
              <p>
                <strong className="text-plum">Sleeve Cut:</strong> {product.sleeveCut}
              </p>
              <p>
                <strong className="text-plum">Embroidery / Finish:</strong> {product.embroidery}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-plum">
                  Select Abaya Size (Length in Inches)
                </span>
                <span className="text-xs text-obsidian/60">
                  {ABAYA_SIZES.find((s) => s.size === selectedSize)?.heightFt} (
                  {ABAYA_SIZES.find((s) => s.size === selectedSize)?.heightCm})
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {(product.sizes || ['52', '54', '56', '58', '60']).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    aria-label={`Select Size ${sz}`}
                    data-testid={`size-pill-${sz}`}
                    className={`min-h-[48px] rounded-2xl text-sm font-bold transition-all ${
                      selectedSize === sz
                        ? 'bg-plum text-gold shadow-md ring-2 ring-gold/50'
                        : 'border border-plum/20 bg-white text-obsidian hover:border-plum'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {product.customizable && (
              <div>
                <label
                  htmlFor="custom-notes"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-plum mb-2"
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold" />
                  Customisation as per your preference (Optional)
                </label>
                <input
                  id="custom-notes"
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g., Length 55 inches, nursing zip, or custom Sheila color"
                  aria-label="Custom length or color notes"
                  className="w-full min-h-[48px] rounded-2xl border border-plum/20 bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>
            )}

            <div className="hidden md:grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => addToCart(product, selectedSize, 1, customNotes)}
                aria-label="Add to Shopping Bag"
                data-testid="add-to-bag-btn"
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-plum text-sm font-semibold text-gold hover:bg-plum-deep transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                Add Size {selectedSize} to Bag
              </button>
              <a
                href={buildWhatsAppUrl(whatsappMsg)}
                target="_blank"
                rel="noreferrer"
                aria-label="1-Click Order on WhatsApp"
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-emerald-700 bg-emerald-50 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                1-Click WhatsApp (+91 9544204466)
              </a>
            </div>

            <section aria-label="Size, Fabric & Shipping Q&A" className="pt-4 border-t border-plum/15">
              <h2 className="font-editorial text-2xl font-semibold text-plum mb-3">
                Size, Fabric &amp; Shipping Q&amp;A
              </h2>

              <div className="mb-4 overflow-x-auto rounded-2xl border border-plum/15 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-plum/5 text-plum">
                    <tr>
                      <th className="px-3 py-2.5">Abaya Size</th>
                      <th className="px-3 py-2.5">Height (ft / cm)</th>
                      <th className="px-3 py-2.5">Garment Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-plum/10">
                    {ABAYA_SIZES.map((row) => (
                      <tr key={row.size}>
                        <td className="px-3 py-2 font-bold text-plum">{row.size}</td>
                        <td className="px-3 py-2">
                          {row.heightFt} ({row.heightCm})
                        </td>
                        <td className="px-3 py-2">{row.lengthIn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2">
                {(product.faqs || []).map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-plum/15 bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      aria-expanded={openFaq === idx}
                      className="flex w-full min-h-[48px] items-center justify-between px-4 py-3 text-left text-sm font-semibold text-plum"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          openFaq === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div
                      className={`px-4 pb-4 text-sm text-obsidian/80 leading-relaxed ${
                        openFaq === idx ? 'block' : 'hidden'
                      }`}
                    >
                      {faq.a}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className="md:hidden fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 z-30 border-t border-plum/15 bg-alabaster/95 backdrop-blur-md px-4 py-2.5 flex items-center gap-2">
        <a
          href={buildWhatsAppUrl(whatsappMsg)}
          target="_blank"
          rel="noreferrer"
          aria-label="1-Click Order on WhatsApp"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
        <button
          type="button"
          onClick={() => addToCart(product, selectedSize, 1, customNotes)}
          aria-label="Select Size and Add to Bag"
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-plum text-sm font-semibold text-gold shadow-lg"
        >
          <Check className="h-4 w-4" />
          Add Size {selectedSize} &bull; {formatPrice(product.price, currency)}
        </button>
      </div>
    </div>
  );
}

