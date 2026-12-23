'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Gift, Check, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function ScratchCardWidget() {
  const { coupons, saveToWallet, applyCouponCode, bagSubtotal, setIsBagOpen } = useStore();
  const canvasRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [saved, setSaved] = useState(false);
  const isDrawing = useRef(false);
  const strokes = useRef(0);

  const pool = coupons.filter((c) => c.active && c.inScratchPool);
  const selectedCoupon = pool[0] || null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed || !selectedCoupon) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const w = canvas.width;
    const h = canvas.height;

    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#DEC288');
    grad.addColorStop(0.5, '#C5A059');
    grad.addColorStop(1, '#9E7B36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(46, 17, 30, 0.82)';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH GOLD FOIL TO REVEAL', w / 2, h / 2 - 6);
    ctx.font = '500 11px sans-serif';
    ctx.fillText('NOOMI ATELIER PRIVILEGE', w / 2, h / 2 + 16);
  }, [revealed, selectedCoupon?.code]);

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Reading pixels is costly, so only measure progress every few moves.
    if (++strokes.current % 6) return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    for (let i = 3; i < pixels.length; i += 16) {
      if (pixels[i] === 0) cleared++;
    }
    if (cleared / (pixels.length / 16) > 0.38) {
      setRevealed(true);
    }
  };

  if (!selectedCoupon) return null;

  const handleApplyAndSave = () => {
    saveToWallet(selectedCoupon);
    if (bagSubtotal >= selectedCoupon.minSpend) {
      applyCouponCode(selectedCoupon.code, bagSubtotal);
    }
    setSaved(true);
  };

  return (
    <section className="py-12 md:py-16 bg-white border-y border-plum/10">
      <div className="mx-auto max-w-4xl px-4 md:px-8">
        <div className="rounded-3xl bg-plum p-6 md:p-10 text-alabaster shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
              <Gift className="h-3.5 w-3.5" />
              Atelier Privilege
            </span>
            <h2 className="font-editorial text-3xl md:text-4xl font-semibold mt-3">
              Scratch &amp; Unlock Your Private Code
            </h2>
            <p className="mt-2 text-sm text-alabaster/80 leading-relaxed">
              Every visitor receives a complimentary Noomi Abayas privilege code. Scratch the gold
              foil card and save it directly to your account wallet.
            </p>
            {!revealed && (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="mt-4 text-xs underline decoration-gold underline-offset-4 text-gold"
              >
                Tap to instant-reveal (Accessibility)
              </button>
            )}
          </div>

          <div className="relative h-48 w-full rounded-2xl overflow-hidden bg-alabaster text-plum border-2 border-gold shadow-inner flex flex-col items-center justify-center p-5 text-center">
            <Sparkles className="h-5 w-5 text-gold mb-1" />
            <p className="text-xs uppercase tracking-widest text-obsidian/60 font-semibold">
              {selectedCoupon.label}
            </p>
            <p className="font-editorial text-3xl font-bold tracking-wider text-plum mt-1">
              {selectedCoupon.code}
            </p>
            <p className="text-xs text-obsidian/65 mt-1">
              {selectedCoupon.type === 'percent'
                ? `${selectedCoupon.value}% OFF`
                : `₹${selectedCoupon.value} OFF`}{' '}
              • Min spend ₹{selectedCoupon.minSpend}
            </p>

            {revealed && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={handleApplyAndSave}
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full bg-plum px-5 text-xs font-semibold text-gold hover:bg-plum-deep"
                >
                  {saved ? <Check className="h-4 w-4" /> : null}
                  {saved ? 'Saved to Wallet!' : 'Apply & Save to Account'}
                </button>
                {saved && bagSubtotal > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(true)}
                    className="min-h-[48px] rounded-full border border-plum/30 px-4 text-xs font-semibold text-plum"
                  >
                    View Bag
                  </button>
                )}
              </div>
            )}

            {!revealed && (
              <canvas
                ref={canvasRef}
                width={360}
                height={192}
                style={{ touchAction: 'none' }}
                onPointerDown={(e) => {
                  isDrawing.current = true;
                  scratchAt(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (isDrawing.current) scratchAt(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  isDrawing.current = false;
                }}
                onPointerCancel={() => {
                  isDrawing.current = false;
                }}
                className="absolute inset-0 z-10 h-full w-full cursor-crosshair"
                aria-label="Scratch off gold foil to reveal promo code"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

