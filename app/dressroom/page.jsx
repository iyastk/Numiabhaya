'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Wind,
  Sparkles,
  ClipboardList,
  SlidersHorizontal,
  Move3d,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/lib/constants';
import {
  DRESSROOM_MODELS,
  COLOR_TAGS,
  WEAVE_OPTIONS,
  EMBROIDERY_OPTIONS,
  SHADOW_PATTERNS,
  SHADOW_INTENSITIES,
  ROOM_TABS,
} from '@/src/data/dressroom';
import CustomizerDrawer from '@/components/dressroom/CustomizerDrawer';
import PlanDrawer from '@/components/dressroom/PlanDrawer';

const ShowroomScene = dynamic(() => import('@/components/dressroom/ShowroomScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-alabaster text-plum">
      <p className="font-editorial text-2xl tracking-widest animate-pulse">
        ENTERING NOOMI DRESSROOM...
      </p>
    </div>
  ),
});

const PLAN_STORAGE_KEY = 'noomi_dressroom_plan_v1';

export default function DressroomPage() {
  const { currency, products, addToCart } = useStore();

  const [activeWall, setActiveWall] = useState('abayas'); // 'room' | 'abayas' | 'weaves' | 'sheilas' | 'trims'
  const [isFocused, setIsFocused] = useState(false); // Mode A vs Mode B
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  const [justAddedToPlan, setJustAddedToPlan] = useState(false);
  const [planItems, setPlanItems] = useState([]);
  const dragStartX = useRef(null);
  const [sheetOpen, setSheetOpen] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(0);
  const sheetRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // The 3D camera keeps the garment framed above the mobile bottom sheet.
  useEffect(() => {
    const el = sheetRef.current;
    if (!isFocused || !el) return setSheetHeight(0);
    const ro = new ResizeObserver(() => setSheetHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFocused]);

  const [customState, setCustomState] = useState({
    modelId: DRESSROOM_MODELS[0].id,
    colorId: DRESSROOM_MODELS[0].defaultColorId,
    weaveId: DRESSROOM_MODELS[0].defaultWeaveId,
    sleeveStyle: DRESSROOM_MODELS[0].defaultSleeve,
    frontOpen: DRESSROOM_MODELS[0].defaultFront,
    nursingZip: false,
    sheilaIncluded: true,
    tieBelt: false,
    embroidery: DRESSROOM_MODELS[0].defaultEmbroidery,
    neckLabelText: 'NOOMI ABAYAS',
    motifUrl: '',
    size: '56',
    customFit: false,
    measureHeight: '',
    measureLength: '',
    measureBust: '',
    measureSleeve: '',
    notes: '',
    facingBack: false,
    windSway: false,
    shadowPattern: 'Arched Window',
    shadowIntensity: 'Medium',
  });

  // Load persisted Dressroom Plan from localStorage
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

  const activeModel = DRESSROOM_MODELS[focusedIndex] || DRESSROOM_MODELS[0];
  const activeWeave =
    WEAVE_OPTIONS.find((w) => w.id === customState.weaveId) || WEAVE_OPTIONS[0];
  const activeEmbroidery =
    EMBROIDERY_OPTIONS.find((e) => e.id === customState.embroidery) || EMBROIDERY_OPTIONS[0];
  const activeColor =
    COLOR_TAGS.find((c) => c.id === customState.colorId) || COLOR_TAGS[0];

  const insets = useMemo(() => {
    if (isFocused) {
      return isDesktop
        ? { top: 40, right: 420, bottom: 80 }
        : { top: 66, right: 0, bottom: sheetHeight };
    }
    return { top: 60, right: 0, bottom: isDesktop ? 150 : 140 };
  }, [isFocused, isDesktop, sheetHeight]);

  const totalPriceInr =
    activeModel.basePrice + activeWeave.addPrice + activeEmbroidery.addPrice;

  const selectModelByIndex = (idx, enterFocus = true) => {
    const wrapped = (idx + DRESSROOM_MODELS.length) % DRESSROOM_MODELS.length;
    const m = DRESSROOM_MODELS[wrapped];
    setFocusedIndex(wrapped);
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
    }));
    if (enterFocus) {
      setActiveWall('abayas');
      setIsFocused(true);
    }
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
      nursingZip: customState.nursingZip,
      sheilaIncluded: customState.sheilaIncluded,
      tieBelt: customState.tieBelt,
      embroidery: customState.embroidery,
      neckLabelText: customState.neckLabelText,
      motifUrl: customState.motifUrl,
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
    const model = DRESSROOM_MODELS.find((m) => m.id === item.modelId) || activeModel;
    const catalogMatch = products.find((p) => p.id === model.id || p.slug === model.slug);
    return {
      id: `${item.modelId}-${item.colorId}-${item.weaveId}`,
      slug: catalogMatch?.slug || model.slug,
      name: `${item.modelName} (${item.colorName})`,
      price: item.priceInr,
      mrp: catalogMatch?.mrp || item.priceInr + 800,
      images: [{ url: model.image, alt: item.modelName }],
    };
  };

  const handleAddCurrentToBag = () => {
    const notesSummary = [
      `${activeColor.name}`,
      `${activeWeave.name}`,
      `${customState.frontOpen} Front`,
      `${customState.sleeveStyle}`,
      customState.embroidery !== 'None' ? customState.embroidery : null,
      customState.nursingZip ? 'Nursing Zip' : null,
      customState.tieBelt ? 'Tie Belt' : null,
      customState.neckLabelText ? `Tag: ${customState.neckLabelText}` : null,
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
    if (idx >= 0) setFocusedIndex(idx);
    setCustomState((prev) => ({
      ...prev,
      modelId: item.modelId,
      colorId: item.colorId,
      weaveId: item.weaveId,
      sleeveStyle: item.sleeveStyle,
      frontOpen: item.frontOpen,
      nursingZip: Boolean(item.nursingZip),
      sheilaIncluded: item.sheilaIncluded !== false,
      tieBelt: Boolean(item.tieBelt),
      embroidery: item.embroidery,
      neckLabelText: item.neckLabelText || 'NOOMI ABAYAS',
      motifUrl: item.motifUrl || '',
      size: item.size || '56',
      customFit: Boolean(item.customFit),
      measureHeight: item.measureHeight || '',
      measureLength: item.measureLength || '',
      measureBust: item.measureBust || '',
      measureSleeve: item.measureSleeve || '',
      notes: item.notes || '',
    }));
    setIsPlanOpen(false);
    setIsFocused(true);
    setJustAddedToPlan(false);
  };

  // Horizontal rack swipe in Mode A
  const handlePointerDown = (e) => {
    if (isFocused || activeWall !== 'abayas') return;
    dragStartX.current = e.clientX;
  };
  const handlePointerUp = (e) => {
    if (isFocused || activeWall !== 'abayas' || dragStartX.current === null) return;
    const diff = dragStartX.current - e.clientX;
    if (diff > 55) selectModelByIndex(focusedIndex + 1, false);
    if (diff < -55) selectModelByIndex(focusedIndex - 1, false);
    dragStartX.current = null;
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative h-[calc(100dvh-92px-64px-env(safe-area-inset-bottom))] min-h-[420px] md:h-[calc(100dvh-108px)] md:min-h-[600px] w-full overflow-hidden bg-[#F6F2EC] select-none"
    >
      <h1 className="sr-only">Noomi 3D Dressroom</h1>
      {/* Full-Viewport 3D Showroom Canvas */}
      <ShowroomScene
        insets={insets}
        activeWall={activeWall}
        isFocused={isFocused}
        focusedIndex={focusedIndex}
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
      />

      {/* Top-Left Mode Indicator & Quick Customize Button */}
      <div className="pointer-events-none absolute top-3 left-3 md:left-6 z-20 flex items-center gap-2">
        <div className="hidden sm:flex rounded-full bg-white/90 backdrop-blur-md border border-plum/15 px-4 py-2 shadow-sm items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-gold" />
          <span className="text-xs font-semibold text-plum">
            {isFocused ? '3D Studio Focus' : 'Virtual 3D Showroom'}
          </span>
        </div>

        {!isFocused && (
          <button
            type="button"
            onClick={() => setIsFocused(true)}
            className="pointer-events-auto min-h-[44px] rounded-full bg-plum px-4 text-xs font-semibold text-gold shadow-md hover:bg-plum-deep inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Customize
          </button>
        )}
      </div>

      {/* Top-Right My Plan (N) Button */}
      <div className={`absolute top-3 right-3 z-20 ${isFocused ? 'md:right-[430px]' : 'md:right-6'}`}>
        <button
          type="button"
          onClick={() => setIsPlanOpen(true)}
          aria-label="Open My Abaya Plan"
          className="min-h-[44px] rounded-full bg-white/95 backdrop-blur-md border border-gold/60 px-4 text-xs font-semibold text-plum shadow-md hover:bg-plum hover:text-gold transition-colors inline-flex items-center gap-2 tabular-nums"
        >
          <ClipboardList className="h-4 w-4 text-gold" />
          <span>My Plan ({planItems.length})</span>
        </button>
      </div>

      {isFocused && (
        <p className="pointer-events-none absolute top-[64px] right-3 md:right-[430px] z-10 hidden sm:flex items-center gap-1.5 text-[11px] text-obsidian/60">
          <Move3d className="h-3.5 w-3.5" />
          Drag to rotate &bull; pinch or scroll to zoom
        </p>
      )}

      {/* Mode A: Focused Rack Title & Price + Left/Right Rack Navigation */}
      {!isFocused && (activeWall === 'abayas' || activeWall === 'room') && (
        <div className="pointer-events-none absolute bottom-[68px] md:bottom-20 inset-x-0 z-20 flex flex-col items-center gap-2 px-4">
          <div className="pointer-events-auto flex w-full max-w-sm items-center justify-between gap-2 rounded-full bg-white/90 backdrop-blur-md border border-plum/15 px-2 py-1.5 shadow-lg">
            <button
              type="button"
              onClick={() => selectModelByIndex(focusedIndex - 1, false)}
              aria-label="Previous Abaya on Rack"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsFocused(true)}
              className="min-w-0 text-center"
            >
              <p className="truncate font-editorial text-lg font-semibold text-plum leading-tight">
                {activeModel.name}
              </p>
              <p className="text-xs text-obsidian/70 tabular-nums">
                From {formatPrice(activeModel.basePrice, currency)} &bull; Tap to customize
              </p>
            </button>
            <button
              type="button"
              onClick={() => selectModelByIndex(focusedIndex + 1, false)}
              aria-label="Next Abaya on Rack"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mode A: Floating Bottom Pill Navigation Bar (Room | Abayas | Weaves | Sheilas | Trims) */}
      {!isFocused && (
        <nav
          aria-label="Dressroom Wall Navigation"
          className="absolute bottom-3 md:bottom-5 left-1/2 -translate-x-1/2 z-20 w-max rounded-full bg-white/95 backdrop-blur-md border border-plum/15 p-1.5 shadow-xl flex items-center gap-1 max-w-[95vw] overflow-x-auto no-scrollbar"
        >
          {ROOM_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveWall(tab.id)}
              className={`min-h-[40px] rounded-full px-3 sm:px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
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

      {/* Mode B: Mobile Quick Controls (FRONT/BACK & Wind Sway) */}
      {isFocused && (
        <div className="flex md:hidden absolute top-3 left-3 z-20 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCustomState((p) => ({ ...p, facingBack: !p.facingBack }))}
            className="min-h-[44px] rounded-full bg-plum px-3.5 text-xs font-semibold text-gold shadow-md inline-flex items-center gap-1.5"
          >
            <RotateCw className="h-3.5 w-3.5" />
            {customState.facingBack ? 'BACK' : 'FRONT'}
          </button>
          <button
            type="button"
            onClick={() => setCustomState((p) => ({ ...p, windSway: !p.windSway }))}
            className={`min-h-[44px] rounded-full px-3 text-xs font-semibold shadow-md inline-flex items-center gap-1 border ${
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

      {/* Mode B: Controls Directly Below Garment (FRONT/BACK, Arrows, Wind Sway, Studio Shadow) */}
      {isFocused && (
        <div className="hidden md:flex absolute bottom-5 left-6 z-20 flex-col items-start gap-2 max-w-[640px]">
          <div className="flex flex-wrap items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-plum/15 px-3 py-1.5 shadow-lg">
            <button
              type="button"
              onClick={() => selectModelByIndex(focusedIndex - 1, true)}
              aria-label="Previous Model"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCustomState((p) => ({ ...p, facingBack: !p.facingBack }))}
              className="min-h-[36px] rounded-full bg-plum px-4 text-xs font-semibold text-gold inline-flex items-center gap-1.5"
            >
              <RotateCw className="h-3.5 w-3.5" />
              {customState.facingBack ? 'BACK' : 'FRONT'}
            </button>

            <button
              type="button"
              onClick={() => selectModelByIndex(focusedIndex + 1, true)}
              aria-label="Next Model"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-plum/10 text-plum"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCustomState((p) => ({ ...p, windSway: !p.windSway }))}
              className={`min-h-[36px] rounded-full px-3 text-xs font-semibold inline-flex items-center gap-1.5 border ${
                customState.windSway
                  ? 'border-gold bg-gold/20 text-plum'
                  : 'border-plum/20 text-obsidian/75'
              }`}
            >
              <Wind className="h-3.5 w-3.5" />
              Wind Sway
            </button>
          </div>

          {/* Studio Shadow Backdrop Selector */}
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

      {/* Mode B: Right-Side Floating White Customization Drawer */}
      <CustomizerDrawer
        sheetRef={sheetRef}
        expanded={sheetOpen}
        onToggleExpanded={() => setSheetOpen((v) => !v)}
        isOpen={isFocused}
        onClose={() => setIsFocused(false)}
        customState={customState}
        setCustomState={(updater) => {
          setCustomState(updater);
          setJustAddedToPlan(false);
        }}
        onSelectModel={(idx) => selectModelByIndex(idx, true)}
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
          persistPlan([{ ...item, planId: `plan-${Date.now()}-copy` }, ...planItems])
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
