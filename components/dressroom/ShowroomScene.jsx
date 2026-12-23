'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import Garment from './Garment';
import WallDisplay from './WallDisplays';
import { createShadowTexture } from './ShadowBackdrop';
import { createContactShadow } from './textures';
import { DRESSROOM_MODELS, SHADOW_INTENSITIES } from '@/src/data/dressroom';

const { damp, clamp } = THREE.MathUtils;
const FOV = 30;
const NO_INSETS = { top: 0, right: 0, bottom: 0 };

const defaultsFor = (m) => ({
  silhouette: m.silhouette,
  colorId: m.defaultColorId,
  weaveId: m.defaultWeaveId,
  sleeveStyle: m.defaultSleeve,
  frontOpen: m.defaultFront,
  embroidery: m.defaultEmbroidery,
  nursingZip: false,
  sheilaIncluded: true,
  tieBelt: m.silhouette === 'trench',
  neckLabelText: 'NOOMI ABAYAS',
  motifUrl: '',
});

/** Frames the subject inside the part of the canvas not covered by UI panels. */
function CameraRig({ view, insets, zoom }) {
  const { camera, size, invalidate } = useThree();
  const state = useRef(null);

  useEffect(() => invalidate(), [view, insets, size, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const safeW = Math.max(size.width - insets.right, 200);
    const safeH = Math.max(size.height - insets.top - insets.bottom, 200);
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const fitH = view.h / (2 * tan * (safeH / size.height));
    const fitW = view.w / (2 * tan * (size.width / size.height) * (safeW / size.width));
    const target = {
      d: Math.max(fitH, fitW) / zoom.current,
      y: view.y,
      ox: insets.right / 2,
      oy: (insets.bottom - insets.top) / 2,
    };
    if (!state.current) state.current = { ...target };
    const s = state.current;
    let moving = 0;
    for (const k of Object.keys(target)) {
      s[k] = damp(s[k], target[k], 7, dt);
      moving += Math.abs(s[k] - target[k]) > (k === 'd' || k === 'y' ? 0.002 : 0.5);
    }
    camera.position.set(0, s.y + 0.1, s.d);
    camera.lookAt(0, s.y, 0);
    camera.setViewOffset(size.width, size.height, s.ox, s.oy, size.width, size.height);
    if (moving) invalidate();
  });
  return null;
}

/** One rack position: eases towards its slot and, when active, follows the drag angle. */
function Slot({ offset, focused, active, spin, sway, spec, onPick, shadowMap }) {
  const ref = useRef();
  const invalidate = useThree((s) => s.invalidate);
  const started = useRef(false);

  useEffect(() => invalidate(), [offset, focused, spec, invalidate]);

  // A short settle softens the instant geometry swap on cut or sleeve changes.
  const pop = useRef(1);
  useEffect(() => {
    if (!started.current) return;
    pop.current = 0.95;
    invalidate();
  }, [spec.silhouette, spec.sleeveStyle, spec.frontOpen, invalidate]);

  useFrame((_, delta) => {
    const g = ref.current;
    const dt = Math.min(delta, 0.05);
    const away = focused && !active;
    const x = offset * (focused ? 3 : 0.98);
    const z = -Math.min(Math.abs(offset), 2) * 0.35;
    const ry = active ? spin.current : -clamp(offset, -1, 1) * 0.42;
    if (!started.current) {
      started.current = true;
      g.position.set(x, 0, z);
      g.rotation.y = ry;
    }
    g.position.x = damp(g.position.x, x, 8, dt);
    g.position.z = damp(g.position.z, z, 8, dt);
    g.rotation.y = damp(g.rotation.y, ry, 9, dt);
    pop.current = damp(pop.current, 1, 12, dt);
    g.scale.x = g.scale.z = pop.current;
    if (1 - pop.current > 0.001) invalidate();
    g.visible = !(away && Math.abs(g.position.x - x) < 0.6);
    if (Math.abs(g.position.x - x) > 0.002 || Math.abs(g.rotation.y - ry) > 0.002) invalidate();
  });

  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 8 && !focused) onPick();
      }}
      onPointerOver={() => !focused && (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <Garment spec={spec} sway={sway} />
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 1.1]} />
        <meshBasicMaterial map={shadowMap} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Wind({ on, sway }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [on, invalidate]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    sway.uSway.value = damp(sway.uSway.value, on ? 1 : 0, 4, dt);
    if (on || sway.uSway.value > 0.01) {
      sway.uTime.value += dt;
      invalidate();
    }
  });
  return null;
}

function Room({ pattern, intensity, showRail }) {
  const mask = useMemo(() => createShadowTexture(pattern), [pattern]);
  useEffect(() => () => mask?.dispose(), [mask]);
  const opacity = SHADOW_INTENSITIES.find((s) => s.id === intensity)?.opacity ?? 0.28;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[14, 48]} />
        <meshBasicMaterial color="#E9E1D5" toneMapped={false} />
      </mesh>
      {/* Plinth ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
        <ringGeometry args={[0.78, 0.8, 96]} />
        <meshBasicMaterial color="#C9A45C" toneMapped={false} />
      </mesh>
      {mask && (
        <mesh position={[0, 1.35, -1.25]}>
          <planeGeometry args={[3.6, 3.6]} />
          <meshBasicMaterial color="#3a1a26" alphaMap={mask} transparent opacity={opacity} depthWrite={false} />
        </mesh>
      )}
      {showRail && (
        <mesh position={[0, 2.13, -0.35]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, 12, 12]} />
          <meshStandardMaterial color="#B8934E" metalness={0.75} roughness={0.3} />
        </mesh>
      )}
    </group>
  );
}

function Scene({
  activeWall, isFocused, focusedIndex, onSelectModel, customState,
  onSelectColor, onSelectWeave, onSelectEmbroidery, insets, spin, zoom,
}) {
  const aspect = useThree((s) => (s.size.width - insets.right) / Math.max(200, s.size.height - insets.bottom));
  const sway = useMemo(() => ({ uTime: { value: 0 }, uSway: { value: 0 } }), []);
  const shadowMap = useMemo(createContactShadow, []);
  const defaults = useMemo(() => DRESSROOM_MODELS.map(defaultsFor), []);
  const activeSpec = { ...customState, silhouette: DRESSROOM_MODELS[focusedIndex].silhouette };
  const showWall = !isFocused && ['weaves', 'sheilas', 'trims'].includes(activeWall);
  const narrow = aspect < 0.9;

  let view;
  if (showWall) {
    const count = { weaves: 4, sheilas: 6, trims: 5 }[activeWall];
    const cols = narrow ? 2 : activeWall === 'weaves' ? 4 : 3;
    const rows = Math.ceil(count / cols);
    view = { cols, w: cols * 0.66 + 0.1, h: rows * 0.94 + 0.3, y: Math.max(1.08, rows * 0.47 + 0.08) };
  } else if (isFocused) {
    view = { w: 1.2, h: 2.1, y: 1.01 };
  } else if (activeWall === 'room') {
    view = { w: narrow ? 3 : 5.4, h: 3, y: 1.1 };
  } else {
    view = { w: narrow ? 1.5 : 3.2, h: 2.55, y: 1.06 };
  }

  const count = DRESSROOM_MODELS.length;

  return (
    <>
      <color attach="background" args={['#F6F2EC']} />
      <hemisphereLight args={['#FFF8EE', '#B9A89A', 1.5]} />
      <directionalLight position={[2.2, 3.2, 2.6]} intensity={1.7} color="#FFF1DE" />
      <directionalLight position={[-2.8, 1.8, 1.2]} intensity={0.7} color="#E8E4F2" />
      <directionalLight position={[0.5, 2.6, -2.4]} intensity={1.6} />

      <CameraRig view={view} insets={insets} zoom={zoom} />
      <Wind on={customState.windSway} sway={sway} />
      <Room pattern={customState.shadowPattern} intensity={customState.shadowIntensity} showRail={!isFocused && !showWall} />

      {showWall ? (
        <WallDisplay
          wall={activeWall}
          cols={view.cols}
          centerY={view.y}
          customState={customState}
          onSelectWeave={onSelectWeave}
          onSelectColor={onSelectColor}
          onSelectEmbroidery={onSelectEmbroidery}
        />
      ) : (
        DRESSROOM_MODELS.map((model, i) => {
          // Shortest signed distance around the circular rack.
          const offset = ((((i - focusedIndex) % count) + count + Math.floor(count / 2)) % count) - Math.floor(count / 2);
          if (Math.abs(offset) > (activeWall === 'room' ? 3 : 2)) return null;
          return (
            <Slot
              key={model.id}
              offset={offset}
              active={offset === 0}
              focused={isFocused}
              spin={spin}
              sway={sway}
              shadowMap={shadowMap}
              spec={offset === 0 ? activeSpec : defaults[i]}
              onPick={() => onSelectModel(i)}
            />
          );
        })
      )}
    </>
  );
}

export default function ShowroomScene(props) {
  const { isFocused, focusedIndex, customState, insets = NO_INSETS } = props;
  const spin = useRef(0);
  const zoom = useRef(1);
  const pointers = useRef(new Map());
  const invalidate = useRef(() => {});
  const [supported] = useState(() => {
    try {
      const c = document.createElement('canvas');
      return Boolean(c.getContext('webgl2'));
    } catch {
      return false;
    }
  });

  // Reset view when the garment or facing changes.
  useEffect(() => {
    spin.current = customState.facingBack ? Math.PI : 0;
    invalidate.current();
  }, [customState.facingBack, focusedIndex, isFocused]);

  useEffect(() => {
    zoom.current = 1;
    invalidate.current();
  }, [focusedIndex, isFocused]);

  useEffect(() => () => (document.body.style.cursor = ''), []);

  if (!supported) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6">
        <div className="text-center">
          <img
            src={DRESSROOM_MODELS[focusedIndex].image}
            alt={DRESSROOM_MODELS[focusedIndex].name}
            className="mx-auto max-h-[45vh] rounded-3xl object-contain"
          />
          <p className="mt-3 text-sm text-obsidian/70">3D preview isn&apos;t available on this device.</p>
        </div>
      </div>
    );
  }

  const setZoom = (z) => {
    zoom.current = clamp(z, 0.85, 2.2);
    invalidate.current();
  };
  const spread = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const release = (e) => pointers.current.delete(e.pointerId);

  return (
    <div
      className="h-full w-full"
      style={{ touchAction: 'none' }}
      role="img"
      aria-label="3D abaya preview. Drag to rotate, pinch or scroll to zoom."
      onPointerDown={(e) => pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })}
      onPointerMove={(e) => {
        const prev = pointers.current.get(e.pointerId);
        if (!prev || !isFocused) return;
        if (e.pointerType === 'mouse' && e.buttons === 0) return release(e);
        const before = pointers.current.size === 2 ? spread() : 0;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (before) setZoom(zoom.current * (spread() / before));
        else {
          spin.current += (e.clientX - prev.x) * 0.012;
          invalidate.current();
        }
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onWheel={(e) => isFocused && setZoom(zoom.current * (e.deltaY > 0 ? 0.92 : 1.08))}
      onDoubleClick={() => {
        spin.current = 0;
        setZoom(1);
      }}
    >
      <Canvas
        frameloop="demand"
        dpr={window.matchMedia('(pointer: coarse)').matches ? [1, 1.5] : [1, 1.75]}
        camera={{ fov: FOV, near: 0.1, far: 60, position: [0, 1.2, 6] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={(state) => {
          state.gl.toneMapping = THREE.NeutralToneMapping;
          invalidate.current = state.invalidate;
        }}
      >
        <Scene {...props} insets={insets} spin={spin} zoom={zoom} />
      </Canvas>
    </div>
  );
}
