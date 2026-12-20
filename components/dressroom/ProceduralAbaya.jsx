'use client';

import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createNeckLabelTexture } from './ShadowBackdrop';

/**
 * Modular Procedural 3D Hanging Abaya Component
 * Designed so real .glb/.gltf abaya models can be swapped in cleanly later.
 */
export default function ProceduralAbaya({
  colorHex = '#1E0A13',
  trimHex = '#C9A45C',
  roughness = 0.44,
  metalness = 0.08,
  sheen = 0.55,
  silhouette = 'aline',
  sleeveStyle = 'Flared Bell',
  frontOpen = 'Open',
  tieBelt = false,
  nursingZip = false,
  embroidery = 'None',
  neckLabelText = 'NOOMI ABAYAS',
  motifUrl = '',
  windSway = false,
  facingBack = false,
  targetRotationY = 0,
  targetPosition = [0, 0, 0],
  opacity = 1,
  onClick,
  onPointerOver,
  onPointerOut,
}) {
  const groupRef = useRef(null);
  const skirtRef = useRef(null);
  const [motifTexture, setMotifTexture] = useState(null);

  const neckTex = useMemo(() => createNeckLabelTexture(neckLabelText), [neckLabelText]);

  useEffect(() => {
    if (!motifUrl) {
      setMotifTexture(null);
      return;
    }
    const loader = new THREE.TextureLoader();
    loader.load(
      motifUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setMotifTexture(tex);
      },
      undefined,
      () => setMotifTexture(null)
    );
  }, [motifUrl]);

  // Sculpted flowing abaya body geometry with subtle fabric folds
  const bodyGeo = useMemo(() => {
    const radialSegs = 40;
    const heightSegs = 28;
    const geo = new THREE.CylinderGeometry(0.19, 0.46, 1.85, radialSegs, heightSegs, true);
    const pos = geo.attributes.position;

    const flareMult =
      silhouette === 'bisht' ? 1.25 : silhouette === 'kaftan' ? 1.15 : silhouette === 'trench' ? 0.92 : 1.0;
    const pleatAmp = silhouette === 'kaftan' ? 0.022 : 0.012;
    const pleatFreq = silhouette === 'kaftan' ? 14 : 8;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      const y = pos.getY(i);
      let z = pos.getZ(i);

      // Normalized vertical progress: 0 at top shoulder (+0.925), 1 at hem (-0.925)
      const t = (0.925 - y) / 1.85;
      const angle = Math.atan2(z, x);
      const pleat = Math.sin(angle * pleatFreq) * pleatAmp * (0.3 + t * 0.9);

      // Flatten depth slightly like a real hanging garment
      z *= 0.62;
      x *= 1.05 * (1 + t * 0.14 * flareMult);

      pos.setXYZ(i, x + Math.cos(angle) * pleat, y, z + Math.sin(angle) * pleat * 0.6);
    }
    geo.computeVertexNormals();
    return geo;
  }, [silhouette]);

  // Sleeve geometry adapting to sleeveStyle
  const sleeveParams = useMemo(() => {
    switch (sleeveStyle) {
      case 'Kaftan/Wide':
        return { topR: 0.14, botR: 0.24, len: 0.72, angle: 0.48 };
      case 'Flared Bell':
        return { topR: 0.095, botR: 0.175, len: 0.75, angle: 0.36 };
      case 'Cuffed':
        return { topR: 0.09, botR: 0.075, len: 0.76, angle: 0.28 };
      case 'Lace-trimmed':
        return { topR: 0.095, botR: 0.14, len: 0.75, angle: 0.32 };
      default: // Straight
        return { topR: 0.095, botR: 0.105, len: 0.75, angle: 0.28 };
    }
  }, [sleeveStyle]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Smoothly interpolate position & Y rotation (rack browsing + FRONT/BACK 180deg flip)
    const desiredRotY = targetRotationY + (facingBack ? Math.PI : 0);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      desiredRotY,
      Math.min(1, delta * 7)
    );
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetPosition[0],
      Math.min(1, delta * 7)
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetPosition[1],
      Math.min(1, delta * 7)
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetPosition[2],
      Math.min(1, delta * 7)
    );

    // Gentle wind sway motion when toggled on
    if (skirtRef.current) {
      if (windSway) {
        const t = state.clock.getElapsedTime();
        skirtRef.current.rotation.z = Math.sin(t * 1.4) * 0.025;
        skirtRef.current.rotation.x = Math.cos(t * 1.1) * 0.018;
      } else {
        skirtRef.current.rotation.z = THREE.MathUtils.lerp(skirtRef.current.rotation.z, 0, delta * 5);
        skirtRef.current.rotation.x = THREE.MathUtils.lerp(skirtRef.current.rotation.x, 0, delta * 5);
      }
    }
  });

  const hasZari = embroidery !== 'None';
  const hasCuffs = embroidery === 'Botanical Cuffs' || embroidery === 'Full Occasion Work';
  const hasFullHem = embroidery === 'Full Occasion Work';

  return (
    <group
      ref={groupRef}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      {/* Brushed Champagne Gold Hook */}
      <mesh position={[0, 1.14, 0]}>
        <torusGeometry args={[0.042, 0.008, 12, 24, Math.PI * 1.4]} />
        <meshStandardMaterial color="#C9A45C" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.07, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.08, 10]} />
        <meshStandardMaterial color="#C9A45C" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Warm Oak Wooden Hanger */}
      <group position={[0, 0.99, 0]}>
        <mesh rotation={[0, 0, 0.28]} position={[-0.14, -0.02, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 0.3, 12]} />
          <meshStandardMaterial color="#9C744E" roughness={0.65} />
        </mesh>
        <mesh rotation={[0, 0, -0.28]} position={[0.14, -0.02, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 0.3, 12]} />
          <meshStandardMaterial color="#9C744E" roughness={0.65} />
        </mesh>
      </group>

      {/* Inner Woven Neck Label (Visible at back inner collar & front neck opening) */}
      {neckTex && (
        <mesh position={[0, 0.88, -0.095]} rotation={[0, 0, 0]}>
          <planeGeometry args={[0.12, 0.045]} />
          <meshBasicMaterial map={neckTex} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Main Garment Assembly */}
      <group ref={skirtRef}>
        {/* Abaya Body */}
        <mesh geometry={bodyGeo} position={[0, 0.02, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={colorHex}
            roughness={roughness}
            metalness={metalness}
            sheen={sheen}
            sheenColor="#FFFFFF"
            side={THREE.DoubleSide}
            transparent={opacity < 1}
            opacity={opacity}
          />
        </mesh>

        {/* Left & Right Sleeves */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 0.23, 0.82, 0]}
            rotation={[0, 0, side * -sleeveParams.angle]}
          >
            <mesh position={[side * 0.14, -0.34, 0]} castShadow receiveShadow>
              <cylinderGeometry
                args={[sleeveParams.topR, sleeveParams.botR, sleeveParams.len, 24, 8, true]}
              />
              <meshPhysicalMaterial
                color={colorHex}
                roughness={roughness}
                metalness={metalness}
                sheen={sheen}
                sheenColor="#FFFFFF"
                side={THREE.DoubleSide}
                transparent={opacity < 1}
                opacity={opacity}
              />
            </mesh>

            {/* Sleeve Cuff Embroidery / Lace Trim */}
            {(hasCuffs || sleeveStyle === 'Lace-trimmed' || sleeveStyle === 'Cuffed') && (
              <mesh position={[side * 0.14, -0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[sleeveParams.botR * 0.96, 0.012, 10, 28]} />
                <meshStandardMaterial
                  color={sleeveStyle === 'Lace-trimmed' ? '#EFECE6' : trimHex}
                  metalness={0.55}
                  roughness={0.3}
                />
              </mesh>
            )}
          </group>
        ))}

        {/* Open Front Placket / Lapel Piping */}
        {frontOpen === 'Open' && (
          <group position={[0, 0.02, 0.18]}>
            <mesh position={[-0.028, 0, 0]}>
              <boxGeometry args={[0.014, 1.82, 0.012]} />
              <meshStandardMaterial color={hasZari ? trimHex : colorHex} metalness={hasZari ? 0.5 : 0.1} roughness={0.35} />
            </mesh>
            <mesh position={[0.028, 0, 0]}>
              <boxGeometry args={[0.014, 1.82, 0.012]} />
              <meshStandardMaterial color={hasZari ? trimHex : colorHex} metalness={hasZari ? 0.5 : 0.1} roughness={0.35} />
            </mesh>
          </group>
        )}

        {/* Concealed Nursing Zip Placket Accent */}
        {nursingZip && (
          <mesh position={[0, 0.45, 0.165]}>
            <boxGeometry args={[0.012, 0.42, 0.01]} />
            <meshStandardMaterial color={trimHex} metalness={0.7} roughness={0.25} />
          </mesh>
        )}

        {/* Tie Waist Belt */}
        {tieBelt && (
          <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.25, 0.018, 12, 36]} />
            <meshPhysicalMaterial color={colorHex} roughness={roughness} sheen={sheen} />
          </mesh>
        )}

        {/* Full Occasion Hem Gold Border */}
        {hasFullHem && (
          <mesh position={[0, -0.89, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.47, 0.012, 10, 48]} />
            <meshStandardMaterial color={trimHex} metalness={0.65} roughness={0.28} />
          </mesh>
        )}

        {/* Custom Uploaded Motif Panel on Chest / Lapel */}
        {motifTexture && (
          <mesh position={[0.11, 0.52, 0.175]}>
            <planeGeometry args={[0.16, 0.16]} />
            <meshBasicMaterial map={motifTexture} transparent side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
}

