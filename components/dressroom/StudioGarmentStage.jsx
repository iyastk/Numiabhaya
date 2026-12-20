'use client';

import React, { useState } from 'react';
import {
  COLOR_TAGS,
  WEAVE_OPTIONS,
  SHEILA_TONES,
  TRIMS_CARDS,
  SHADOW_INTENSITIES,
} from '@/src/data/dressroom';
import {
  DRESSROOM_MODELS,
  SILHOUETTE_CATEGORIES,
} from '@/src/data/dressroomModels';

function StudioShadowOverlay({ pattern, intensity }) {
  if (!pattern || pattern === 'None') return null;
  const opacity = SHADOW_INTENSITIES.find((s) => s.id === intensity)?.opacity ?? 0.26;

  return (
    <div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500"
    >
      {pattern === 'Arched Window' && (
        <svg viewBox="0 0 800 600" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <mask id="arch-mask">
              <rect width="800" height="600" fill="white" />
              <path d="M250 540 L250 230 A150 150 0 0 1 550 230 L550 540 Z" fill="black" />
              <rect x="394" y="80" width="12" height="460" fill="white" />
              <rect x="250" y="275" width="300" height="12" fill="white" />
            </mask>
          </defs>
          <rect width="800" height="600" fill="#1E0A13" mask="url(#arch-mask)" filter="blur(8px)" />
        </svg>
      )}

      {pattern === 'Sash' && (
        <svg viewBox="0 0 800 600" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <mask id="sash-mask">
              <rect width="800" height="600" fill="white" />
              <rect x="160" y="70" width="210" height="210" fill="black" />
              <rect x="430" y="70" width="210" height="210" fill="black" />
              <rect x="160" y="310" width="210" height="210" fill="black" />
              <rect x="430" y="310" width="210" height="210" fill="black" />
            </mask>
          </defs>
          <rect width="800" height="600" fill="#1E0A13" mask="url(#sash-mask)" filter="blur(7px)" />
        </svg>
      )}

      {pattern === 'Blind' && (
        <div
          className="h-full w-full blur-[3px]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, rgba(30,10,19,0.72) 0px, rgba(30,10,19,0.72) 16px, transparent 16px, transparent 42px)',
          }}
        />
      )}

      {pattern === 'Palm' && (
        <svg viewBox="0 0 800 600" preserveAspectRatio="none" className="h-full w-full">
          <g fill="#1E0A13" filter="blur(8px)" transform="translate(650, 90) rotate(-25)">
            {[-4, -2, 0, 2, 4].map((i) => (
              <ellipse
                key={i}
                cx={i * 46}
                cy={150 + Math.abs(i) * 24}
                rx="18"
                ry="190"
                transform={`rotate(${i * 9} ${i * 46} 150)`}
              />
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}

function PhotorealisticGarmentCard({
  model,
  color,
  weave,
  isFocused,
  isCurrent,
  offset,
  facingBack,
  cameraPreset,
  windSway,
  stitchPreviewing,
  layers,
  showInnerTag,
  neckLabelText,
  tagSize,
  onClick,
}) {
  const asset = model.asset || {};
  const imgSrc = facingBack ? asset.backImage || asset.frontImage : asset.frontImage;
  const bounds = asset.embroideryBounds || {
    top: '12%',
    left: '20%',
    width: '60%',
    height: '78%',
  };

  // Smooth 3D perspective transforms along the rack
  const rotateY = isFocused
    ? facingBack
      ? 180
      : cameraPreset === 'SLEEVE'
      ? -18
      : 0
    : isCurrent
    ? 0
    : offset < 0
    ? 65
    : -65;

  const translateX = isFocused ? 0 : offset * 175;
  const translateZ = isFocused ? 40 : isCurrent ? 0 : -110 - Math.abs(offset) * 35;
  const scale = isFocused
    ? cameraPreset === 'SLEEVE'
      ? 1.18
      : 1.05
    : isCurrent
    ? 0.94
    : 0.78;
  const opacity = isFocused ? 1 : isCurrent ? 1 : Math.max(0.45, 0.85 - Math.abs(offset) * 0.16);

  // Filter which 2D embroidery layers show on Front vs Back
  const visibleLayers = (layers || []).filter((l) => {
    if (facingBack) {
      return l.zone === 'Back' || l.zone === 'Hem / Border';
    }
    return (
      l.zone === 'Front' ||
      l.zone === 'Left Sleeve' ||
      l.zone === 'Right Sleeve' ||
      l.zone === 'Hem / Border' ||
      l.zone === 'Sheila Corner'
    );
  });

  const maskStyle = asset.maskImage
    ? {
        WebkitMaskImage: `url(${asset.maskImage})`,
        maskImage: `url(${asset.maskImage})`,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }
    : {};

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      aria-label={`Inspect ${model.name}`}
      style={{
        transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
        opacity,
        zIndex: isCurrent || isFocused ? 20 : 10 - Math.abs(offset),
        transformStyle: 'preserve-3d',
      }}
      className={`absolute top-6 flex flex-col items-center cursor-pointer transition-all duration-500 ease-out ${
        windSway ? 'animate-[sway_4s_ease-in-out_infinite]' : ''
      }`}
    >
      {/* Brushed Champagne-Gold Hook + Warm Oak Wooden Hanger */}
      <div className="relative flex flex-col items-center -mb-2 z-10 pointer-events-none">
        <div className="h-5 w-3 rounded-t-full border-2 border-[#C9A45C] border-b-0" />
        <div className="h-3 w-28 sm:w-32 rounded-full bg-gradient-to-b from-[#B3885E] to-[#8A623C] shadow-md border border-[#7A5432]/40" />
      </div>

      {/* Photorealistic Studio Garment Frame */}
      <div
        className={`relative w-[220px] sm:w-[270px] aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_24px_44px_-14px_rgba(30,10,19,0.38)] bg-[#F2ECE3] border border-plum/10 ${
          stitchPreviewing ? 'animate-pulse ring-2 ring-gold' : ''
        }`}
        style={maskStyle}
      >
        {/* Base Studio Garment Photo (preserves real folds, seams, and Nidha drape) */}
        <img
          src={imgSrc}
          alt={model.name}
          style={{
            filter: weave.cssFilter,
            transform: facingBack ? 'scaleX(-1)' : 'none',
          }}
          className="h-full w-full object-cover object-top transition-all duration-300"
        />

        {/* Preserve-Folds Color Recoloring Layer (multiply + subtle soft-light) */}
        <div
          aria-hidden="true"
          style={{
            backgroundColor: color.hex,
            mixBlendMode: 'multiply',
            opacity: color.id === 'ivory' ? 0.12 : 0.42,
          }}
          className="pointer-events-none absolute inset-0 transition-colors duration-300"
        />
        <div
          aria-hidden="true"
          style={{
            backgroundColor: color.hex,
            mixBlendMode: 'soft-light',
            opacity: 0.22,
          }}
          className="pointer-events-none absolute inset-0 transition-colors duration-300"
        />

        {/* Weave Sheen Highlight Layer */}
        <div
          aria-hidden="true"
          style={{
            opacity: weave.sheenOpacity,
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.65) 0%, transparent 45%, rgba(255,255,255,0.28) 75%, transparent 100%)',
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />

        {/* Clipped 2D Embroidery & Motif Overlay Inside Garment Bounds */}
        <div
          style={{
            top: bounds.top,
            left: bounds.left,
            width: bounds.width,
            height: bounds.height,
          }}
          className="pointer-events-none absolute overflow-hidden"
        >
          {visibleLayers.map((layer) => {
            // Map zone to natural garment position
            const zoneOffsetY =
              layer.zone === 'Hem / Border'
                ? Math.max(76, layer.y * 0.25 + 70)
                : layer.zone === 'Sheila Corner'
                ? Math.min(28, layer.y * 0.25)
                : layer.y;
            const zoneOffsetX =
              layer.zone === 'Left Sleeve'
                ? Math.min(24, layer.x * 0.3)
                : layer.zone === 'Right Sleeve'
                ? Math.max(76, 100 - layer.x * 0.3)
                : layer.x;

            return (
              <div
                key={layer.id}
                style={{
                  left: `${zoneOffsetX}%`,
                  top: `${zoneOffsetY}%`,
                  opacity: layer.opacity,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${
                    (layer.flipX ? -1 : 1) * layer.scale * 0.65
                  }, ${(layer.flipY ? -1 : 1) * layer.scale * 0.65})`,
                  filter: layer.metallic
                    ? 'drop-shadow(0 1px 2px rgba(201,164,92,0.75))'
                    : 'drop-shadow(0 1px 1px rgba(0,0,0,0.35))',
                }}
                className="absolute"
              >
                {layer.type === 'motif' && (
                  <svg viewBox="0 0 100 100" className="h-14 w-14 overflow-visible">
                    <path
                      d={layer.svgPath}
                      fill="none"
                      stroke={layer.color}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {layer.type === 'text' && (
                  <span
                    className="font-editorial text-lg font-bold tracking-widest whitespace-nowrap"
                    style={{ color: layer.color }}
                  >
                    {layer.text}
                  </span>
                )}
                {layer.type === 'image' && (
                  <img src={layer.imageUrl} alt={layer.name} className="h-14 w-14 object-contain" />
                )}
              </div>
            );
          })}
        </div>

        {/* Inner Woven Neck Tag Preview when Show Inner Tag is active */}
        {isFocused && showInnerTag && (
          <div
            className={`pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 border border-[#C9A45C] bg-[#F7F2E9]/95 text-center shadow-sm ${
              tagSize === 'Slim' ? 'px-2.5 py-0.5' : 'px-3 py-1'
            }`}
          >
            <p className="font-editorial text-[9px] font-bold tracking-widest text-plum whitespace-nowrap">
              {(neckLabelText || 'NOOMI ABAYAS').toUpperCase()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudioGarmentStage({
  activeWall,
  isFocused,
  focusedIndex,
  selectedCategory,
  onSelectCategory,
  onSelectModel,
  customState,
  onSelectColor,
  onSelectWeave,
  onSelectEmbroidery,
  layers,
  showInnerTag,
  tagSize,
  stitchPreviewing,
}) {
  const [showAssetNote, setShowAssetNote] = useState(true);

  const visibleModels =
    selectedCategory === 'All'
      ? DRESSROOM_MODELS
      : DRESSROOM_MODELS.filter((m) => m.category === selectedCategory);

  const activeModel = DRESSROOM_MODELS[focusedIndex] || DRESSROOM_MODELS[0];
  const activeColor = COLOR_TAGS.find((c) => c.id === customState.colorId) || COLOR_TAGS[0];
  const activeWeave = WEAVE_OPTIONS.find((w) => w.id === customState.weaveId) || WEAVE_OPTIONS[0];

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#F9F6F2] via-[#F4EFE8] to-[#EAE2D6]">
      {/* CSS Keyframes for Gentle Wind Sway */}
      <style jsx>{`
        @keyframes sway {
          0%, 100% { transform: rotateZ(-1.2deg); }
          50% { transform: rotateZ(1.2deg); }
        }
      `}</style>

      {/* Subtle Dev Note for Dropping Real Studio PNGs / GLBs */}
      {showAssetNote && (
        <div className="hidden md:flex fixed bottom-5 right-5 z-20 max-w-xs items-center justify-between gap-2 rounded-2xl bg-white/85 backdrop-blur-md border border-plum/15 px-3 py-2 text-[10px] text-obsidian/70 shadow-sm">
          <span>
            Studio assets mapped in <code className="text-plum font-semibold">src/data/garmentAssets.js</code> — drop PNGs in{' '}
            <code className="text-plum">public/dressroom/models/[id]/</code> anytime.
          </span>
          <button
            type="button"
            onClick={() => setShowAssetNote(false)}
            className="text-plum font-bold px-1"
            aria-label="Dismiss asset note"
          >
            ✕
          </button>
        </div>
      )}

      {/* Architectural Studio Wall Shadow Projection in Mode B */}
      {isFocused && (
        <StudioShadowOverlay
          pattern={customState.shadowPattern}
          intensity={customState.shadowIntensity}
        />
      )}

      {/* WALL VIEWS: Weaves | Sheilas | Trims */}
      {!isFocused && activeWall === 'weaves' && (
        <div className="h-full w-full flex flex-col items-center justify-center px-4 pb-24">
          <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
            Oak Display Wall
          </p>
          <h2 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-1 mb-6">
            Signature Nidha Weaves
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl w-full">
            {WEAVE_OPTIONS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => onSelectWeave(w.id)}
                className={`rounded-3xl p-5 text-left border transition-all bg-white shadow-sm hover:shadow-xl ${
                  customState.weaveId === w.id ? 'border-gold ring-2 ring-gold/40' : 'border-plum/10'
                }`}
              >
                <div
                  className="h-28 w-full rounded-2xl mb-3 border border-plum/10"
                  style={{
                    backgroundColor: '#1E0A13',
                    filter: w.cssFilter,
                  }}
                />
                <p className="font-editorial text-2xl font-semibold text-plum">{w.name}</p>
                <p className="text-xs text-gold font-semibold">{w.gsm}</p>
                <p className="text-xs text-obsidian/70 mt-1">{w.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {!isFocused && activeWall === 'sheilas' && (
        <div className="h-full w-full flex flex-col items-center justify-center px-4 pb-24">
          <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
            Oak Cubby Shelves
          </p>
          <h2 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-1 mb-6">
            Coordinated Sheilas &amp; Hijabs
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-4xl w-full">
            {SHEILA_TONES.map((s) => (
              <div
                key={s.name}
                className="rounded-3xl bg-white p-5 border border-plum/10 shadow-sm flex flex-col items-center text-center"
              >
                <div
                  className="h-16 w-28 rounded-full shadow-inner border border-gold/30 mb-3"
                  style={{ backgroundColor: s.hex }}
                />
                <p className="font-editorial text-xl font-semibold text-plum">{s.name}</p>
                <p className="text-[11px] text-obsidian/60 mt-0.5">Breathable Chiffon / Nidha Edge</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isFocused && activeWall === 'trims' && (
        <div className="h-full w-full flex flex-col items-center justify-center px-4 pb-24">
          <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
            Atelier Details
          </p>
          <h2 className="font-editorial text-3xl md:text-5xl font-semibold text-plum mt-1 mb-6">
            Trims &amp; Embroidery
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 max-w-6xl w-full">
            {TRIMS_CARDS.map((card, i) => (
              <button
                key={card.title}
                type="button"
                onClick={() =>
                  onSelectEmbroidery(
                    i === 0 ? 'Minimal Zari Piping' : i <= 2 ? 'Botanical Cuffs' : 'Full Occasion Work'
                  )
                }
                className="rounded-3xl bg-white p-4 border border-plum/10 shadow-sm hover:border-gold hover:shadow-lg transition-all text-left"
              >
                <div
                  className="h-20 w-full rounded-2xl mb-3 border border-plum/10"
                  style={{ backgroundColor: card.color }}
                />
                <p className="font-editorial text-lg font-semibold text-plum leading-snug">
                  {card.title}
                </p>
                <p className="text-[11px] text-obsidian/65 mt-1">{card.detail}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MAIN SHOWROOM RACK (Room / Abayas) & MODE B FOCUSED STUDIO */}
      {(isFocused || activeWall === 'room' || activeWall === 'abayas') && (
        <div
          className={`relative h-full w-full flex flex-col items-center justify-center transition-all duration-500 ${
            isFocused ? 'lg:pr-[390px]' : ''
          }`}
        >
          {/* NOOMI ABAYAS Wordmark & Category Filter Pills in Mode A */}
          {!isFocused && (
            <div className="absolute top-14 md:top-6 inset-x-0 z-10 flex flex-col items-center gap-2.5 px-4">
              <p className="font-editorial text-xl md:text-3xl tracking-[0.28em] text-plum font-semibold">
                NOOMI ABAYAS
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {SILHOUETTE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      selectedCategory === cat
                        ? 'bg-plum text-gold shadow-sm'
                        : 'bg-white/80 text-plum/80 border border-plum/15 hover:bg-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Horizontal Brushed Champagne-Gold Hanging Rail */}
          <div
            aria-hidden="true"
            className="relative w-[92%] max-w-4xl h-2 rounded-full bg-gradient-to-b from-[#DEC288] via-[#C9A45C] to-[#8C6B2F] shadow-md -mt-44 md:-mt-56 z-0"
          />

          {/* CSS 3D Perspective Stage */}
          <div
            style={{ perspective: '1250px' }}
            className="relative w-full max-w-5xl h-[400px] sm:h-[460px] flex items-center justify-center -mt-3"
          >
            {isFocused ? (
              <>
                <PhotorealisticGarmentCard
                  model={activeModel}
                  color={activeColor}
                  weave={activeWeave}
                  isFocused
                  isCurrent
                  offset={0}
                  facingBack={customState.facingBack}
                  cameraPreset={customState.cameraPreset}
                  windSway={customState.windSway}
                  stitchPreviewing={stitchPreviewing}
                  layers={layers}
                  showInnerTag={showInnerTag}
                  neckLabelText={customState.neckLabelText}
                  tagSize={tagSize}
                />

                {/* Hanging Color-Variant Swatch Tags on Tiny Hooks (Right of Focused Garment) */}
                <div className="hidden sm:flex flex-col items-start gap-2 ml-[340px] md:ml-[370px] z-20">
                  <div className="h-1 w-28 rounded-full bg-gradient-to-r from-[#C9A45C] to-[#8C6B2F]" />
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    {COLOR_TAGS.map((tag) => {
                      const active = tag.id === customState.colorId;
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => onSelectColor(tag.id)}
                          aria-label={`Color ${tag.name}`}
                          className="group flex flex-col items-center"
                        >
                          <span className="h-2.5 w-0.5 bg-[#C9A45C]" />
                          <span
                            style={{ backgroundColor: tag.hex }}
                            className={`h-11 w-8 rounded-md shadow-md border transition-transform ${
                              active
                                ? 'border-gold ring-2 ring-gold scale-110'
                                : 'border-white/50 group-hover:scale-105'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              visibleModels.map((model) => {
                const globalIdx = DRESSROOM_MODELS.findIndex((m) => m.id === model.id);
                const offset = globalIdx - focusedIndex;
                if (Math.abs(offset) > 3) return null;

                const isCurrent = globalIdx === focusedIndex;
                const modelColor = isCurrent
                  ? activeColor
                  : COLOR_TAGS.find((c) => c.id === model.defaultColorId) || COLOR_TAGS[0];
                const modelWeave = isCurrent
                  ? activeWeave
                  : WEAVE_OPTIONS.find((w) => w.id === model.defaultWeaveId) || WEAVE_OPTIONS[0];

                return (
                  <PhotorealisticGarmentCard
                    key={model.id}
                    model={model}
                    color={modelColor}
                    weave={modelWeave}
                    isFocused={false}
                    isCurrent={isCurrent}
                    offset={offset}
                    facingBack={false}
                    cameraPreset="FRONT"
                    windSway={false}
                    stitchPreviewing={false}
                    layers={isCurrent ? layers : []}
                    showInnerTag={false}
                    neckLabelText={customState.neckLabelText}
                    tagSize={tagSize}
                    onClick={() => onSelectModel(globalIdx)}
                  />
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

