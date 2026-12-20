import { BRAND, formatPrice } from '@/lib/constants';

/**
 * Generates and downloads a clean PNG Design Sheet combining the customized
 * garment preview, inner neck tag, color & weave swatches, and exact
 * measurement & embroidery placement specifications.
 */
export async function exportDesignSheetPng({
  model,
  color,
  weave,
  customState,
  layers,
  totalPriceInr,
  currency,
}) {
  if (typeof document === 'undefined') return;

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');

  // Warm Ivory Background
  ctx.fillStyle = '#F9F6F2';
  ctx.fillRect(0, 0, 1200, 820);

  // Header Band
  ctx.fillStyle = '#1E0A13';
  ctx.fillRect(0, 0, 1200, 108);
  ctx.fillStyle = '#C9A45C';
  ctx.font = '600 34px Georgia, serif';
  ctx.fillText('NOOMI ABAYAS — BESPOKE DESIGN SHEET', 48, 54);
  ctx.fillStyle = '#F9F6F2';
  ctx.font = '400 15px sans-serif';
  ctx.fillText(
    `${BRAND.location}  •  WhatsApp: ${BRAND.phones[0]}  •  ${new Date().toLocaleDateString()}`,
    48,
    84
  );

  // Garment Preview Card (Left)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(48, 140, 420, 620);
  ctx.strokeStyle = '#C9A45C';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 140, 420, 620);

  await new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 68, 160, 380, 500);
      // Apply subtle multiply tint preview
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = color.hex;
      ctx.fillRect(68, 160, 380, 500);
      ctx.restore();
      resolve();
    };
    img.onerror = resolve;
    img.src = model.asset?.frontImage || '/images/abaya-plum-studio.jpg';
  });

  ctx.fillStyle = '#1E0A13';
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText(model.name, 68, 700);
  ctx.fillStyle = '#C9A45C';
  ctx.font = '700 20px sans-serif';
  ctx.fillText(formatPrice(totalPriceInr, currency), 68, 735);

  // Specifications Column (Right)
  let y = 165;
  const drawRow = (label, value) => {
    ctx.fillStyle = '#78716C';
    ctx.font = '600 13px sans-serif';
    ctx.fillText(label.toUpperCase(), 510, y);
    ctx.fillStyle = '#1E0A13';
    ctx.font = '500 18px sans-serif';
    ctx.fillText(String(value), 510, y + 24);
    y += 58;
  };

  drawRow('Fabric Color & Weave', `${color.name} (${color.hex}) • ${weave.name} (${weave.gsm})`);
  drawRow(
    'Silhouette & Sleeves',
    `${model.category} • ${customState.frontOpen} Front • ${customState.sleeveStyle}${
      customState.pleatStyle ? ` • ${customState.pleatStyle} Pleats` : ''
    }`
  );
  drawRow(
    'Practical Options',
    [
      customState.nursingZip ? 'Nursing Zip' : null,
      customState.wuduCuff ? 'Wudu Cuff' : null,
      customState.sheilaIncluded ? 'Matching Sheila' : null,
      customState.tieBelt ? 'Tie Belt' : null,
    ]
      .filter(Boolean)
      .join(' • ') || 'Standard Finish'
  );
  drawRow(
    'Sizing & Measurements',
    customState.customFit
      ? `Custom: H ${customState.measureHeight || '-'} | L ${customState.measureLength || '-'}" | B ${
          customState.measureBust || '-'
        }" | S ${customState.measureSleeve || '-'}"`
      : `Standard Size ${customState.size}`
  );

  // Inner Neck Tag Preview
  ctx.fillStyle = '#F7F2E9';
  ctx.fillRect(510, y, 280, 74);
  ctx.strokeStyle = '#C9A45C';
  ctx.strokeRect(510, y, 280, 74);
  ctx.fillStyle = '#1E0A13';
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText((customState.neckLabelText || 'NOOMI ABAYAS').toUpperCase(), 530, y + 36);
  ctx.fillStyle = '#8C6B2F';
  ctx.font = '500 11px sans-serif';
  ctx.fillText(`INNER TAG (${customState.tagSize || 'Standard 50 × 85 mm'})`, 530, y + 58);
  y += 104;

  // Embroidery Placement Breakdown
  ctx.fillStyle = '#78716C';
  ctx.font = '600 13px sans-serif';
  ctx.fillText(`EMBROIDERY PLACEMENTS (${layers.length})`, 510, y);
  y += 24;
  ctx.fillStyle = '#1C1917';
  ctx.font = '400 15px sans-serif';
  if (layers.length === 0) {
    ctx.fillText(`Preset Finish: ${customState.embroidery}`, 510, y);
  } else {
    layers.slice(0, 6).forEach((l) => {
      ctx.fillText(`• ${l.zone}: ${l.name} (${l.craft}, ${l.color})`, 510, y);
      y += 24;
    });
  }

  const link = document.createElement('a');
  link.download = `noomi-design-${model.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

