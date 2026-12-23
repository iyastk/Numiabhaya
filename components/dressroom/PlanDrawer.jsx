'use client';

import React from 'react';
import { X, Copy, Trash2, Pencil, ShoppingBag, MessageCircle, Sparkles } from 'lucide-react';
import { formatPrice, buildWhatsAppUrl } from '@/lib/constants';
import useOverlay from '@/components/useOverlay';

export default function PlanDrawer({
  isOpen,
  onClose,
  planItems,
  currency,
  onEditItem,
  onDuplicateItem,
  onRemoveItem,
  onAddAllToBag,
}) {
  const panelRef = useOverlay(isOpen, onClose);
  if (!isOpen) return null;

  const totalPlanInr = planItems.reduce((sum, item) => sum + (item.priceInr || 0), 0);

  const planWaMessage =
    planItems.length === 0
      ? ''
      : [
          'Assalamu Alaikum Noomi Abayas! Here is my Dressroom Abaya Plan:',
          ...planItems.map(
            (item, idx) =>
              `${idx + 1}. ${item.modelName} — ${item.colorName}, ${item.weaveName}, ${item.frontOpen}, ${item.sleeveStyle} sleeve, Embroidery: ${item.embroidery}, Size: ${item.size}${item.neckLabelText ? `, Tag: "${item.neckLabelText}"` : ''} (${formatPrice(item.priceInr, currency)})`
          ),
          `Total Plan Value: ${formatPrice(totalPlanInr, currency)}`,
        ].join('\n');

  return (
    <div
      className="anim-fade fixed inset-0 z-50 flex justify-end bg-obsidian/55 backdrop-blur-sm"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="My Abaya Plan"
        tabIndex={-1}
        className="anim-drawer flex h-full w-full max-w-md flex-col bg-alabaster text-obsidian shadow-2xl">
        <div className="flex items-center justify-between border-b border-plum/10 px-5 py-4 bg-white">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-ink">
              Multi-Design Comparison
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-plum">
              My Abaya Plan ({planItems.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Abaya Plan Drawer"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {planItems.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <Sparkles className="h-10 w-10 text-gold mx-auto" />
              <p className="font-editorial text-2xl text-plum">Your Plan is empty</p>
              <p className="text-xs text-obsidian/65 max-w-xs mx-auto">
                Customize an abaya on the 3D rack and click &ldquo;Add to My Plan&rdquo; to compare
                bridal, Eid, or sister matching sets.
              </p>
            </div>
          ) : (
            planItems.map((item) => (
              <div
                key={item.planId}
                className="rounded-2xl bg-white p-4 border border-plum/10 space-y-3 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="h-11 w-11 rounded-xl border border-gold/50 shrink-0"
                    style={{ backgroundColor: item.colorHex }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-editorial text-lg font-semibold text-plum truncate">
                      {item.modelName}
                    </p>
                    <p className="text-xs text-obsidian/70">
                      {item.colorName} &bull; {item.weaveName} &bull; Size {item.size}
                    </p>
                    <p className="text-[11px] text-obsidian/60 mt-0.5">
                      {item.frontOpen} Front &bull; {item.sleeveStyle} &bull; {item.embroidery}
                    </p>
                    {item.notes && (
                      <p className="text-[11px] text-plum italic mt-1">Note: {item.notes}</p>
                    )}
                  </div>
                  <span className="text-sm font-bold text-plum tabular-nums">
                    {formatPrice(item.priceInr, currency)}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-plum/10">
                  <button
                    type="button"
                    onClick={() => onEditItem(item)}
                    className="flex-1 min-h-[38px] rounded-full bg-plum/10 text-xs font-semibold text-plum hover:bg-plum hover:text-gold transition-colors inline-flex items-center justify-center gap-1"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit in Dressroom
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateItem(item)}
                    aria-label="Duplicate design"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-plum/20 text-plum hover:bg-plum/5"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.planId)}
                    aria-label="Remove design"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {planItems.length > 0 && (
          <div className="border-t border-plum/10 bg-white p-4 space-y-2.5 pb-safe">
            <div className="flex justify-between text-sm font-bold text-plum">
              <span>Plan Total ({planItems.length} designs)</span>
              <span className="tabular-nums">{formatPrice(totalPlanInr, currency)}</span>
            </div>

            <button
              type="button"
              onClick={onAddAllToBag}
              className="min-h-[46px] w-full rounded-full bg-plum text-xs font-semibold text-gold hover:bg-plum-deep flex items-center justify-center gap-2"
            >
              <ShoppingBag className="h-4 w-4" />
              Add All to Bag
            </button>

            <a
              href={buildWhatsAppUrl(planWaMessage)}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4" />
              Order Entire Plan on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

