'use client';

import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import * as G from './garmentGeometry';
import { createMotifTexture } from './textures';
import { createNeckLabelTexture } from './ShadowBackdrop';
import { COLOR_TAGS, WEAVE_OPTIONS, SHEILA_TONES } from '@/src/data/dressroom';

const SKIN = '#C9AA92';

/** Fabric material with a wind-sway vertex shader driven by shared uniforms. */
function makeFabric(sway, params) {
  const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...params });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sway.uTime;
    shader.uniforms.uSway = sway.uSway;
    shader.vertexShader = `uniform float uTime;\nuniform float uSway;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float hang = pow(clamp((1.55 - position.y) / 1.55, 0.0, 1.0), 1.6);
      transformed.x += sin(uTime * 1.9 + position.y * 2.6) * 0.07 * hang * uSway;
      transformed.z += sin(uTime * 2.7 + position.x * 7.0 + position.y * 3.0) * 0.035 * hang * uSway;`
    );
  };
  return m;
}

function useDisposable(factory, deps) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps);
  useEffect(() => () => Object.values(value).forEach((v) => v?.dispose?.()), [value]);
  return value;
}

function Garment({ spec, sway }) {
  const {
    silhouette, colorId, weaveId, sleeveStyle, frontOpen, embroidery,
    nursingZip, sheilaIncluded, tieBelt, neckLabelText, motifUrl,
  } = spec;

  const open = frontOpen === 'Open';
  const colorIndex = Math.max(0, COLOR_TAGS.findIndex((c) => c.id === colorId));
  const color = COLOR_TAGS[colorIndex];
  const weave = WEAVE_OPTIONS.find((w) => w.id === weaveId) || WEAVE_OPTIONS[0];
  const full = embroidery === 'Full Occasion Work';
  const botanical = embroidery === 'Botanical Cuffs';
  const trimmed = embroidery !== 'None';

  const look = useMemo(() => {
    const base = new THREE.Color(color.hex);
    const luminance = base.r * 0.21 + base.g * 0.72 + base.b * 0.07;
    // Very dark fabrics need a lifted albedo and sheen so folds stay readable.
    const dark = luminance < 0.05;
    const albedo = dark ? base.clone().lerp(new THREE.Color('#8a6474'), 0.17) : base;
    const cloth = (tint) => ({
      color: tint,
      roughness: weave.roughness,
      metalness: weave.metalness,
      sheen: weave.sheen,
      sheenRoughness: 0.5,
      sheenColor: tint.clone().lerp(new THREE.Color('#ffffff'), dark ? 0.3 : 0.35),
    });
    const sheilaTint = new THREE.Color(SHEILA_TONES[colorIndex]?.hex || color.hex);
    return {
      body: cloth(albedo),
      inner: cloth(albedo.clone().multiplyScalar(0.55)),
      sheila: { ...cloth(sheilaTint), roughness: Math.min(0.9, weave.roughness + 0.12) },
      trim: { color: new THREE.Color(color.trimHex), roughness: 0.32, metalness: 0.65 },
    };
  }, [colorId, weaveId]);

  // Materials are built once; colour and weave changes fade into them.
  const mats = useDisposable(() => ({
    ...Object.fromEntries(Object.entries(look).map(([k, v]) => [k, makeFabric(sway, v)])),
    skin: new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.75 }),
  }), [sway]);

  const invalidate = useThree((s) => s.invalidate);
  const fading = useRef(false);
  useEffect(() => {
    fading.current = true;
    invalidate();
  }, [look, invalidate]);

  useFrame((_, delta) => {
    if (!fading.current) return;
    const t = 1 - Math.exp(-10 * Math.min(delta, 0.05));
    let gap = 0;
    Object.entries(look).forEach(([name, want]) => {
      const m = mats[name];
      Object.entries(want).forEach(([key, value]) => {
        if (value?.isColor) {
          m[key].lerp(value, t);
          gap = Math.max(gap, Math.abs(m[key].r - value.r), Math.abs(m[key].g - value.g), Math.abs(m[key].b - value.b));
        } else {
          m[key] += (value - m[key]) * t;
          gap = Math.max(gap, Math.abs(m[key] - value));
        }
      });
    });
    if (gap > 0.002) invalidate();
    else fading.current = false;
  });

  const body = useDisposable(() => {
    const shape = G.getShape(silhouette);
    return {
      outer: G.bodyBand(shape, { open }),
      inner: open ? G.bodyBand(shape, { scale: 0.86, top: 1.5, bottom: 0.03, nu: 72, nv: 32 }) : null,
    };
  }, [silhouette, open]);

  const arms = useDisposable(() => {
    const shape = G.getShape(silhouette);
    return { left: G.sleeve(shape, sleeveStyle, -1), right: G.sleeve(shape, sleeveStyle, 1) };
  }, [silhouette, sleeveStyle]);

  const hands = useMemo(() => {
    const shape = G.getShape(silhouette);
    return [-1, 1].map((side) => {
      const { wrist, tangent } = G.sleeveRing(shape, sleeveStyle, side);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), tangent);
      return { position: wrist, quaternion: q };
    });
  }, [silhouette, sleeveStyle]);

  const trims = useDisposable(() => {
    const shape = G.getShape(silhouette);
    const out = {};
    const lace = sleeveStyle === 'Lace-trimmed';
    if (lace || sleeveStyle === 'Cuffed' || trimmed) {
      [-1, 1].forEach((side) => {
        const { points } = G.sleeveRing(shape, sleeveStyle, side);
        out[`cuff${side}`] = G.cord(points, lace ? 0.014 : 0.007);
      });
    }
    if (trimmed || silhouette === 'bisht') {
      out.neck = G.cord(G.bodyEdge(shape, open, 1.672), 0.006);
      [-1, 1].forEach((side) => {
        out[`front${side}`] = G.cord(G.frontEdge(shape, open, side), silhouette === 'bisht' ? 0.011 : 0.006);
      });
    }
    if (trimmed && !botanical) out.hem = G.cord(G.bodyEdge(shape, open, 0.035), 0.007);
    if (silhouette === 'trench') {
      [-1, 1].forEach((side) => {
        out[`lapel${side}`] = G.cord(
          [[1.64, 0.3], [1.48, 0.62], [1.3, 0.24], [1.14, 0.03]].map(([y, a]) => G.bodyPoint(shape)(side * a, y, 1.035)),
          0.012
        );
      });
    }
    return out;
  }, [silhouette, sleeveStyle, open, embroidery]);

  const bands = useDisposable(() => {
    if (!full && !botanical) return {};
    const shape = G.getShape(silhouette);
    const texture = createMotifTexture(color.trimHex, full, 16);
    const cuffTexture = createMotifTexture(color.trimHex, full, 6);
    const paint = (map) => makeFabric(sway, { map, transparent: true, depthWrite: false, roughness: 0.4, metalness: 0.45 });
    const out = { texture, cuffTexture, mat: paint(texture), cuffMat: paint(cuffTexture) };
    [-1, 1].forEach((side) => {
      out[`cuff${side}`] = G.sleeve(shape, sleeveStyle, side, { from: 0.84, to: 0.985, scale: 1.02, nv: 8 });
    });
    if (full) {
      out.hem = G.bodyBand(shape, { open, top: 0.2, bottom: 0.05, scale: 1.01, nv: 8 });
      out.yoke = G.bodyBand(shape, { open, top: 1.52, bottom: 1.42, scale: 1.015, nv: 6 });
    }
    return out;
  }, [silhouette, sleeveStyle, open, embroidery, colorId, sway]);

  const extras = useDisposable(() => {
    const shape = G.getShape(silhouette);
    const out = { sheila: sheilaIncluded ? G.sheila() : null };
    if (nursingZip) {
      out.zip = G.cord(Array.from({ length: 12 }, (_, i) => G.bodyPoint(shape)(open ? 0.3 : 0.06, 1.38 - i * 0.025, 1.015)), 0.005);
    }
    if (tieBelt) {
      out.belt = G.cord(G.bodyEdge(shape, false, 1.1, 1.05), 0.018);
      [-0.05, 0.07].forEach((x, i) => {
        out[`tie${i}`] = G.cord(
          [[0, 1.09], [x * 0.7, 0.92], [x, 0.72 - i * 0.07]].map(([a, y]) => G.bodyPoint(shape)(a, y, 1.09)),
          0.012
        );
      });
    }
    return out;
  }, [silhouette, open, nursingZip, tieBelt, sheilaIncluded]);

  const label = useDisposable(() => ({ map: createNeckLabelTexture(neckLabelText) }), [neckLabelText]);

  const [motif, setMotif] = useState(null);
  useEffect(() => {
    if (!motifUrl) return setMotif(null);
    let texture;
    let live = true;
    new THREE.TextureLoader().load(motifUrl, (t) => {
      if (!live) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      texture = t;
      setMotif(t);
    });
    return () => {
      live = false;
      texture?.dispose();
    };
  }, [motifUrl]);

  const backZ = useMemo(() => G.bodyPoint(G.getShape(silhouette))(Math.PI, 1.34, 1.06).z, [silhouette]);

  return (
    <group>
      <mesh geometry={body.outer} material={mats.body} />
      {body.inner && <mesh geometry={body.inner} material={mats.inner} />}
      <mesh geometry={arms.left} material={mats.body} />
      <mesh geometry={arms.right} material={mats.body} />
      {Object.entries(trims).map(([k, g]) => <mesh key={k} geometry={g} material={mats.trim} />)}
      {Object.entries(bands)
        .filter(([, g]) => g?.isBufferGeometry)
        .map(([k, g]) => <mesh key={k} geometry={g} material={k.startsWith('cuff') ? bands.cuffMat : bands.mat} />)}

      {extras.zip && <mesh geometry={extras.zip} material={mats.trim} />}
      {extras.belt && ['belt', 'tie0', 'tie1'].map((k) => <mesh key={k} geometry={extras[k]} material={mats.trim} />)}

      {hands.map((h, i) => (
        <mesh key={i} position={h.position} quaternion={h.quaternion} scale={[0.026, 0.06, 0.018]} material={mats.skin}>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
      ))}

      {extras.sheila ? (
        <>
          <mesh geometry={extras.sheila} material={mats.sheila} />
          <mesh position={[0, 1.855, 0.01]} scale={[0.084, 0.108, 0.092]} material={mats.skin}>
            <sphereGeometry args={[1, 32, 24]} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 1.73, 0]} material={mats.skin}>
            <cylinderGeometry args={[0.042, 0.055, 0.12, 24]} />
          </mesh>
          <mesh position={[0, 1.815, 0]} material={mats.trim}>
            <sphereGeometry args={[0.032, 20, 16]} />
          </mesh>
          <mesh position={[0, 1.6, 0.14]}>
            <planeGeometry args={[0.1, 0.0375]} />
            <meshBasicMaterial map={label.map} />
          </mesh>
        </>
      )}

      {motif && (
        <mesh position={[0, 1.18, backZ - 0.02]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.22, 0.22 * ((motif.image?.height || 1) / (motif.image?.width || 1))]} />
          <meshBasicMaterial map={motif} transparent polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}
    </group>
  );
}

// Skip re-rendering when only non-visual options (size, notes, shadow) change.
const VISUAL = ['silhouette', 'colorId', 'weaveId', 'sleeveStyle', 'frontOpen', 'embroidery',
  'nursingZip', 'sheilaIncluded', 'tieBelt', 'neckLabelText', 'motifUrl'];

export default memo(Garment, (a, b) => a.sway === b.sway && VISUAL.every((k) => a.spec[k] === b.spec[k]));
