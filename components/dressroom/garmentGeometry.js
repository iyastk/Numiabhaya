/**
 * Procedural abaya geometry. Everything is generated at runtime, so the
 * showroom needs no model downloads. Units: hem at y=0, shoulders at ~1.6.
 */
import * as THREE from 'three';

const { lerp, smoothstep, clamp } = THREE.MathUtils;
const TAU = Math.PI * 2;

/** Piecewise-smooth interpolation over [y, value] stops sorted by descending y. */
function profile(stops, y) {
  if (y >= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [y1, v1] = stops[i];
    if (y >= y1) {
      const [y0, v0] = stops[i - 1];
      return lerp(v1, v0, smoothstep(y, y1, y0));
    }
  }
  return stops[stops.length - 1][1];
}

/** Build an indexed surface from fn(u, v, target). */
export function surface(fn, nu, nv) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
  const uv = new Float32Array((nu + 1) * (nv + 1) * 2);
  const idx = [];
  const p = new THREE.Vector3();
  for (let j = 0, k = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++, k++) {
      fn(i / nu, j / nv, p);
      pos.set([p.x, p.y, p.z], k * 3);
      uv.set([i / nu, 1 - j / nv], k * 2);
      if (i < nu && j < nv) {
        const a = k;
        const b = k + nu + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const SILHOUETTES = {
  aline: { waist: 0.2, hemX: 0.47, hemZ: 0.33, folds: 13, amp: 0.085, shoulder: 0.235 },
  kaftan: { waist: 0.285, hemX: 0.52, hemZ: 0.25, folds: 28, amp: 0.05, shoulder: 0.25, knife: true },
  bisht: { waist: 0.3, hemX: 0.54, hemZ: 0.31, folds: 9, amp: 0.07, shoulder: 0.29 },
  trench: { waist: 0.195, hemX: 0.37, hemZ: 0.27, folds: 8, amp: 0.035, shoulder: 0.25 },
};

export const getShape = (silhouette) => SILHOUETTES[silhouette] || SILHOUETTES.aline;

/** Returns point(theta, y, scale) on the body. theta=0 faces the camera. */
export function bodyPoint(shape) {
  const rx = [
    [1.69, 0.062], [1.63, 0.15], [1.57, shape.shoulder], [1.42, shape.shoulder * 0.94],
    [1.1, shape.waist], [0.6, (shape.waist + shape.hemX) / 2], [0, shape.hemX],
  ];
  const rz = [
    [1.69, 0.055], [1.6, 0.11], [1.4, 0.15], [1.1, 0.135], [0.6, (0.14 + shape.hemZ) / 2], [0, shape.hemZ],
  ];
  return (theta, y, scale = 1, out = new THREE.Vector3()) => {
    const drape = Math.pow(clamp((1.3 - y) / 1.3, 0, 1), 1.3);
    let wave = Math.sin(theta * shape.folds + Math.sin(theta * 3) * 1.2);
    if (shape.knife) wave = Math.asin(Math.sin(theta * shape.folds)) * 0.75;
    const f = (1 + shape.amp * drape * wave + 0.025 * drape * Math.sin(theta * 5 + y * 4)) * scale;
    return out.set(Math.sin(theta) * profile(rx, y) * f, y, Math.cos(theta) * profile(rz, y) * f);
  };
}

/** Half-width (radians) of the front opening at height y. */
export const openGap = (open, y) => (open ? 0.015 + 0.2 * smoothstep(1.55 - y, 0, 1.4) : 0);

/** A band of the body between two heights, honouring the front opening. */
export function bodyBand(shape, { open = false, top = 1.69, bottom = 0.02, scale = 1, nu = 144, nv = 56 } = {}) {
  const pt = bodyPoint(shape);
  return surface(
    (u, v, p) => {
      const y = lerp(top, bottom, v);
      const g = openGap(open, y);
      pt(g + u * (TAU - g * 2), y, scale, p);
    },
    nu,
    nv
  );
}

/** A thin raised cord following a list of points. */
export function cord(points, radius = 0.007) {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, Math.min(220, points.length * 3), radius, 6, false);
}

export function bodyEdge(shape, open, y, scale = 1.008) {
  const pt = bodyPoint(shape);
  const g = openGap(open, y);
  return Array.from({ length: 97 }, (_, i) => pt(g + (i / 96) * (TAU - g * 2), y, scale));
}

export function frontEdge(shape, open, side, top = 1.62, bottom = 0.02, offset = 0) {
  const pt = bodyPoint(shape);
  return Array.from({ length: 40 }, (_, i) => {
    const y = lerp(top, bottom, i / 39);
    return pt(side * (openGap(open, y) + offset), y, 1.012);
  });
}

/* ---------- Sleeves ---------- */

const SLEEVES = {
  'Flared Bell': { r: [[0, 0.083], [0.55, 0.062], [1, 0.155]], flat: 0.75 },
  Straight: { r: [[0, 0.085], [1, 0.062]], flat: 0.85 },
  Cuffed: { r: [[0, 0.085], [0.72, 0.105], [0.88, 0.05], [1, 0.047]], flat: 0.9 },
  'Kaftan/Wide': { r: [[0, 0.095], [0.5, 0.17], [1, 0.21]], flat: 0.38 },
  'Lace-trimmed': { r: [[0, 0.085], [1, 0.085]], flat: 0.8 },
};

function sleeveFrame(shape, side, wide) {
  const sx = shape.shoulder - 0.055;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * sx, 1.54, 0),
    new THREE.Vector3(side * (sx + (wide ? 0.17 : 0.11)), 1.27, 0.01),
    new THREE.Vector3(side * (sx + (wide ? 0.31 : 0.19)), 0.9, 0.05),
  ]);
  return { curve, frames: curve.computeFrenetFrames(64, false) };
}

export function sleeve(shape, style, side, { from = 0, to = 1, scale = 1, nu = 48, nv = 40 } = {}) {
  const def = SLEEVES[style] || SLEEVES.Straight;
  const { curve, frames } = sleeveFrame(shape, side, style === 'Kaftan/Wide');
  const stops = def.r.map(([t, r]) => [-t, r]);
  const forward = new THREE.Vector3(0, 0, 1);
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();
  const geometry = surface(
    (u, v, p) => {
      const t = lerp(from, to, v);
      const r = profile(stops, -t) * scale;
      const tangent = frames.tangents[Math.round(t * 64)];
      b.copy(forward).addScaledVector(tangent, -forward.dot(tangent)).normalize();
      n.crossVectors(b, tangent).normalize();
      const a = u * TAU;
      const fold = 1 + 0.05 * t * Math.sin(a * 7);
      curve.getPoint(t, p)
        .addScaledVector(n, Math.cos(a) * r * fold)
        .addScaledVector(b, Math.sin(a) * r * def.flat * fold);
    },
    nu,
    nv
  );
  return geometry;
}

/** Ring of points around a sleeve at parameter t, plus the wrist anchor. */
export function sleeveRing(shape, style, side, t = 0.995) {
  const def = SLEEVES[style] || SLEEVES.Straight;
  const { curve, frames } = sleeveFrame(shape, side, style === 'Kaftan/Wide');
  const r = profile(def.r.map(([s, v]) => [-s, v]), -t) * 1.02;
  const c = curve.getPoint(t);
  const tangent = frames.tangents[Math.round(t * 64)];
  const b = new THREE.Vector3(0, 0, 1).addScaledVector(tangent, -tangent.z).normalize();
  const n = new THREE.Vector3().crossVectors(b, tangent).normalize();
  const points = Array.from({ length: 49 }, (_, i) => {
    const a = (i / 48) * TAU;
    const fold = 1 + 0.05 * t * Math.sin(a * 7);
    return c.clone().addScaledVector(n, Math.cos(a) * r * fold).addScaledVector(b, Math.sin(a) * r * def.flat * fold);
  });
  return { points, wrist: curve.getPoint(1).addScaledVector(curve.getTangent(1), 0.035), tangent: curve.getTangent(1) };
}

/* ---------- Sheila ---------- */

export function sheila() {
  const rx = [
    [2.0, 0.004], [1.985, 0.062], [1.94, 0.106], [1.86, 0.116], [1.79, 0.098],
    [1.73, 0.09], [1.66, 0.19], [1.57, 0.268], [1.38, 0.285],
  ];
  const rz = [
    [2.0, 0.004], [1.985, 0.064], [1.94, 0.112], [1.86, 0.122], [1.79, 0.108],
    [1.73, 0.095], [1.66, 0.13], [1.55, 0.175], [1.38, 0.195],
  ];
  return surface(
    (u, v, p) => {
      // Back of the drape is shorter than the front.
      const a = u * TAU;
      const hem = 1.47 - 0.09 * Math.pow(Math.max(0, Math.cos(a - 0.35)), 2);
      const y = lerp(2.0, hem, v);
      const face = y > 1.755 && y < 1.962 ? 0.95 * Math.pow(Math.sin((Math.PI * (y - 1.755)) / 0.207), 0.55) : 0;
      const theta = face + u * (TAU - face * 2);
      const fold = 1 + 0.06 * smoothstep(1.7 - y, 0, 0.3) * Math.sin(theta * 9 + y * 14);
      p.set(Math.sin(theta) * profile(rx, y) * fold, y, Math.cos(theta) * profile(rz, y) * fold);
    },
    96,
    48
  );
}
