'use client';

import React, { useState } from 'react';
import {
  X,
  Check,
  ShoppingBag,
  MessageCircle,
  Ruler,
  Sparkles,
  Layers,
  Download,
} from 'lucide-react';
import { ABAYA_SIZES, formatPrice, buildWhatsAppUrl } from '@/lib/constants';
import {
  COLOR_TAGS,
  WEAVE_OPTIONS,
  SLEEVE_STYLES,
} from '@/src/data/dressroom';
import {
  DRESSROOM_MODELS,
  SILHOUETTE_CATEGORIES,
  PLEAT_STYLES,
  REGIONAL_PRESETS,
} from '@/src/data/dressroomModels';
import EmbroideryStudio2D from './EmbroideryStudio2D';
import { exportDesignSheetPng } from './DesignSheetExporter';

export default function CustomizerDrawer({
  isOpen,
  onClose,
  customState,
  setCustomState,
  onSelectModel,
  onApplyPreset,
  layers,
  setLayers,
  panelFinishes,
  setPanelFinishes,
  activeZone,
  setActiveZone,
  showInnerTag,
  setShowInnerTag,
  tagSize,
  setTagSize,
  currency,
  totalPriceInr,
  justAddedToPlan,
  onAddToPlan,
  onOpenPlan,
  onAddToBag,
}) {
  const [section, setSection] = useState('style'); // 'style' | 'embroidery' | 'size'

  if (!isOpen) return null;

  const activeModel =
    DRESSROOM_MODELS.find((m) => m.id === customState.modelId) || DRESSROOM_MODELS[0];
  const activeColor =
    COLOR_TAGS.find((c) => c.id === customState.colorId) || COLOR_TAGS[0];
  const activeWeave =
    WEAVE_OPTIONS.find((w) => w.id === customState.weaveId) || WEAVE_OPTIONS[0];
  const activeSizeInfo = ABAYA_SIZES.find((s) => s.size === customState.size);

  const waMessage = [
    `Assalamu Alaikum Noomi Abayas! Custom Dressroom Order:`,
    `• Model: ${activeModel.name} (${activeModel.category})`,
    `• Color: ${activeColor.name} | Weave: ${activeWeave.name} (${activeWeave.gsm})`,
    `• Front: ${customState.frontOpen} | Sleeve: ${customState.sleeveStyle}${
      activeModel.id === 'pleated' ? ` | Pleat: ${customState.pleatStyle}` : ''
    }`,
    `• Options: ${
      [
        customState.nursingZip ? 'Nursing Zip' : null,
        customState.wuduCuff ? 'Wudu Cuff' : null,
        customState.sheilaIncluded ? 'Matching Sheila' : null,
        customState.tieBelt ? 'Tie Belt' : null,
      ]
        .filter(Boolean)
        .join(', ') || 'Standard'
    }`,
    layers.length > 0
      ? `• 2D Embroidery Layers (${layers.length}): ${layers
          .map((l) => `${l.zone}: ${l.name} (${l.color})`)
          .join('; ')}`
      : `• Embroidery Finish: ${customState.embroidery}`,
    showInnerTag ? `• Inner Neck Tag: "${customState.neckLabelText}" (${tagSize})` : null,
    customState.customFit
      ? `• Custom Measurements: Height ${customState.measureHeight || '-'}, Length ${
          customState.measureLength || '-'
        }", Bust ${customState.measureBust || '-'}" , Sleeve ${customState.measureSleeve || '-'}"`
      : `• Size: ${customState.size} (${activeSizeInfo?.heightFt || ''})`,
    customState.notes ? `• Notes: ${customState.notes}` : null,
    `• Estimated Total: ${formatPrice(totalPriceInr, currency)}`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <aside
      aria-label="Dressroom Studio Customizer"
      className="fixed bottom-16 md:bottom-auto md:top-[116px] right-0 md:right-5 z-30 w-full md:w-[400px] max-h-[60vh] md:max-h-[calc(100vh-140px)] rounded-t-3xl md:rounded-3xl bg-white/95 backdrop-blur-md border border-plum/15 shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-plum/10">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
            {activeModel.category}
          </p>
          <h2 className="font-editorial text-xl font-semibold text-plum truncate">
            {activeModel.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Exit Focus Customizer"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Section Tabs */}
      <div className="grid grid-cols-3 gap-1 p-2 bg-alabaster/80 border-b border-plum/10">
        {[
          { id: 'style', label: 'Style & Fabric', icon: Layers },
          { id: 'embroidery', label: '2D Embroidery', icon: Sparkles },
          { id: 'size', label: 'Size & Fit', icon: Ruler },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`min-h-[38px] rounded-2xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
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

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {section === 'style' && (
          <>
            {/* Grouped 11 Silhouettes Dropdown */}
            <div>
              <label className="block font-semibold uppercase tracking-wider text-plum mb-1.5">
                Abaya Silhouette (11 Models)
              </label>
              <select
                value={customState.modelId}
                onChange={(e) => {
                  const idx = DRESSROOM_MODELS.findIndex((m) => m.id === e.target.value);
                  if (idx >= 0) onSelectModel(idx);
                }}
                aria-label="Abaya Silhouette"
                className="w-full min-h-[42px] rounded-xl border border-plum/20 bg-white px-3 text-xs font-medium text-obsidian"
              >
                {SILHOUETTE_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <optgroup key={cat} label={cat}>
                    {DRESSROOM_MODELS.filter((m) => m.category === cat).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — {formatPrice(m.basePrice, currency)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Regional / Finish-Led Quick Presets */}
            <div>
              <span className="block font-semibold uppercase tracking-wider text-plum mb-1.5">
                Regional &amp; Finish Presets
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {REGIONAL_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="rounded-xl border border-plum/15 bg-alabaster px-2.5 py-2 text-left hover:border-gold transition-colors"
                  >
                    <p className="font-semibold text-plum">{preset.label}</p>
                    <p className="text-[10px] text-obsidian/60 line-clamp-1">{preset.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Color Tags */}
            <div className="sm:hidden">
              <span className="block font-semibold uppercase tracking-wider text-plum mb-1.5">
                Fabric Color ({activeColor.name})
              </span>
              <div className="flex gap-2">
                {COLOR_TAGS.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => setCustomState((p) => ({ ...p, colorId: tag.id }))}
                    aria-label={`Select color ${tag.name}`}
                    className={`h-8 w-8 rounded-full border ${
                      customState.colorId === tag.id ? 'ring-2 ring-gold border-white scale-110' : 'border-plum/20'
                    }`}
                    style={{ backgroundColor: tag.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Pleat Style selector when Pleated Abaya is active */}
            {activeModel.id === 'pleated' && (
              <div>
                <span className="block font-semibold uppercase tracking-wider text-plum mb-1.5">
                  Pleat Style
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PLEAT_STYLES.map((pl) => (
                    <button
                      key={pl}
                      type="button"
                      onClick={() => setCustomState((p) => ({ ...p, pleatStyle: pl }))}
                      className={`py-2 rounded-xl font-semibold border ${
                        customState.pleatStyle === pl
                          ? 'bg-plum text-gold border-plum'
                          : 'bg-white text-obsidian border-plum/20'
                      }`}
                    >
                      {pl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Nidha Weave */}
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

            {/* Sleeve Style */}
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
                    className={`min-h-[34px] rounded-full px-3 font-medium border ${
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

            {/* Practical Add-Ons */}
            <div className="space-y-2 pt-1">
              <span className="block font-semibold uppercase tracking-wider text-plum">
                Practical Details
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setCustomState((p) => ({
                      ...p,
                      frontOpen: p.frontOpen === 'Open' ? 'Closed' : 'Open',
                    }))
                  }
                  className="min-h-[38px] rounded-xl border border-plum/20 px-3 font-semibold text-plum bg-alabaster"
                >
                  Front: {customState.frontOpen}
                </button>
                {[
                  { key: 'nursingZip', label: 'Nursing Zip (+₹250)' },
                  { key: 'wuduCuff', label: 'Wudu Cuff (+₹150)' },
                  { key: 'sheilaIncluded', label: 'Matching Sheila' },
                  { key: 'tieBelt', label: 'Tie Belt (+₹200)' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() =>
                      setCustomState((p) => ({ ...p, [opt.key]: !p[opt.key] }))
                    }
                    className={`min-h-[38px] rounded-xl border px-2.5 font-medium flex items-center justify-between text-[11px] ${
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

        {section === 'embroidery' && (
          <EmbroideryStudio2D
            layers={layers}
            setLayers={setLayers}
            panelFinishes={panelFinishes}
            setPanelFinishes={setPanelFinishes}
            activeZone={activeZone}
            setActiveZone={setActiveZone}
            neckLabelText={customState.neckLabelText}
            setNeckLabelText={(val) =>
              setCustomState((p) => ({ ...p, neckLabelText: val }))
            }
            showInnerTag={showInnerTag}
            setShowInnerTag={setShowInnerTag}
            tagSize={tagSize}
            setTagSize={setTagSize}
            fabricColorHex={activeColor.hex}
            onAfterChange={() => setCustomState((p) => ({ ...p }))}
          />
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
                    className={`min-h-[42px] rounded-xl font-bold transition-colors ${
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
              className={`w-full min-h-[40px] rounded-xl border px-3 font-semibold flex items-center justify-between ${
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
                  value={customState.measureHeight}
                  onChange={(e) =>
                    setCustomState((p) => ({ ...p, measureHeight: e.target.value }))
                  }
                  className="min-h-[38px] rounded-xl border border-plum/20 px-3 text-xs"
                />
                <input
                  placeholder="Length (inches)"
                  value={customState.measureLength}
                  onChange={(e) =>
                    setCustomState((p) => ({ ...p, measureLength: e.target.value }))
                  }
                  className="min-h-[38px] rounded-xl border border-plum/20 px-3 text-xs"
                />
                <input
                  placeholder="Bust (inches)"
                  value={customState.measureBust}
                  onChange={(e) =>
                    setCustomState((p) => ({ ...p, measureBust: e.target.value }))
                  }
                  className="min-h-[38px] rounded-xl border border-plum/20 px-3 text-xs"
                />
                <input
                  placeholder="Sleeve Length (in)"
                  value={customState.measureSleeve}
                  onChange={(e) =>
                    setCustomState((p) => ({ ...p, measureSleeve: e.target.value }))
                  }
                  className="min-h-[38px] rounded-xl border border-plum/20 px-3 text-xs"
                />
              </div>
            )}

            <textarea
              rows={2}
              placeholder="Tailoring notes (e.g. custom Sheila color, cuff width)"
              value={customState.notes}
              onChange={(e) => setCustomState((p) => ({ ...p, notes: e.target.value }))}
              className="w-full rounded-xl border border-plum/20 p-3 text-xs"
            />
          </>
        )}
      </div>

      {/* Footer Price, Plan, Export & Order Actions */}
      <div className="border-t border-plum/10 bg-white p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-obsidian/65">
            {activeColor.name} &bull; {activeWeave.name} &bull; {layers.length} motifs
          </span>
          <span className="text-lg font-bold text-plum tabular-nums">
            {formatPrice(totalPriceInr, currency)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {justAddedToPlan ? (
            <button
              type="button"
              onClick={onOpenPlan}
              className="min-h-[42px] rounded-full bg-emerald-700 text-xs font-semibold text-white flex items-center justify-center gap-1"
            >
              Added to Plan ✓ &bull; View
            </button>
          ) : (
            <button
              type="button"
              onClick={onAddToPlan}
              className="min-h-[42px] rounded-full bg-plum text-xs font-semibold text-gold hover:bg-plum-deep transition-colors"
            >
              Add to My Plan
            </button>
          )}

          <button
            type="button"
            onClick={onAddToBag}
            className="min-h-[42px] rounded-full border border-plum bg-alabaster text-xs font-semibold text-plum hover:bg-plum/5 flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Bag
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              exportDesignSheetPng({
                model: activeModel,
                color: activeColor,
                weave: activeWeave,
                customState: { ...customState, tagSize },
                layers,
                totalPriceInr,
                currency,
              })
            }
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-plum/20 text-[11px] font-semibold text-plum hover:bg-plum/5"
          >
            <Download className="h-3.5 w-3.5 text-gold" />
            Export Design Sheet
          </button>

          <a
            href={buildWhatsAppUrl(waMessage)}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-emerald-700/40 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp Order
          </a>
        </div>
      </div>
    </aside>
  );
}
