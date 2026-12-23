import * as THREE from 'three';

/**
 * Generates an architectural studio shadow CanvasTexture projected softly
 * onto the ivory wall behind the focused abaya.
 */
export function createShadowTexture(pattern = 'None') {
  if (typeof document === 'undefined' || pattern === 'None') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm illuminated background (white = light, dark = shadow)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = 'rgba(30, 10, 19, 0.72)';

  if (pattern === 'Arched Window') {
    // Dark frame surrounding an arched sunlit window
    ctx.fillRect(0, 0, 512, 512);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(256, 200, 140, Math.PI, 0, false);
    ctx.lineTo(396, 470);
    ctx.lineTo(116, 470);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // Mullion bars
    ctx.fillStyle = 'rgba(30, 10, 19, 0.65)';
    ctx.fillRect(250, 60, 12, 410);
    ctx.fillRect(116, 240, 280, 12);
  } else if (pattern === 'Sash') {
    ctx.fillRect(0, 0, 512, 512);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(70, 50, 165, 190);
    ctx.fillRect(277, 50, 165, 190);
    ctx.fillRect(70, 265, 165, 190);
    ctx.fillRect(277, 265, 165, 190);
    ctx.globalCompositeOperation = 'source-over';
  } else if (pattern === 'Blind') {
    for (let y = 20; y < 512; y += 38) {
      ctx.fillRect(0, y, 512, 16);
    }
  } else if (pattern === 'Palm') {
    // Diagonal botanical palm frond shadows
    ctx.save();
    ctx.translate(420, 80);
    ctx.rotate(-0.45);
    for (let i = -5; i <= 6; i++) {
      ctx.beginPath();
      ctx.ellipse(-i * 38, Math.abs(i) * 28 + 110, 14, 155, i * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Convert to a soft-edged alpha mask (white = shadow) for use as an alphaMap.
  const mask = document.createElement('canvas');
  mask.width = 512;
  mask.height = 512;
  const out = mask.getContext('2d');
  out.fillStyle = '#000';
  out.fillRect(0, 0, 512, 512);
  out.filter = 'invert(1) blur(7px)';
  out.globalCompositeOperation = 'lighter';
  out.drawImage(canvas, 0, 0);
  out.filter = 'none';
  // Feather the outer edge so the projection has no visible rectangle.
  out.globalCompositeOperation = 'multiply';
  const fade = out.createRadialGradient(256, 256, 130, 256, 256, 256);
  fade.addColorStop(0, '#fff');
  fade.addColorStop(1, '#000');
  out.fillStyle = fade;
  out.fillRect(0, 0, 512, 512);

  return new THREE.CanvasTexture(mask);
}

/**
 * Generates an inner woven neck label CanvasTexture showing the customer's
 * custom neck tag text (e.g. bride's initials / custom gift tag).
 */
export function createNeckLabelTexture(labelText = 'NOOMI ABAYAS') {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#F7F2E9';
  ctx.fillRect(0, 0, 256, 96);

  ctx.strokeStyle = '#C9A45C';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 84);

  ctx.fillStyle = '#1E0A13';
  ctx.font = '600 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const clean = (labelText || 'NOOMI ABAYAS').slice(0, 22).toUpperCase();
  ctx.fillText(clean, 128, 42);

  ctx.fillStyle = '#8C6B2F';
  ctx.font = '500 11px sans-serif';
  ctx.fillText('CHEMMAD BESPOKE', 128, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

