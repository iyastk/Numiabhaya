/**
 * NOOMI ABAYAS — Dressroom Garment Asset Manifest
 *
 * Swap in real studio PNGs (transparent background on wooden hanger, photographed
 * in neutral ivory/light grey for natural multiply recoloring) at:
 *   /public/dressroom/models/[id]/front.png
 *   /public/dressroom/models/[id]/back.png
 *   /public/dressroom/models/[id]/mask.png (optional alpha mask)
 * Or set `glbUrl` to a real .glb file to render in WebGL automatically.
 */
export const GARMENT_ASSETS = {
  'closed-overhead': {
    id: 'closed-overhead',
    label: 'Closed Overhead',
    frontImage: '/images/abaya-obsidian.jpg',
    backImage: '/images/abaya-obsidian.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '12%', left: '22%', width: '56%', height: '78%' },
  },
  'open-cardigan': {
    id: 'open-cardigan',
    label: 'Open Cardigan',
    frontImage: '/images/abaya-plum-studio.jpg',
    backImage: '/images/abaya-plum-studio.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '12%', left: '20%', width: '60%', height: '78%' },
  },
  'classic-aline': {
    id: 'classic-aline',
    label: 'Classic A-Line',
    frontImage: '/images/abaya-plum-studio.jpg',
    backImage: '/images/abaya-plum-studio.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '12%', left: '22%', width: '56%', height: '78%' },
  },
  'butterfly-farasha': {
    id: 'butterfly-farasha',
    label: 'Butterfly / Farasha',
    frontImage: '/images/abaya-obsidian.jpg',
    backImage: '/images/abaya-obsidian.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '14%', left: '14%', width: '72%', height: '74%' },
  },
  kimono: {
    id: 'kimono',
    label: 'Open Kimono',
    frontImage: '/images/abaya-plum-studio.jpg',
    backImage: '/images/abaya-plum-studio.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '14%', left: '16%', width: '68%', height: '74%' },
  },
  'umbrella-kloosh': {
    id: 'umbrella-kloosh',
    label: 'Umbrella / Kloosh',
    frontImage: '/images/abaya-plum-studio.jpg',
    backImage: '/images/abaya-plum-studio.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '14%', left: '18%', width: '64%', height: '76%' },
  },
  pleated: {
    id: 'pleated',
    label: 'Knife-Pleated',
    frontImage: '/images/abaya-obsidian.jpg',
    backImage: '/images/abaya-obsidian.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '14%', left: '20%', width: '60%', height: '76%' },
  },
  'coat-blazer': {
    id: 'coat-blazer',
    label: 'Coat / Trench Blazer',
    frontImage: '/images/abaya-espresso-studio.jpg',
    backImage: '/images/abaya-espresso-studio.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '14%', left: '22%', width: '56%', height: '74%' },
  },
  bisht: {
    id: 'bisht',
    label: 'Regal Bisht',
    frontImage: '/images/abaya-alabaster.jpg',
    backImage: '/images/abaya-alabaster.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '12%', left: '16%', width: '68%', height: '78%' },
  },
  kaftan: {
    id: 'kaftan',
    label: 'Pleated Kaftan',
    frontImage: '/images/abaya-obsidian.jpg',
    backImage: '/images/abaya-obsidian.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '12%', left: '18%', width: '64%', height: '78%' },
  },
  'regional-presets': {
    id: 'regional-presets',
    label: 'Kerala & GCC Signature',
    frontImage: '/images/abaya-alabaster.jpg',
    backImage: '/images/abaya-alabaster.jpg',
    maskImage: null,
    glbUrl: '',
    embroideryBounds: { top: '12%', left: '18%', width: '64%', height: '78%' },
  },
};

