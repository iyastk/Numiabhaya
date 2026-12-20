'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Wind,
  Sparkles,
  ClipboardList,
  SlidersHorizontal,
  Play,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/lib/constants';
import {
  COLOR_TAGS,
  WEAVE_OPTIONS,
  SHADOW_PATTERNS,
  SHADOW_INTENSITIES,
  ROOM_TABS,
} from '@/src/data/dressroom';
import { DRESSROOM_MODELS } from '@/src/data/dressroomModels';
import { EMBROIDERY_CRAFTS } from '@/src/data/embroideryLibrary';
import StudioGarmentStage from '@/components/dressroom/StudioGarmentStage';
import CustomizerDrawer from '@/components/dressroom/CustomizerDrawer';
import PlanDrawer from '@/components/dressroom/PlanDrawer';

const PLAN_STORAGE_KEY = 'noomi_dressroom_plan_v2';

export default function DressroomPage() {
  const { currency, products, addToCart } = useStore();

  const [activeWall, setActiveWall] = useState('abayas');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isFocused, setIsFocused] = useState(false);
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  const [justAddedToPlan, setJustAddedToPlan] = useState(false);
  const [planItems, setPlanItems] = useState([]);
  const [stitchPreviewing, setStitchPreviewing] = useState(false);

  const [layers, setLayers] = useState([]);
  const [panelFinishes, setPanelFinishes] = useState({
    Front: 'None',
    Back: 'None',
    'Left Sleeve': 'None',
    'Right Sleeve': 'None',
    'Hem / Border': 'None',
    'Inner Neck Tag / Label': 'None',
    'Matching Sheila Corner': 'None',
  });
  const [activeZone, setActiveZone] = useState('Front');
  const [showInnerTag, setShowInnerTag] = useState(true);
  const [tagSize, setTagSize] = useState('Standard 50 × 85 mm');

  const focusedIndex = DRESSROOM_MODELS.findIndex((m) => m.id === 'classic-aline');
  const [activeIdx, setActiveIdx] = useState(focusedIndex >= 0 ? focusedIndex : 0);
  const dragStartX = useRef(null);

  const [customState, setCustomState] = useState({
    modelId: DRESSROOM_MODELS[0].id,
    colorId: DRESSROOM_MODELS[0].defaultColorId,
    weaveId: DRESSROOM_MODELS[0].defaultWeaveId,
    sleeveStyle: DRESSROOM_MODELS[0].defaultSleeve,
    frontOpen: DRESSROOM_MODELS[0].defaultFront,
    pleatStyle: 'Knife',
    nursingZip: false,
    wuduCuff: false,
    sheilaIncluded: true,
    tieBelt: false,
    embroidery: DRESSROOM_MODELS[0].defaultEmbroidery,
    neckLabelText: 'NOOMI ABAYAS',
    size: '56',
    customFit: false,
    measureHeight: '',
    measureLength: '',
    measureBust: '',
    measureSleeve: '',
    notes: '',
    facingBack: false,
    cameraPreset: 'FRONT',
    windSway: false,
    shadowPattern: 'Arched Window',
    shadowIntensity: 'Medium',
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PLAN_STORAGE_KEY);
      if (raw) setPlanItems(JSON.parse(raw));
    } catch {
      // Ignore storage error
    }
  }, []);

  const persistPlan = (next) => {
    setPlanItems(next);
    try {
      window.localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const activeModel = DRESSROOM_MODELS[activeIdx] || DRESSROOM_MODELS[0];
  const activeWeave =
    WEAVE_OPTIONS.find((w) => w.id === customState.weaveId) || WEAVE_OPTIONS[0];
  const activeColor =
    COLOR_TAGS.find((c) => c.id === customState.colorId) || COLOR_TAGS[0];

  // Dynamic Pricing: base + weave + embellished zones/crafts + practical add-ons
  const uniqueZones = new Set(layers.map((l) => l.zone)).size;
  const craftAdd = layers.reduce((sum, l) => {
    const c = EMBROIDERY_CRAFTS.find((cr) => cr.id === l.craft);
    return sum + (c ? Math.round(c.addPrice * 0.5) : 250);
  }, 0);
  const addOnsPrice =
    (customState.nursingZip ? 250 : 0) +
    (customState.wuduCuff ? 150 : 0) +
    (customState.tieBelt ? 200 : 0);

  const totalPriceInr =
    activeModel.basePrice +
    activeWeave.addPrice +
    craftAdd +
    uniqueZones * 150 +
    addOnsPrice;

  const selectModelByIndex = (idx, enterFocus = true) => {
    const wrapped = (idx + DRESSROOM_MODELS.length) % DRESSROOM_MODELS.length;
    const m = DRESSROOM_MODELS[wrapped];
    setActiveIdx(wrapped);
    setJustAddedToPlan(false);
    setCustomState((prev) => ({
      ...prev,
      modelId: m.id,
      colorId: m.defaultColorId,
      weaveId: m.defaultWeaveId,
      sleeveStyle: m.defaultSleeve,
      frontOpen: m.defaultFront,
      embroidery: m.defaultEmbroidery,
      facingBack: false,
      cameraPreset: 'FRONT',
    }));
    if (enterFocus) {
      setActiveWall('abayas');
      setIsFocused(true);
    }
  };

  const handleApplyPreset = (preset) => {
    setCustomState((prev) => ({
      ...prev,
      colorId: preset.colorId,
      weaveId: preset.weaveId,
      frontOpen: preset.frontOpen,
      sleeveStyle: preset.sleeveStyle,
      embroidery: preset.embroidery,
      tieBelt: Boolean(preset.tieBelt),
    }));
    setJustAddedToPlan(false);
  };

  const handleAddToPlan = () => {
    const entry = {
      planId: `plan-${Date.now()}`,
      modelId: activeModel.id,
      modelName: activeModel.name,
      colorId: activeColor.id,
      colorName: activeColor.name,
      colorHex: activeColor.hex,
      weaveId: activeWeave.id,
      weaveName: activeWeave.name,
      sleeveStyle: customState.sleeveStyle,
      frontOpen: customState.frontOpen,
      pleatStyle: customState.pleatStyle,
      nursingZip: customState.nursingZip,
      wuduCuff: customState.wuduCuff,
      sheilaIncluded: customState.sheilaIncluded,
      tieBelt: customState.tieBelt,
      embroidery:
        layers.length > 0
          ? `${layers.length} custom placement(s)`
          : customState.embroidery,
      neckLabelText: customState.neckLabelText,
      showInnerTag,
      tagSize,
      layers,
      panelFinishes,
      size: customState.size,
      customFit: customState.customFit,
      measureHeight: customState.measureHeight,
      measureLength: customState.measureLength,
      measureBust: customState.measureBust,
      measureSleeve: customState.measureSleeve,
      notes: customState.notes,
      priceInr: totalPriceInr,
    };
    persistPlan([entry, ...planItems]);
    setJustAddedToPlan(true);
  };

  const buildCartProduct = (item) => {
    const catalogMatch = products.find((p) => p.id === item.modelId || p.slug === activeModel.slug);
    return {
      id: `${item.modelId}-${item.colorId}-${item.weaveId}`,
      slug: catalogMatch?.slug || activeModel.slug,
      name: `${item.modelName} (${item.colorName})`,
      price: item.priceInr,
      mrp: catalogMatch?.mrp || item.priceInr + 800,
      images: [{ url: activeModel.asset?.frontImage || '/images/abaya-plum-studio.jpg', alt: item.modelName }],
    };
  };

  const handleAddCurrentToBag = () => {
    const placementSummary = layers.map((l) => `${l.zone}:${l.name}`).join(', ');
    const notesSummary = [
      activeColor.name,
      activeWeave.name,
      `${customState.frontOpen} Front`,
      customState.sleeveStyle,
      placementSummary || (customState.embroidery !== 'None' ? customState.embroidery : null),
      customState.nursingZip ? 'Nursing Zip' : null,
      customState.wuduCuff ? 'Wudu Cuff' : null,
      customState.tieBelt ? 'Tie Belt' : null,
      showInnerTag ? `Tag:${customState.neckLabelText}` : null,
      customState.notes || null,
    ]
      .filter(Boolean)
      .join(' • ');

    addToCart(
      buildCartProduct({
        modelId: activeModel.id,
        modelName: activeModel.name,
        colorId: activeColor.id,
        colorName: activeColor.name,
        weaveId: activeWeave.id,
        priceInr: totalPriceInr,
      }),
      customState.size,
      1,
      notesSummary
    );
  };

  const handleEditPlanItem = (item) => {
    const idx = DRESSROOM_MODELS.findIndex((m) => m.id === item.modelId);
    if (idx >= 0) setActiveIdx(idx);
    setCustomState((prev) => ({
      ...prev,
      modelId: item.modelId,
      colorId: item.colorId,
      weaveId: item.weaveId,
      sleeveStyle: item.sleeveStyle,
      frontOpen: item.frontOpen,
      pleatStyle: item.pleatStyle || 'Knife',
      nursingZip: Boolean(item.nursingZip),
      wuduCuff: Boolean(item.wuduCuff),
      sheilaIncluded: item.sheilaIncluded !== false,
      tieBelt: Boolean(item.tieBelt),
      neckLabelText: item.neckLabelText || 'NOOMI ABAYAS',
      size: item.size || '56',
      customFit: Boolean(item.customFit),
      measureHeight: item.measureHeight || '',
      measureLength: item.measureLength || '',
      measureBust: item.measureBust || '',
      measureSleeve: item.measureSleeve || '',
      notes: item.notes || '',
    }));
    if (Array.isArray(item.layers)) setLayers(item.layers);
    if (item.panelFinishes) setPanelFinishes(item.panelFinishes);
    if (typeof item.showInnerTag === 'boolean') setShowInnerTag(item.showInnerTag);
    if (item.tagSize) setTagSize(item.tagSize);

    setIsPlanOpen(false);
    setIsFocused(true);
    setJustAddedToPlan(false);
  };

  const handlePointerDown = (e) => {
    if (isFocused || (activeWall !== 'abayas' && activeWall !== 'room')) return;
    dragStartX.current = e.clientX;
  };
  const handlePointerUp = (e) => {
    if (isFocused || (activeWall !== 'abayas' && activeWall !== 'room') || dragStartX.current === null) return;
    const diff = dragStartX.current - e.clientX;
    if (diff > 55) selectModelByIndex(activeIdx + 1, false);
    if (diff < -55) selectModelByIndex(activeIdx - 1, false);
    dragStartX.current = null;
  };

  const triggerStitchPreview = () => {
    setStitchPreviewing(true);
    setTimeout(() => setStitchPreviewing(false), 1600);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative h-[calc(100vh-108px)] min-h-[620px] w-full overflow-hidden bg-alabaster select-none"
    >
      <StudioGarmentStage
        activeWall={activeWall}
        isFocused={isFocused}
        focusedIndex={activeIdx}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onSelectModel={(idx) => selectModelByIndex(idx, true)}
        customState={customState}
        onSelectColor={(colorId) => {
          setCustomState((p) => ({ ...p, colorId }));
          setJustAddedToPlan(false);
        }}
        onSelectWeave={(weaveId) => {
          setCustomState((p) => ({ ...p, weaveId }));
          setJustAddedToPlan(false);
          setIsFocused(true);
        }}
        onSelectEmbroidery={(embroidery) => {
          setCustomState((p) => ({ ...p, embroidery }));
          setJustAddedToPlan(false);
          setIsFocused(true);
        }}
        layers={layers}
        showInnerTag={showInnerTag}
        tagSize={tagSize}
        stitchPreviewing={stitchPreviewing}
      />

      {/* Top-Left Mode Pill + Customize */}
      <div className="pointer-events-none fixed top-[116px] left-4 md:left-6 z-20 flex items-center gap-2">
        <div className="pointer-events-auto rounded-full bg-white/90 backdrop-blur-md border border-plum/15 px-3.5 py-2 shadow-sm flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-gold" />
          <span className="text-xs font-semibold text-plum">
            {isFocused ? 'Studio Focus' : 'Virtual Dressroom'}
          </span>
        </div>

        {!isFocused && (
          <button
            type="button"
            onClick={() => setIsFocused(true)}
            className="pointer-events-auto min-h-[38px] rounded-full bg-plum px-4 text-xs font-semibold text-gold shadow-md hover:bg-plum-deep inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Customize
          </button>
        )}
      </div>

      {/* Top-Right My Plan (N) */}
      <div className="fixed top-[116px] right-4 md:right-6 z-20">
        <button
          type="button"
          onClick={() => setIsPlanOpen(true)}
          aria-label="Open My Abaya Plan"
          className="min-h-[40px] rounded-full bg-white/95 backdrop-blur-md border border-gold/60 px-4 text-xs font-semibold text-plum shadow-md hover:bg-plum hover:text-gold transition-colors inline-flex items-center gap-2 tabular-nums"
        >
          <ClipboardList className="h-4 w-4 text-gold" />
          <span>My Plan ({planItems.length})</span>
        </button>
      </div>

      {/* Mode A: Focused Rack Title & Price */}
      {!isFocused && (activeWall === 'abayas' || activeWall === 'room') && (
        <div className="pointer-events-none fixed bottom-36 md:bottom-20 inset-x-0 z-20 flex flex-col items-center gap-2 px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-white/95 backdrop-blur-md border border-plum/15 px-4 py-2 shadow-lg">
            <button
              type="button"
              onClick={() => selectModelByIndex(activeIdx - 1, false)}
              aria-label="Previous Abaya on Rack"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsFocused(true)}
              className="text-center px-2"
            >
              <p className="font-editorial text-lg font-semibold text-plum leading-tight">
                {activeModel.name}
              </p>
              <p className="text-xs text-obsidian/70 tabular-nums">
                From {formatPrice(activeModel.basePrice, currency)} &bull; Tap to customize
              </p>
            </button>
            <button
              type="button"
              onClick={() => selectModelByIndex(activeIdx + 1, false)}
              aria-label="Next Abaya on Rack"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mode A: Bottom Room Wall Pill Navigation */}
      {!isFocused && (
        <nav
          aria-label="Dressroom Wall Navigation"
          className="fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-20 rounded-full bg-white/95 backdrop-blur-md border border-plum/15 p-1.5 shadow-xl flex items-center gap-1 max-w-[95vw] overflow-x-auto no-scrollbar"
        >
          {ROOM_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveWall(tab.id)}
              className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeWall === tab.id
                  ? 'bg-plum text-gold shadow-sm'
                  : 'text-obsidian/75 hover:text-plum'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      )}

      {/* Mode B: Mobile Quick Controls */}
      {isFocused && (
        <div className="flex md:hidden fixed top-[164px] left-4 z-20 items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setCustomState((p) => ({
                ...p,
                facingBack: !p.facingBack,
                cameraPreset: !p.facingBack ? 'BACK' : 'FRONT',
              }))
            }
            className="min-h-[36px] rounded-full bg-plum px-3.5 text-xs font-semibold text-gold shadow-md inline-flex items-center gap-1.5"
          >
            <RotateCw className="h-3.5 w-3.5" />
            {customState.facingBack ? 'BACK' : 'FRONT'}
          </button>
          <button
            type="button"
            onClick={() => setCustomState((p) => ({ ...p, windSway: !p.windSway }))}
            className={`min-h-[36px] rounded-full px-3 text-xs font-semibold shadow-md inline-flex items-center gap-1 border ${
              customState.windSway
                ? 'border-gold bg-gold text-plum'
                : 'border-plum/20 bg-white/95 text-plum'
            }`}
          >
            <Wind className="h-3.5 w-3.5" />
            Sway
          </button>
        </div>
      )}

      {/* Mode B: Desktop Studio Controls (FRONT/BACK/SLEEVE, Wind Sway, Stitch Preview, Studio Shadow) */}
      {isFocused && (
        <div className="hidden md:flex fixed bottom-5 left-6 z-20 flex-col gap-2 max-w-[600px]">
          <div className="flex flex-wrap items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-plum/15 px-3 py-1.5 shadow-lg">
            <button
              type="button"
              onClick={() => selectModelByIndex(activeIdx - 1, true)}
              aria-label="Previous Model"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {['FRONT', 'BACK', 'SLEEVE'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() =>
                  setCustomState((p) => ({
                    ...p,
                    cameraPreset: preset,
                    facingBack: preset === 'BACK',
                  }))
                }
                className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors ${
                  customState.cameraPreset === preset
                    ? 'bg-plum text-gold'
                    : 'bg-alabaster text-plum hover:bg-plum/10'
                }`}
              >
                {preset}
              </button>
            ))}

            <button
              type="button"
              onClick={() => selectModelByIndex(activeIdx + 1, true)}
              aria-label="Next Model"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCustomState((p) => ({ ...p, windSway: !p.windSway }))}
              className={`min-h-[34px] rounded-full px-3 text-xs font-semibold inline-flex items-center gap-1 border ${
                customState.windSway
                  ? 'border-gold bg-gold/20 text-plum'
                  : 'border-plum/20 text-obsidian/75'
              }`}
            >
              <Wind className="h-3.5 w-3.5" />
              Wind Sway
            </button>

            <button
              type="button"
              onClick={triggerStitchPreview}
              className="min-h-[34px] rounded-full border border-gold/60 bg-gold/15 px-3 text-xs font-semibold text-plum inline-flex items-center gap-1 hover:bg-gold/30"
            >
              <Play className="h-3 w-3 fill-current" />
              Play Stitch Preview
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-white/95 backdrop-blur-md border border-plum/15 px-3 py-2 shadow-lg text-[11px]">
            <span className="font-semibold text-plum mr-1">Shadow:</span>
            {SHADOW_PATTERNS.map((pat) => (
              <button
                key={pat}
                type="button"
                onClick={() => setCustomState((p) => ({ ...p, shadowPattern: pat }))}
                className={`rounded-full px-2.5 py-1 font-medium ${
                  customState.shadowPattern === pat
                    ? 'bg-plum text-gold'
                    : 'bg-alabaster text-obsidian/75 hover:bg-plum/10'
                }`}
              >
                {pat}
              </button>
            ))}
            <span className="mx-1 text-plum/30">|</span>
            {SHADOW_INTENSITIES.map((inten) => (
              <button
                key={inten.id}
                type="button"
                onClick={() => setCustomState((p) => ({ ...p, shadowIntensity: inten.id }))}
                className={`rounded-full px-2 py-1 font-medium ${
                  customState.shadowIntensity === inten.id
                    ? 'bg-gold text-plum'
                    : 'bg-alabaster text-obsidian/70'
                }`}
              >
                {inten.id}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mode B: Right-Side Floating Customizer + Canva 2D Studio */}
      <CustomizerDrawer
        isOpen={isFocused}
        onClose={() => setIsFocused(false)}
        customState={customState}
        setCustomState={(updater) => {
          setCustomState(updater);
          setJustAddedToPlan(false);
        }}
        onSelectModel={(idx) => selectModelByIndex(idx, true)}
        onApplyPreset={handleApplyPreset}
        layers={layers}
        setLayers={(next) => {
          setLayers(next);
          setJustAddedToPlan(false);
        }}
        panelFinishes={panelFinishes}
        setPanelFinishes={setPanelFinishes}
        activeZone={activeZone}
        setActiveZone={setActiveZone}
        showInnerTag={showInnerTag}
        setShowInnerTag={setShowInnerTag}
        tagSize={tagSize}
        setTagSize={setTagSize}
        currency={currency}
        totalPriceInr={totalPriceInr}
        justAddedToPlan={justAddedToPlan}
        onAddToPlan={handleAddToPlan}
        onOpenPlan={() => setIsPlanOpen(true)}
        onAddToBag={handleAddCurrentToBag}
      />

      {/* Multi-Design Abaya Plan Drawer */}
      <PlanDrawer
        isOpen={isPlanOpen}
        onClose={() => setIsPlanOpen(false)}
        planItems={planItems}
        currency={currency}
        onEditItem={handleEditPlanItem}
        onDuplicateItem={(item) =>
          persistPlan([{ ...item, planId: `plan-${Date.now()}` }, ...planItems])
        }
        onRemoveItem={(planId) =>
          persistPlan(planItems.filter((i) => i.planId !== planId))
        }
        onAddAllToBag={() => {
          planItems.forEach((item) => {
            addToCart(
              buildCartProduct(item),
              item.size || '56',
              1,
              `${item.colorName} • ${item.weaveName} • ${item.embroidery}`
            );
          });
          setIsPlanOpen(false);
        }}
      />
    </div>
  );
}
