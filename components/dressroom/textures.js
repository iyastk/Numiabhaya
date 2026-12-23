import * as THREE from 'three';

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Transparent embroidery band, tiled around hems and cuffs. */
export function createMotifTexture(color, dense = false, repeat = 14) {
  const tex = canvasTexture(128, 64, (ctx) => {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.fillRect(0, 3, 128, 3);
    ctx.fillRect(0, 58, 128, 3);
    // Vine
    ctx.beginPath();
    for (let x = 0; x <= 128; x += 4) ctx.lineTo(x, 32 + Math.sin((x / 128) * Math.PI * 2) * 10);
    ctx.stroke();
    [[32, 26, -0.6], [96, 38, -0.6], [56, 44, 0.7], [118, 20, 0.7]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 4.5, r, 0, Math.PI * 2);
      ctx.fill();
    });
    if (dense) {
      for (let x = 8; x < 128; x += 16) {
        ctx.beginPath();
        ctx.arc(x, 13, 3, 0, Math.PI * 2);
        ctx.arc(x + 8, 51, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(repeat, 1);
  return tex;
}

export function createContactShadow() {
  return canvasTexture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(30,10,19,0.38)');
    g.addColorStop(1, 'rgba(30,10,19,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
}

export function createTextTexture(title, sub = '') {
  return canvasTexture(384, 112, (ctx) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1E0A13';
    ctx.font = '600 38px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(title, 192, 46, 376);
    ctx.fillStyle = '#6F551F';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(sub, 192, 86, 376);
  });
}
