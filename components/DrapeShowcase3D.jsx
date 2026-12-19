'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Sparkles, Move3d } from 'lucide-react';
import * as THREE from 'three';

function NidhaDrapeMesh() {
  const meshRef = useRef(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.y = Math.sin(t * 0.4) * 0.15;
  });

  const geom = React.useMemo(() => {
    const g = new THREE.PlaneGeometry(2.2, 3.2, 24, 32);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const wave = Math.sin(x * 3.1 + y * 1.4) * 0.22;
      const flare = (1.6 - y) * 0.12 * Math.sin(x * 2.5);
      pos.setZ(i, wave + flare);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh ref={meshRef} geometry={geom} castShadow>
      <meshStandardMaterial
        color="#2E111E"
        roughness={0.38}
        metalness={0.18}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function CssTiltFallback() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const nx = (clientX - rect.left) / rect.width - 0.5;
    const ny = (clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 18, y: nx * 18 });
  };

  return (
    <div
      onMouseMove={handleMove}
      onTouchMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative h-80 w-full flex items-center justify-center perspective-[900px]"
    >
      <div
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 150ms ease-out',
        }}
        className="h-72 w-56 rounded-3xl bg-gradient-to-br from-plum via-plum-deep to-obsidian p-4 shadow-2xl border border-gold/40 flex flex-col justify-between"
      >
        <span className="text-[10px] uppercase tracking-[0.25em] text-gold">
          Imported Nidha 3D
        </span>
        <img
          src="/images/hero-plum.jpg"
          alt="3D Interactive Nidha Abaya Drape"
          className="h-44 w-full object-contain"
        />
        <p className="font-editorial text-sm text-alabaster text-center">
          Smooth Fluid Drape
        </p>
      </div>
    </div>
  );
}

export default function DrapeShowcase3D() {
  const [webglSupported, setWebglSupported] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('webgl2');
      const lowPower = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
      setWebglSupported(Boolean(gl) && !lowPower);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  return (
    <section id="custom-atelier" className="py-12 md:py-20 bg-plum text-alabaster">
      <div className="mx-auto max-w-7xl px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3.5 py-1 text-xs uppercase tracking-[0.24em] text-gold">
            <Sparkles className="h-3.5 w-3.5" />
            Interactive Fabric Physics
          </span>
          <h2 className="font-editorial text-3xl md:text-5xl font-semibold mt-3 leading-tight">
            Weightless Imported Nidha. Sculpted for Movement.
          </h2>
          <p className="mt-4 text-base text-alabaster/80 leading-relaxed">
            Drag or touch the 3D drape showcase to inspect the fluid sheen and pleated fall of our
            signature Korean &amp; Dubai Nidha. Soft, breathable, and tailored to your exact length
            in Chemmad, Malappuram.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {[
              'Soft & Lightweight',
              'Breathable All-Season',
              'Smooth Non-Cling Finish',
              'Custom Length & Cut',
            ].map((feat) => (
              <div
                key={feat}
                className="rounded-2xl border border-gold/25 bg-white/5 px-4 py-3 text-alabaster/90"
              >
                {feat}
              </div>
            ))}
          </div>
        </div>

        <div className="relative rounded-3xl border border-gold/30 bg-gradient-to-b from-alabaster/10 to-obsidian/50 p-4 overflow-hidden">
          <div className="flex items-center justify-between text-xs text-gold/90 mb-2 px-2">
            <span className="inline-flex items-center gap-1.5">
              <Move3d className="h-4 w-4" />
              Touch-Draggable 3D Drape
            </span>
            <span>On-Demand GPU Mode</span>
          </div>

          {webglSupported ? (
            <div className="h-80 w-full cursor-grab active:cursor-grabbing">
              <Canvas
                frameloop="demand"
                dpr={[1, 2]}
                camera={{ position: [0, 0, 4.2], fov: 42 }}
              >
                <ambientLight intensity={0.75} />
                <directionalLight position={[3, 4, 5]} intensity={1.4} color="#DEC288" />
                <pointLight position={[-3, -2, 3]} intensity={0.8} color="#F9F6F2" />
                <NidhaDrapeMesh />
                <OrbitControls enableZoom={false} enablePan={false} />
              </Canvas>
            </div>
          ) : (
            <CssTiltFallback />
          )}
        </div>
      </div>
    </section>
  );
}

