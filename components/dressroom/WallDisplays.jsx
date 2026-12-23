'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { surface } from './garmentGeometry';
import { createTextTexture } from './textures';
import { COLOR_TAGS, WEAVE_OPTIONS, SHEILA_TONES, TRIMS_CARDS } from '@/src/data/dressroom';

const TRIM_TO_EMBROIDERY = ['Minimal Zari Piping', 'Botanical Cuffs', 'Botanical Cuffs', 'Full Occasion Work', null];

/** Hanging cloth swatch with soft vertical folds. */
function drape(w, h, folds) {
  return surface(
    (u, v, p) => {
      const spread = 0.78 + 0.22 * v;
      p.set((u - 0.5) * w * spread, h / 2 - v * h, Math.sin(u * Math.PI * 2 * folds) * 0.035 * (0.35 + v));
    },
    64,
    12
  );
}

function Tile({ position, title, sub, selected, onPick, children }) {
  const label = useMemo(() => createTextTexture(title, sub), [title, sub]);
  useEffect(() => () => label.dispose(), [label]);
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 8) onPick?.();
      }}
      onPointerOver={() => onPick && (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {selected && (
        <mesh position={[0, -0.04, -0.08]}>
          <planeGeometry args={[0.6, 0.86]} />
          <meshBasicMaterial color="#C9A45C" transparent opacity={0.28} toneMapped={false} />
        </mesh>
      )}
      {children}
      <mesh position={[0, -0.36, 0.03]}>
        <planeGeometry args={[0.56, 0.163]} />
        <meshBasicMaterial map={label} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function WallDisplay({ wall, cols, centerY, customState, onSelectWeave, onSelectColor, onSelectEmbroidery }) {
  const cloth = useMemo(() => drape(0.46, 0.56, 3), []);
  useEffect(() => () => cloth.dispose(), [cloth]);

  const items =
    wall === 'weaves'
      ? WEAVE_OPTIONS.map((w) => ({
          key: w.id,
          title: w.name,
          sub: w.gsm,
          selected: customState.weaveId === w.id,
          onPick: () => onSelectWeave(w.id),
          mat: {
            color: (COLOR_TAGS.find((c) => c.id === customState.colorId) || COLOR_TAGS[0]).hex,
            roughness: w.roughness,
            metalness: w.metalness,
            sheen: w.sheen,
            sheenColor: '#8a6a76',
          },
        }))
      : wall === 'sheilas'
        ? SHEILA_TONES.map((s, i) => ({
            key: s.name,
            title: s.name.replace(' Sheila', ''),
            sub: 'Sheila',
            selected: customState.colorId === COLOR_TAGS[i].id,
            onPick: () => onSelectColor(COLOR_TAGS[i].id),
            mat: { color: s.hex, roughness: 0.6, sheen: 0.6, sheenColor: '#9a8a80' },
          }))
        : TRIMS_CARDS.map((t, i) => ({
            key: t.title,
            title: t.title,
            sub: TRIM_TO_EMBROIDERY[i] ? 'Tap to apply' : 'In customizer',
            selected: customState.embroidery === TRIM_TO_EMBROIDERY[i],
            onPick: TRIM_TO_EMBROIDERY[i] ? () => onSelectEmbroidery(TRIM_TO_EMBROIDERY[i]) : null,
            mat: { color: t.color, roughness: 0.35, metalness: 0.45 },
          }));

  const rows = Math.ceil(items.length / cols);
  return (
    <group position={[0, centerY, 0]}>
      {items.map(({ key, mat, ...item }, i) => {
        const row = Math.floor(i / cols);
        const inRow = Math.min(cols, items.length - row * cols);
        return (
          <Tile
            key={key}
            {...item}
            position={[((i % cols) - (inRow - 1) / 2) * 0.66, ((rows - 1) / 2 - row) * 0.94, 0]}
          >
            <mesh geometry={cloth} position={[0, 0.06, 0]}>
              <meshPhysicalMaterial
                side={THREE.DoubleSide}
                emissive={mat.color}
                emissiveIntensity={0.25}
                {...mat}
              />
            </mesh>
            <mesh position={[0, 0.345, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.46, 10]} />
              <meshStandardMaterial color="#C9A45C" metalness={0.7} roughness={0.3} />
            </mesh>
          </Tile>
        );
      })}
    </group>
  );
}
