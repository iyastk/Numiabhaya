'use client';

import React, { useState } from 'react';
import {
  X,
  ChevronDown,
  Check,
  ShoppingBag,
  MessageCircle,
  Upload,
  Ruler,
  Sparkles,
  Layers,
} from 'lucide-react';
import { ABAYA_SIZES, formatPrice, buildWhatsAppUrl } from '@/lib/constants';
import {
  DRESSROOM_MODELS,
  COLOR_TAGS,
  WEAVE_OPTIONS,
  SLEEVE_STYLES,
  EMBROIDERY_OPTIONS,
} from '@/src/data/dressroom';

export default function CustomizerDrawer({
  isOpen,
  onClose,
  customState,
  setCustomState,
  onSelectModel,
  currency,
  totalPriceInr,
  justAddedToPlan,
  onAddToPlan,
  onOpenPlan,
  onAddToBag,
  sheetRef,
  expanded,
  onToggleExpanded,
}) {
  const [section, setSection] = useState('style'); // 'style' | 'pattern' | 'size'
  const [panelView, setPanelView] = useState('Front'); // 'Front' | 'Back' | 'Sleeves' | 'Inner Neck Tag'

  if (!isOpen) return null;

  const activeModel =
    DRESSROOM_MODELS.find((m) => m.id === customState.modelId) || DRESSROOM_MODELS[0];
  const activeColor =
    COLOR_TAGS.find((c) => c.id === customState.colorId) || COLOR_TAGS[0];
  const activeWeave =
    WEAVE_OPTIONS.find((w) => w.id === customState.weaveId) || WEAVE_OPTIONS[0];
  const activeSizeInfo = ABAYA_SIZES.find((s) => s.size === customState.size);

  const handleMotifUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomState((prev) => ({ ...prev, motifUrl: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const waMessage = [
    `Assalamu Alaikum Noomi Abayas! Custom Dressroom Order:`,
    `• Model: ${activeModel.name}`,
    `• Color: ${activeColor.name} | Weave: ${activeWeave.name} (${activeWeave.gsm})`,
    `• Front: ${customState.frontOpen} | Sleeve: ${customState.sleeveStyle}`,
    `• Options: ${[
      customState.nursingZip ? 'Nursing Zip' : null,
      customState.sheilaIncluded ? 'Matching Sheila' : null,
      customState.tieBelt ? 'Tie Belt' : null,
    ]
      .filter(Boolean)
      .join(', ') || 'Standard'}`,
    `• Embroidery: ${customState.embroidery}`,
    `• Neck Label: "${customState.neckLabelText || 'NOOMI ABAYAS'}"`,
    customState.customFit
      ? `• Custom Measurements: Height ${customState.measureHeight || '-'}, Length ${customState.measureLength || '-'}\", Bust ${customState.measureBust || '-'}\", Sleeve ${customState.measureSleeve || '-'}\"`
      : `• Size: ${customState.size} (${activeSizeInfo?.heightFt || ''})`,
    customState.notes ? `• Notes: ${customState.notes}` : null,
    `• Estimated Total: ${formatPrice(totalPriceInr, currency)}`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <aside
      aria-label="3D Abaya Customizer"
      ref={sheetRef}
      className={`absolute bottom-0 md:bottom-auto md:top-3 right-0 md:right-4 z-30 w-full md:w-[390px] max-h-[58%] [@media(max-height:700px)]:max-h-[66%] md:max-h-[calc(100%-24px)] rounded-t-3xl md:rounded-3xl bg-white/95 backdrop-blur-md border border-plum/15 shadow-2xl flex flex-col overflow-hidden ${expanded ? 'h-[58%] [@media(max-height:700px)]:h-[66%] md:h-auto' : ''}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-1.5 md:px-5 md:py-3.5 border-b border-plum/10">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-ink">
            Live 3D Customizer
          </p>
          <h2 className="font-editorial text-lg md:text-xl font-semibold text-plum truncate">
            {activeModel.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse options to see the abaya' : 'Show options'}
          className="ml-auto flex h-9 w-9 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-full hover:bg-plum/10 text-plum md:hidden"
        >
          <ChevronDown className={`h-5 w-5 transition-transform ${expanded ? '' : 'rotate-180'}`} />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Exit Focus Customizer"
          className="flex h-9 w-9 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Section Tabs */}
      <div className={`${expanded ? 'grid' : 'hidden md:grid'} shrink-0 grid-cols-3 gap-1 p-1.5 md:p-2 bg-alabaster/80 border-b border-plum/10`}>
        {[
          { id: 'style', label: 'Style & Fabric', icon: Layers },
          { id: 'pattern', label: 'Embroidery', icon: Sparkles },
          { id: 'size', label: 'Size & Fit', icon: Ruler },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`min-h-[36px] md:min-h-[40px] rounded-2xl text-[11px] font-semibold flex items-center justify-center gap-1 touch-manipulation transition active:scale-95 ${
              section === id
                ? 'bg-plum text-gold shadow-sm'
                : 'text-obsidian/75 hover:bg-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Scrollable Controls */}
      <div key={section} className={`${expanded ? 'block' : 'hidden md:block'} min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 text-xs`}>
        {section === 'style' && (
          <>
            <div>
              <label className="block font-semibold uppercase tracking-wider text-plum mb-1.5">
                Base Silhouette
              </label>
              <select
                value={customState.modelId}
                onChange={(e) => {
                  const idx = DRESSROOM_MODELS.findIndex((m) => m.id === e.target.value);
                  if (idx >= 0) onSelectModel(idx);
                }}
                aria-label="Base Model"
                className="w-full min-h-[44px] rounded-xl border border-plum/20 bg-white px-3 text-xs font-medium text-obsidian"
              >
                {DRESSROOM_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {formatPrice(m.basePrice, currency)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block font-semibold uppercase tracking-wider text-plum mb-1.5">
                Nidha Weave ({activeWeave.gsm})
              </span>
              <div className="grid grid-cols-2 gap-2">
                {WEAVE_OPTIONS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setCustomState((p) => ({ ...p, weaveId: w.id }))}
                    className={`rounded-xl p-2.5 text-left border transition-all ${
                      customState.weaveId === w.id
                        ? 'border-plum bg-plum text-alabaster'
                        : 'border-plum/15 bg-alabaster text-obsidian hover:border-plum/40'
                    }`}
                  >
                    <p className="font-semibold">{w.name}</p>
                    <p
                      className={`text-[10px] ${
                        customState.weaveId === w.id ? 'text-gold' : 'text-obsidian/60'
                      }`}
                    >
                      {w.addPrice > 0 ? `+${formatPrice(w.addPrice, currency)}` : 'Included'}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block font-semibold uppercase tracking-wider text-plum mb-1.5">
                Sleeve Style
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SLEEVE_STYLES.map((sl) => (
                  <button
                    key={sl}
                    type="button"
                    onClick={() => setCustomState((p) => ({ ...p, sleeveStyle: sl }))}
                    className={`min-h-[36px] rounded-full px-3 font-medium border ${
                      customState.sleeveStyle === sl
                        ? 'bg-plum text-gold border-plum'
                        : 'bg-white text-obsidian border-plum/20'
                    }`}
                  >
                    {sl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <span className="block font-semibold uppercase tracking-wider text-plum">
                Practical Options
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCustomState((p) => ({
                      ...p,
                      frontOpen: p.frontOpen === 'Open' ? 'Closed' : 'Open',
                    }))
                  }
                  className="min-h-[40px] rounded-xl border border-plum/20 px-3 font-semibold text-plum bg-alabaster"
                >
                  Front: {customState.frontOpen}
                </button>
                {[
                  { key: 'nursingZip', label: 'Nursing Zip' },
                  { key: 'sheilaIncluded', label: 'Matching Sheila' },
                  { key: 'tieBelt', label: 'Tie Belt' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() =>
                      setCustomState((p) => ({ ...p, [opt.key]: !p[opt.key] }))
                    }
                    className={`min-h-[40px] rounded-xl border px-3 font-medium flex items-center justify-between ${
                      customState[opt.key]
                        ? 'border-gold bg-gold/15 text-plum font-semibold'
                        : 'border-plum/15 bg-white text-obsidian/70'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {customState[opt.key] && <Check className="h-3.5 w-3.5 text-plum" />}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {section === 'pattern' && (
          <>
            {/* Interactive Flat 2D-to-3D Garment Panel Preview */}
            <div className="rounded-2xl bg-alabaster p-3 border border-plum/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold uppercase tracking-wider text-plum">
                  2D-to-3D Panel Mapper
                </span>
                <span className="text-[10px] text-obsidian/60">{panelView}</span>
              </div>
              <div className="flex gap-1">
                {['Front', 'Back', 'Sleeves', 'Inner Neck Tag'].map((pv) => (
                  <button
                    key={pv}
                    type="button"
                    onClick={() => {
                      setPanelView(pv);
                      setCustomState((p) => ({ ...p, facingBack: pv === 'Back' }));
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-semibold ${
                      panelView === pv
                        ? 'bg-plum text-gold'
                        : 'bg-white text-obsidian/70 border border-plum/10'
                    }`}
                  >
                    {pv}
                  </button>
                ))}
              </div>
              <div className="h-24 rounded-xl bg-white border border-plum/10 flex items-center justify-center p-3 text-center">
                {panelView === 'Inner Neck Tag' ? (
                  <div className="border-2 border-gold px-4 py-2 bg-[#F7F2E9]">
                    <p className="font-editorial text-sm font-bold tracking-widest text-plum">
                      {(customState.neckLabelText || 'NOOMI ABAYAS').toUpperCase()}
                    </p>
                    <p className="text-[9px] text-obsidian/60 tracking-widest">CHEMMAD BESPOKE</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div
                      className="h-14 w-10 rounded-t-lg border border-gold/60"
                      style={{ backgroundColor: activeColor.hex }}
                    />
                    <div className="text-left">
                      <p className="font-semibold text-plum">{panelView} View Active</p>
                      <p className="text-[11px] text-obsidian/65">
                        {customState.embroidery} &bull; {customState.sleeveStyle}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <span className="block font-semibold uppercase tracking-wider text-plum mb-1.5">
                Embroidery &amp; Detail Placement
              </span>
              <div className="space-y-1.5">
                {EMBROIDERY_OPTIONS.map((emb) => (
                  <button
                    key={emb.id}
                    type="button"
                    onClick={() => setCustomState((p) => ({ ...p, embroidery: emb.id }))}
                    className={`w-full rounded-xl p-2.5 text-left border flex items-center justify-between ${
                      customState.embroidery === emb.id
                        ? 'border-plum bg-plum text-alabaster'
                        : 'border-plum/15 bg-white text-obsidian'
                    }`}
                  >
                    <div>
                      <p className="font-semibold">{emb.label}</p>
                      <p
                        className={`text-[10px] ${
                          customState.embroidery === emb.id ? 'text-alabaster/75' : 'text-obsidian/60'
                        }`}
                      >
                        {emb.desc}
                      </p>
                    </div>
                    <span className={`shrink-0 pl-2 font-semibold tabular-nums ${customState.embroidery === emb.id ? 'text-gold' : 'text-gold-ink'}`}>
                      {emb.addPrice > 0 ? `+${formatPrice(emb.addPrice, currency)}` : 'Free'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="neck-label-input"
                className="block font-semibold uppercase tracking-wider text-plum mb-1"
              >
                Inner Woven Neck Label Text
              </label>
              <input
                id="neck-label-input"
                type="text"
                maxLength={22}
                value={customState.neckLabelText}
                onChange={(e) =>
                  setCustomState((p) => ({ ...p, neckLabelText: e.target.value }))
                }
                placeholder="e.g. FATIMA BRIDE / EID 2026"
                className="w-full min-h-[42px] rounded-xl border border-plum/20 px-3 text-xs"
              />
            </div>

            <div>
              <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-plum/30 bg-alabaster text-xs font-semibold text-plum hover:border-gold">
                <Upload className="h-4 w-4 text-gold" />
                {customState.motifUrl ? 'Replace Custom Motif Image' : 'Upload Custom Motif / Reference'}
                <input type="file" accept="image/*" onChange={handleMotifUpload} className="hidden" />
              </label>
            </div>
          </>
        )}

        {section === 'size' && (
          <>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold uppercase tracking-wider text-plum">
                  Length Size (52–60)
                </span>
                <span className="text-[11px] text-obsidian/65">
                  {activeSizeInfo?.heightFt} ({activeSizeInfo?.heightCm})
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {ABAYA_SIZES.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    onClick={() => setCustomState((p) => ({ ...p, size: s.size }))}
                    className={`min-h-[44px] rounded-xl font-bold transition-colors ${
                      customState.size === s.size
                        ? 'bg-plum text-gold'
                        : 'border border-plum/20 bg-white text-obsidian'
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCustomState((p) => ({ ...p, customFit: !p.customFit }))}
              className={`w-full min-h-[42px] rounded-xl border px-3 font-semibold flex items-center justify-between ${
                customState.customFit
                  ? 'border-gold bg-gold/15 text-plum'
                  : 'border-plum/20 bg-alabaster text-obsidian'
              }`}
            >
              <span>Custom Fit Measurements</span>
              <span>{customState.customFit ? 'Enabled ✓' : 'Off'}</span>
            </button>

            {customState.customFit && (
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Height (e.g. 5'4)"
                  aria-label="Height"
                  value={customState.measureHeight}
                  onChange={(e) =>
                    setCustomState((p) => ({ ...p, measureHeight: e.target.value }))
                  }
                  className="min-h-[40px] rounded-xl border border-plum/20 px-3 text-xs"
                />
                <input
                  placeholder="Length (inches)"
                  aria-label="Length"
                  value={customState.measureLength}
                  onChange={(e) =>
                    setCustomState((p) => ({ ...p, measureLength: e.target.value }))
                  }
                  className="min-h-[40px] rounded-xl border border-plum/20 px-3 text-xs"
                />
                <input
                  placeholder="Bust (inches)"
                  aria-label="Bust"
                  value={customState.measureBust}
                  onChange={(e) =>
                    setCustomState((p) => ({ ...p, measureBust: e.target.value }))
                  }
                  className="min-h-[40px] rounded-xl border border-plum/20 px-3 text-xs"
                />
                <input
                  placeholder="Sleeve Length (in)"
                  aria-label="Sleeve Length"
                  value={customState.measureSleeve}
                  onChange={(e) =>
                    setCustomState((p) => ({ ...p, measureSleeve: e.target.value }))
                  }
                  className="min-h-[40px] rounded-xl border border-plum/20 px-3 text-xs"
                />
              </div>
            )}

            <textarea
              rows={2}
              placeholder="Tailoring notes (e.g. matching Sheila color, cuff width)"
                  aria-label="Tailoring notes"
              value={customState.notes}
              onChange={(e) => setCustomState((p) => ({ ...p, notes: e.target.value }))}
              className="w-full rounded-xl border border-plum/20 p-3 text-xs"
            />
          </>
        )}
      </div>

      {/* Footer Price, Plan & Order Actions */}
      <div className="shrink-0 border-t border-plum/10 bg-white px-3 py-2 md:p-4 space-y-1.5 md:space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] md:text-xs text-obsidian/65">
            {activeColor.name} &bull; {activeWeave.name}
          </span>
          <span className="text-base md:text-lg font-bold text-plum tabular-nums shrink-0">
            {formatPrice(totalPriceInr, currency)}
          </span>
        </div>

        <div className="flex items-center gap-2 md:grid md:grid-cols-2">
          {justAddedToPlan ? (
            <button
              type="button"
              onClick={onOpenPlan}
              className="flex-1 min-h-[40px] md:min-h-[44px] rounded-full bg-emerald-700 px-3 text-xs font-semibold text-white flex items-center justify-center gap-1.5"
            >
              Added ✓ &bull; View Plan
            </button>
          ) : (
            <button
              type="button"
              onClick={onAddToPlan}
              className="flex-1 min-h-[40px] md:min-h-[44px] rounded-full bg-plum px-3 text-xs font-semibold text-gold hover:bg-plum-deep transition-colors"
            >
              Add to My Plan
            </button>
          )}

          <button
            type="button"
            onClick={onAddToBag}
            className="flex-1 min-h-[40px] md:min-h-[44px] rounded-full border border-plum bg-alabaster px-3 text-xs font-semibold text-plum hover:bg-plum/5 flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Bag
          </button>

          <a
            href={buildWhatsAppUrl(waMessage)}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp Custom Order"
            title="WhatsApp Custom Order (+91 9544204466)"
            className="flex md:hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-700/40 text-emerald-800 hover:bg-emerald-50"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>

        <a
          href={buildWhatsAppUrl(waMessage)}
          target="_blank"
          rel="noreferrer"
          className="hidden md:flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full border border-emerald-700/40 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          WhatsApp Custom Order (+91 9544204466)
        </a>
      </div>
    </aside>
  );
}

