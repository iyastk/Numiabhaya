'use client';

import React, { useRef, useState } from 'react';
import {
  Undo2,
  Redo2,
  Copy,
  Trash2,
  FlipHorizontal,
  FlipVertical,
  ArrowUp,
  ArrowDown,
  Upload,
  Type,
  Sparkles,
  Tag,
} from 'lucide-react';
import { EMBROIDERY_ZONES } from '@/src/data/dressroom';
import {
  EMBROIDERY_CRAFTS,
  EMBROIDERY_MOTIFS,
  THREAD_PALETTE,
} from '@/src/data/embroideryLibrary';

const PANEL_FINISHES = ['None', 'Full Print / Pattern', 'Embroidery'];

export default function EmbroideryStudio2D({
  layers,
  setLayers,
  panelFinishes,
  setPanelFinishes,
  activeZone,
  setActiveZone,
  neckLabelText,
  setNeckLabelText,
  showInnerTag,
  setShowInnerTag,
  tagSize,
  setTagSize,
  fabricColorHex,
  onAfterChange,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeCraft, setActiveCraft] = useState('All');
  const [customText, setCustomText] = useState('');
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [snapGuide, setSnapGuide] = useState({ x: false, y: false });
  const canvasBoxRef = useRef(null);

  const commitLayers = (nextLayers) => {
    setHistory((h) => [...h.slice(-19), layers]);
    setRedoStack([]);
    setLayers(nextLayers);
    onAfterChange?.();
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setRedoStack((r) => [layers, ...r]);
    setHistory((h) => h.slice(0, -1));
    setLayers(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setHistory((h) => [...h, layers]);
    setRedoStack((r) => r.slice(1));
    setLayers(next);
  };

  const zoneLayers = layers.filter((l) => l.zone === activeZone);
  const selectedLayer = layers.find((l) => l.id === selectedId) || null;

  const stampMotif = (motif) => {
    const craftObj =
      EMBROIDERY_CRAFTS.find((c) => c.id === motif.craft) || EMBROIDERY_CRAFTS[0];
    const newLayer = {
      id: `emb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      zone: activeZone,
      type: 'motif',
      name: motif.name,
      craft: motif.craft,
      metallic: craftObj.metallic,
      svgPath: motif.svgPath,
      color: craftObj.defaultColor,
      x: 50,
      y: 50,
      scale: 1,
      rotation: 0,
      opacity: 1,
      flipX: false,
      flipY: false,
    };
    if (panelFinishes[activeZone] === 'None') {
      setPanelFinishes((pf) => ({ ...pf, [activeZone]: 'Embroidery' }));
    }
    commitLayers([...layers, newLayer]);
    setSelectedId(newLayer.id);
  };

  const addTextLayer = () => {
    const clean = customText.trim();
    if (!clean) return;
    const newLayer = {
      id: `txt-${Date.now()}`,
      zone: activeZone,
      type: 'text',
      name: `Monogram "${clean}"`,
      text: clean,
      craft: 'Zari / Gold Threadwork',
      metallic: true,
      color: '#C9A45C',
      x: 50,
      y: 50,
      scale: 1,
      rotation: 0,
      opacity: 1,
      flipX: false,
      flipY: false,
    };
    if (panelFinishes[activeZone] === 'None') {
      setPanelFinishes((pf) => ({ ...pf, [activeZone]: 'Embroidery' }));
    }
    commitLayers([...layers, newLayer]);
    setSelectedId(newLayer.id);
    setCustomText('');
  };

  const handleUploadMotif = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const newLayer = {
        id: `img-${Date.now()}`,
        zone: activeZone,
        type: 'image',
        name: file.name,
        imageUrl: String(reader.result),
        craft: 'Custom Upload',
        metallic: false,
        color: '#C9A45C',
        x: 50,
        y: 50,
        scale: 1,
        rotation: 0,
        opacity: 1,
        flipX: false,
        flipY: false,
      };
      if (panelFinishes[activeZone] === 'None') {
        setPanelFinishes((pf) => ({ ...pf, [activeZone]: 'Embroidery' }));
      }
      commitLayers([...layers, newLayer]);
      setSelectedId(newLayer.id);
    };
    reader.readAsDataURL(file);
  };

  const updateSelected = (patch) => {
    if (!selectedLayer) return;
    commitLayers(layers.map((l) => (l.id === selectedLayer.id ? { ...l, ...patch } : l)));
  };

  const startDrag = (e, layer) => {
    e.stopPropagation();
    setSelectedId(layer.id);
    const box = canvasBoxRef.current?.getBoundingClientRect();
    if (!box) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = layer.x;
    const origY = layer.y;
    let latestLayers = layers;

    const onMove = (moveEv) => {
      const dx = ((moveEv.clientX - startX) / box.width) * 100;
      const dy = ((moveEv.clientY - startY) / box.height) * 100;
      let nx = Math.max(8, Math.min(92, origX + dx));
      let ny = Math.max(8, Math.min(92, origY + dy));

      const snapX = Math.abs(nx - 50) < 3;
      const snapY = Math.abs(ny - 50) < 3;
      if (snapX) nx = 50;
      if (snapY) ny = 50;
      setSnapGuide({ x: snapX, y: snapY });

      latestLayers = latestLayers.map((l) =>
        l.id === layer.id ? { ...l, x: nx, y: ny } : l
      );
      setLayers(latestLayers);
    };

    const onUp = () => {
      setSnapGuide({ x: false, y: false });
      setHistory((h) => [...h.slice(-19), layers]);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      onAfterChange?.();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startResize = (e, layer) => {
    e.stopPropagation();
    const startY = e.clientY;
    const origScale = layer.scale;
    let latest = layers;
    const onMove = (ev) => {
      const nextScale = Math.max(0.4, Math.min(2.4, origScale + (ev.clientY - startY) * 0.01));
      latest = latest.map((l) => (l.id === layer.id ? { ...l, scale: nextScale } : l));
      setLayers(latest);
    };
    const onUp = () => {
      setHistory((h) => [...h.slice(-19), layers]);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      onAfterChange?.();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startRotate = (e, layer) => {
    e.stopPropagation();
    const startX = e.clientX;
    const origRot = layer.rotation;
    let latest = layers;
    const onMove = (ev) => {
      const nextRot = origRot + (ev.clientX - startX) * 1.2;
      latest = latest.map((l) => (l.id === layer.id ? { ...l, rotation: nextRot } : l));
      setLayers(latest);
    };
    const onUp = () => {
      setHistory((h) => [...h.slice(-19), layers]);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      onAfterChange?.();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const mirrorToOppositeSleeve = () => {
    if (!selectedLayer) return;
    const targetZone =
      activeZone === 'Left Sleeve'
        ? 'Right Sleeve'
        : activeZone === 'Right Sleeve'
        ? 'Left Sleeve'
        : null;
    if (!targetZone) return;
    const mirrored = {
      ...selectedLayer,
      id: `emb-${Date.now()}-mirror`,
      zone: targetZone,
      x: 100 - selectedLayer.x,
      flipX: !selectedLayer.flipX,
    };
    setPanelFinishes((pf) => ({ ...pf, [targetZone]: 'Embroidery' }));
    commitLayers([...layers, mirrored]);
  };

  const filteredMotifs =
    activeCraft === 'All'
      ? EMBROIDERY_MOTIFS
      : EMBROIDERY_MOTIFS.filter((m) => m.craft === activeCraft);

  return (
    <div className="space-y-3 text-xs">
      {/* Flat Pattern Zone Tabs */}
      <div className="flex gap-1 overflow-x-auto no-scrollbar pb-1">
        {EMBROIDERY_ZONES.map((z) => {
          const count = layers.filter((l) => l.zone === z).length;
          return (
            <button
              key={z}
              type="button"
              onClick={() => {
                setActiveZone(z);
                setSelectedId(null);
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                activeZone === z
                  ? 'bg-plum text-gold'
                  : 'bg-alabaster text-obsidian/75 border border-plum/15'
              }`}
            >
              {z} {count > 0 ? `(${count})` : ''}
            </button>
          );
        })}
      </div>

      {/* Per-Panel Finish Toggle + Undo/Redo */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1">
          {PANEL_FINISHES.map((fin) => (
            <button
              key={fin}
              type="button"
              onClick={() => setPanelFinishes((pf) => ({ ...pf, [activeZone]: fin }))}
              className={`rounded-lg px-2 py-1 text-[10px] font-semibold border ${
                (panelFinishes[activeZone] || 'None') === fin
                  ? 'border-gold bg-gold/20 text-plum'
                  : 'border-plum/15 bg-white text-obsidian/65'
              }`}
            >
              {fin}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            aria-label="Undo"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-plum/20 disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            aria-label="Redo"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-plum/20 disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Inner Neck Tag Special Editor */}
      {activeZone === 'Inner Neck Tag / Label' ? (
        <div className="rounded-2xl bg-alabaster p-3.5 border border-plum/15 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-plum flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-gold" />
              Woven Inner Neck Tag Editor
            </span>
            <button
              type="button"
              onClick={() => setShowInnerTag((v) => !v)}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                showInnerTag ? 'bg-plum text-gold' : 'bg-white border border-plum/20 text-obsidian'
              }`}
            >
              {showInnerTag ? 'Show Inner Tag: ON' : 'Hidden'}
            </button>
          </div>
          <input
            type="text"
            maxLength={22}
            value={neckLabelText}
            onChange={(e) => setNeckLabelText(e.target.value)}
            placeholder="Bride's initials or gift tag..."
            aria-label="Inner Neck Tag Text"
            className="w-full min-h-[40px] rounded-xl border border-plum/20 bg-white px-3 text-xs"
          />
          <div className="flex gap-2">
            {['Standard 50 × 85 mm', 'Slim'].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setTagSize(sz)}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-semibold border ${
                  tagSize === sz
                    ? 'border-plum bg-plum text-gold'
                    : 'border-plum/15 bg-white text-obsidian/70'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
          <div className="flex justify-center pt-1">
            <div
              className={`border-2 border-gold bg-[#F7F2E9] text-center transition-all ${
                tagSize === 'Slim' ? 'px-5 py-1.5' : 'px-6 py-3'
              }`}
            >
              <p className="font-editorial text-sm font-bold tracking-widest text-plum">
                {(neckLabelText || 'NOOMI ABAYAS').toUpperCase()}
              </p>
              <p className="text-[9px] text-obsidian/60 tracking-widest">CHEMMAD BESPOKE</p>
            </div>
          </div>
        </div>
      ) : (
        /* Interactive Canva-Style 2D Flat Pattern Canvas */
        <div
          ref={canvasBoxRef}
          onClick={() => setSelectedId(null)}
          style={{ touchAction: 'none', backgroundColor: fabricColorHex }}
          className="relative h-56 w-full rounded-2xl border border-gold/40 overflow-hidden shadow-inner select-none"
        >
          {/* Subtle Flat Pattern Grid & Zone Label */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          />
          <span className="pointer-events-none absolute top-2 left-2.5 rounded-full bg-black/35 px-2.5 py-0.5 text-[10px] font-semibold text-gold">
            {activeZone} Pattern ({panelFinishes[activeZone] || 'None'})
          </span>

          {/* Center Snap Guides */}
          {snapGuide.x && (
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-gold/90" />
          )}
          {snapGuide.y && (
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gold/90" />
          )}

          {zoneLayers.length === 0 && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-white/65 px-6 text-center">
              Tap a motif below or upload artwork to place on {activeZone}
            </p>
          )}

          {zoneLayers.map((layer) => {
            const isSel = layer.id === selectedId;
            return (
              <div
                key={layer.id}
                onPointerDown={(e) => startDrag(e, layer)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(layer.id);
                }}
                style={{
                  left: `${layer.x}%`,
                  top: `${layer.y}%`,
                  opacity: layer.opacity,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${
                    layer.flipX ? -layer.scale : layer.scale
                  }, ${layer.flipY ? -layer.scale : layer.scale})`,
                }}
                className={`absolute cursor-move p-1.5 ${
                  isSel ? 'ring-1 ring-gold bg-white/10 rounded-lg' : ''
                }`}
              >
                {layer.type === 'motif' && (
                  <svg viewBox="0 0 100 100" className="h-14 w-14 overflow-visible drop-shadow">
                    <path
                      d={layer.svgPath}
                      fill="none"
                      stroke={layer.color}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {layer.type === 'text' && (
                  <span
                    className="font-editorial text-lg font-bold tracking-widest whitespace-nowrap drop-shadow"
                    style={{ color: layer.color }}
                  >
                    {layer.text}
                  </span>
                )}
                {layer.type === 'image' && (
                  <img
                    src={layer.imageUrl}
                    alt={layer.name}
                    className="h-14 w-14 object-contain pointer-events-none"
                  />
                )}

                {isSel && (
                  <>
                    <button
                      type="button"
                      onPointerDown={(e) => startResize(e, layer)}
                      aria-label="Resize motif"
                      className="absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-gold border border-plum cursor-nwse-resize"
                    />
                    <button
                      type="button"
                      onPointerDown={(e) => startRotate(e, layer)}
                      aria-label="Rotate motif"
                      className="absolute -top-3 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-white border border-plum cursor-grab"
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Element Floating Mini-Toolbar */}
      {selectedLayer && (
        <div className="rounded-2xl bg-plum text-alabaster p-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-gold truncate max-w-[140px]">
              {selectedLayer.name}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  commitLayers([
                    ...layers,
                    {
                      ...selectedLayer,
                      id: `dup-${Date.now()}`,
                      x: Math.min(88, selectedLayer.x + 8),
                      y: Math.min(88, selectedLayer.y + 8),
                    },
                  ])
                }
                aria-label="Duplicate"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => updateSelected({ flipX: !selectedLayer.flipX })}
                aria-label="Mirror Horizontal"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <FlipHorizontal className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => updateSelected({ flipY: !selectedLayer.flipY })}
                aria-label="Mirror Vertical"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <FlipVertical className="h-3.5 w-3.5" />
              </button>
              {(activeZone === 'Left Sleeve' || activeZone === 'Right Sleeve') && (
                <button
                  type="button"
                  onClick={mirrorToOppositeSleeve}
                  className="px-2 py-1 rounded-lg bg-gold text-plum text-[10px] font-bold"
                >
                  Mirror Sleeve
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const idx = layers.findIndex((l) => l.id === selectedLayer.id);
                  if (idx < layers.length - 1) {
                    const next = [...layers];
                    [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                    commitLayers(next);
                  }
                }}
                aria-label="Bring Forward"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = layers.findIndex((l) => l.id === selectedLayer.id);
                  if (idx > 0) {
                    const next = [...layers];
                    [next[idx], next[idx - 1]] = [next[idx - 1], next[idx]];
                    commitLayers(next);
                  }
                }}
                aria-label="Send Back"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  commitLayers(layers.filter((l) => l.id !== selectedLayer.id));
                  setSelectedId(null);
                }}
                aria-label="Delete"
                className="p-1.5 rounded-lg bg-red-500/30 hover:bg-red-500/50 text-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {THREAD_PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => updateSelected({ color: hex })}
                  aria-label={`Thread color ${hex}`}
                  className={`h-4 w-4 rounded-full border ${
                    selectedLayer.color === hex ? 'border-white scale-125' : 'border-white/30'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <label className="flex items-center gap-1 text-[10px]">
              <span>Opacity</span>
              <input
                type="range"
                min="0.25"
                max="1"
                step="0.05"
                value={selectedLayer.opacity}
                onChange={(e) => updateSelected({ opacity: Number(e.target.value) })}
                className="w-16 accent-gold"
              />
            </label>
          </div>
        </div>
      )}

      {/* Built-in Embroidery Work Library */}
      {activeZone !== 'Inner Neck Tag / Label' && (
        <div className="space-y-2">
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveCraft('All')}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                activeCraft === 'All' ? 'bg-plum text-gold' : 'bg-alabaster text-obsidian/70'
              }`}
            >
              All Crafts
            </button>
            {EMBROIDERY_CRAFTS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCraft(c.id)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  activeCraft === c.id ? 'bg-plum text-gold' : 'bg-alabaster text-obsidian/70'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {filteredMotifs.map((motif) => (
              <button
                key={motif.id}
                type="button"
                onClick={() => stampMotif(motif)}
                className="rounded-xl border border-plum/15 bg-alabaster p-2 flex flex-col items-center gap-1 hover:border-gold transition-colors"
              >
                <svg viewBox="0 0 100 100" className="h-8 w-8">
                  <path
                    d={motif.svgPath}
                    fill="none"
                    stroke="#1E0A13"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="text-[9px] font-semibold text-plum truncate w-full text-center">
                  {motif.name}
                </span>
              </button>
            ))}
          </div>

          {/* Custom Monogram + Custom Upload */}
          <div className="flex gap-1.5">
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Monogram / Initials..."
              className="flex-1 min-h-[38px] rounded-xl border border-plum/20 px-2.5 text-xs"
            />
            <button
              type="button"
              onClick={addTextLayer}
              className="min-h-[38px] rounded-xl bg-plum px-3 text-[11px] font-semibold text-gold inline-flex items-center gap-1"
            >
              <Type className="h-3.5 w-3.5" />
              Add
            </button>
          </div>

          <label className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-plum/30 bg-alabaster text-[11px] font-semibold text-plum hover:border-gold">
            <Upload className="h-3.5 w-3.5 text-gold" />
            Upload Custom PNG / SVG / JPG Motif
            <input
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={handleUploadMotif}
              className="hidden"
            />
          </label>
        </div>
      )}
    </div>
  );
}

