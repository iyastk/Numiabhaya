'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import ProceduralAbaya from './ProceduralAbaya';
import { createShadowTexture } from './ShadowBackdrop';
import {
  DRESSROOM_MODELS,
  COLOR_TAGS,
  WEAVE_OPTIONS,
  SHEILA_TONES,
  TRIMS_CARDS,
  SHADOW_INTENSITIES,
} from '@/src/data/dressroom';

const CAMERA_PRESETS = {
  room: { pos: [0, 1.85, 5.8], target: [0, 1.2, -0.8] },
  abayas: { pos: [0, 1.38, 1.9], target: [0, 1.25, -2.1] },
  weaves: { pos: [0.3, 1.45, 0.1], target: [3.8, 1.4, -0.4] },
  sheilas: { pos: [-0.3, 1.45, 0.1], target: [-3.8, 1.4, -0.4] },
  trims: { pos: [0, 1.45, 0.4], target: [0, 1.4, 3.8] },
  focused: { pos: [0.42, 1.34, 0.55], target: [0.38, 1.24, -2.0] },
};

function CameraRig({ activeWall, isFocused }) {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const key = isFocused ? 'focused' : activeWall;
    const preset = CAMERA_PRESETS[key] || CAMERA_PRESETS.room;
    desiredPos.set(...preset.pos);
    desiredTarget.set(...preset.target);

    camera.position.lerp(desiredPos, Math.min(1, delta * 4.5));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget, Math.min(1, delta * 4.5));
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={!isFocused}
      minDistance={1.8}
      maxDistance={7.5}
      minPolarAngle={Math.PI / 3.2}
      maxPolarAngle={Math.PI / 1.95}
    />
  );
}

function HangingColorTags({ selectedColorId, onSelectColor }) {
  const [hovered, setHovered] = useState(null);

  return (
    <group position={[0.92, 1.52, -1.9]}>
      {/* Mini Champagne-Gold Swatch Rail */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.26, 0.22, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.72, 12]} />
        <meshStandardMaterial color="#C9A45C" metalness={0.85} roughness={0.22} />
      </mesh>

      {COLOR_TAGS.map((tag, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = col * 0.22;
        const y = row === 0 ? 0.04 : -0.34;
        const active = tag.id === selectedColorId;

        return (
          <group
            key={tag.id}
            position={[x, y, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectColor(tag.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(tag.id);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHovered(null);
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Tiny Hook */}
            <mesh position={[0, 0.13, 0]}>
              <cylinderGeometry args={[0.004, 0.004, 0.08, 8]} />
              <meshStandardMaterial color="#C9A45C" metalness={0.8} roughness={0.25} />
            </mesh>
            {/* Miniature Vertical Color Swatch Tag */}
            <mesh scale={active || hovered === tag.id ? 1.12 : 1} castShadow>
              <boxGeometry args={[0.14, 0.22, 0.018]} />
              <meshStandardMaterial color={tag.hex} roughness={0.55} />
            </mesh>
            {active && (
              <mesh position={[0, 0, -0.002]}>
                <boxGeometry args={[0.165, 0.245, 0.01]} />
                <meshStandardMaterial color="#C9A45C" metalness={0.75} roughness={0.25} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

function BoutiqueRoom({
  activeWall,
  isFocused,
  focusedIndex,
  onSelectModel,
  customState,
  onSelectColor,
  onSelectWeave,
  onSelectEmbroidery,
}) {
  const shadowTex = useMemo(
    () => createShadowTexture(customState.shadowPattern),
    [customState.shadowPattern]
  );
  const shadowOpacity =
    SHADOW_INTENSITIES.find((s) => s.id === customState.shadowIntensity)?.opacity ?? 0.28;

  const activeWeave =
    WEAVE_OPTIONS.find((w) => w.id === customState.weaveId) || WEAVE_OPTIONS[0];
  const activeColor =
    COLOR_TAGS.find((c) => c.id === customState.colorId) || COLOR_TAGS[0];

  return (
    <group>
      {/* Warm Ivory Architectural Walls & Matte Stone Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#EDE6DC" roughness={0.92} />
      </mesh>

      {/* Back Wall (Abaya Rack Wall, z = -3.2) */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[10, 4.6]} />
        <meshStandardMaterial color="#F9F6F2" roughness={0.88} />
      </mesh>

      {/* Architectural Studio Shadow Projection Behind Focused Abaya */}
      {isFocused && shadowTex && (
        <mesh position={[0, 1.55, -3.18]}>
          <planeGeometry args={[4.4, 3.3]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            opacity={shadowOpacity}
            blending={THREE.MultiplyBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Soft Room Dimming Scrim in Mode B */}
      {isFocused && (
        <mesh position={[0, 1.6, -2.75]}>
          <planeGeometry args={[10, 4.5]} />
          <meshBasicMaterial color="#F9F6F2" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      )}

      {/* Centered NOOMI ABAYAS Serif Wordmark Above Main Rack */}
      {!isFocused && (
        <Text
          position={[0, 3.05, -3.15]}
          fontSize={0.28}
          letterSpacing={0.22}
          color="#1E0A13"
          anchorX="center"
          anchorY="middle"
        >
          NOOMI ABAYAS
        </Text>
      )}

      {/* Brushed Champagne-Gold Main Hanging Rail */}
      <mesh position={[0, 2.42, -2.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 5.2, 20]} />
        <meshStandardMaterial color="#C9A45C" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Rail Floor Supports */}
      {[-2.5, 2.5].map((xPos) => (
        <mesh key={xPos} position={[xPos, 1.21, -2.1]}>
          <cylinderGeometry args={[0.02, 0.02, 2.42, 16]} />
          <meshStandardMaterial color="#C9A45C" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {/* WALL 1: Abaya Rack Models */}
      {DRESSROOM_MODELS.map((model, idx) => {
        if (isFocused && idx !== focusedIndex) return null;

        const isCurrent = idx === focusedIndex;
        const offset = idx - focusedIndex;
        const targetPos = isFocused
          ? [0, 1.24, -1.95]
          : [offset * 0.72, 1.24, isCurrent ? -1.94 : -2.14];
        const targetRot = isFocused
          ? 0
          : isCurrent
          ? 0
          : offset < 0
          ? 1.05
          : -1.05;

        const modelColor = isCurrent
          ? activeColor
          : COLOR_TAGS.find((c) => c.id === model.defaultColorId) || COLOR_TAGS[0];
        const modelWeave = isCurrent
          ? activeWeave
          : WEAVE_OPTIONS.find((w) => w.id === model.defaultWeaveId) || WEAVE_OPTIONS[0];

        return (
          <ProceduralAbaya
            key={model.id}
            colorHex={modelColor.hex}
            trimHex={modelColor.trimHex}
            roughness={modelWeave.roughness}
            metalness={modelWeave.metalness}
            sheen={modelWeave.sheen}
            silhouette={model.silhouette}
            sleeveStyle={isCurrent ? customState.sleeveStyle : model.defaultSleeve}
            frontOpen={isCurrent ? customState.frontOpen : model.defaultFront}
            tieBelt={isCurrent ? customState.tieBelt : false}
            nursingZip={isCurrent ? customState.nursingZip : false}
            embroidery={isCurrent ? customState.embroidery : model.defaultEmbroidery}
            neckLabelText={isCurrent ? customState.neckLabelText : 'NOOMI ABAYAS'}
            motifUrl={isCurrent ? customState.motifUrl : ''}
            windSway={isFocused && customState.windSway}
            facingBack={isFocused && customState.facingBack}
            targetPosition={targetPos}
            targetRotationY={targetRot}
            opacity={isCurrent || isFocused ? 1 : 0.78}
            onClick={(e) => {
              e.stopPropagation();
              onSelectModel(idx);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          />
        );
      })}

      {/* Mode B: Hanging Color-Variant Swatch Tags */}
      {isFocused && (
        <HangingColorTags
          selectedColorId={customState.colorId}
          onSelectColor={onSelectColor}
        />
      )}

      {/* WALL 2 (+X): Nidha Weaves Oak Display Wall */}
      <group position={[4.2, 0, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 2.2, 0]} receiveShadow>
          <planeGeometry args={[7, 4.6]} />
          <meshStandardMaterial color="#F5F0E8" roughness={0.9} />
        </mesh>
        <Text position={[0, 2.75, 0.05]} fontSize={0.2} letterSpacing={0.14} color="#1E0A13">
          NIDHA WEAVES
        </Text>
        {/* Oak Backing Shelf */}
        <mesh position={[0, 1.45, 0.06]} castShadow>
          <boxGeometry args={[3.8, 1.8, 0.08]} />
          <meshStandardMaterial color="#9C744E" roughness={0.7} />
        </mesh>
        {WEAVE_OPTIONS.map((w, i) => {
          const x = -1.25 + i * 0.84;
          const active = customState.weaveId === w.id;
          return (
            <group
              key={w.id}
              position={[x, 1.45, 0.14]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectWeave(w.id);
              }}
            >
              <mesh castShadow>
                <boxGeometry args={[0.64, 1.15, 0.05]} />
                <meshPhysicalMaterial
                  color={active ? '#1E0A13' : '#2C1B22'}
                  roughness={w.roughness}
                  sheen={w.sheen}
                />
              </mesh>
              <Text position={[0, -0.72, 0.04]} fontSize={0.075} color="#F9F6F2">
                {w.name}
              </Text>
            </group>
          );
        })}
      </group>

      {/* WALL 3 (-X): Sheilas & Hijabs Oak Cubby Shelves */}
      <group position={[-4.2, 0, -0.4]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 2.2, 0]} receiveShadow>
          <planeGeometry args={[7, 4.6]} />
          <meshStandardMaterial color="#F5F0E8" roughness={0.9} />
        </mesh>
        <Text position={[0, 2.75, 0.05]} fontSize={0.2} letterSpacing={0.14} color="#1E0A13">
          SHEILAS &amp; HIJABS
        </Text>
        {/* 2 Oak Cubby Shelves */}
        {[1.15, 1.85].map((yPos) => (
          <mesh key={yPos} position={[0, yPos, 0.16]} castShadow>
            <boxGeometry args={[3.4, 0.06, 0.42]} />
            <meshStandardMaterial color="#9C744E" roughness={0.7} />
          </mesh>
        ))}
        {SHEILA_TONES.map((s, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = -0.95 + col * 0.95;
          const y = row === 0 ? 1.98 : 1.28;
          return (
            <group key={s.name} position={[x, y, 0.22]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.11, 0.11, 0.56, 20]} />
                <meshStandardMaterial color={s.hex} roughness={0.65} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* WALL 4 (+Z): Trims & Embroidery Showcase Wall */}
      <group position={[0, 0, 4.2]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 2.2, 0]} receiveShadow>
          <planeGeometry args={[9, 4.6]} />
          <meshStandardMaterial color="#F5F0E8" roughness={0.9} />
        </mesh>
        <Text position={[0, 2.75, 0.05]} fontSize={0.2} letterSpacing={0.14} color="#1E0A13">
          TRIMS &amp; EMBROIDERY
        </Text>
        {TRIMS_CARDS.map((card, i) => {
          const x = -1.6 + i * 0.8;
          return (
            <group
              key={card.title}
              position={[x, 1.48, 0.1]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectEmbroidery(
                  i === 0 ? 'Minimal Zari Piping' : i === 1 || i === 2 ? 'Botanical Cuffs' : 'Full Occasion Work'
                );
              }}
            >
              <mesh castShadow>
                <boxGeometry args={[0.66, 0.96, 0.05]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.16, 0.035]}>
                <boxGeometry args={[0.48, 0.36, 0.02]} />
                <meshStandardMaterial color={card.color} metalness={0.35} roughness={0.4} />
              </mesh>
              <Text
                position={[0, -0.22, 0.04]}
                fontSize={0.055}
                maxWidth={0.58}
                textAlign="center"
                color="#1E0A13"
              >
                {card.title}
              </Text>
            </group>
          );
        })}
      </group>

      <ContactShadows position={[0, 0.01, -1.95]} opacity={0.35} scale={8} blur={2.2} far={3} />
      <CameraRig activeWall={activeWall} isFocused={isFocused} />
    </group>
  );
}

export default function ShowroomScene(props) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.85, 5.8], fov: 42 }}
      className="h-full w-full touch-none"
    >
      <color attach="background" args={['#F9F6F2']} />
      <ambientLight intensity={0.85} color="#FFFBF4" />
      <directionalLight
        position={[3.5, 5.5, 4.2]}
        intensity={1.35}
        color="#FFF7E8"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-3, 2.5, 1.5]} intensity={0.65} color="#F9F6F2" />
      <BoutiqueRoom {...props} />
    </Canvas>
  );
}

