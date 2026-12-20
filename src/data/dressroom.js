import { SEED_PRODUCTS } from '@/lib/seedData';

const productMap = Object.fromEntries(SEED_PRODUCTS.map((p) => [p.id, p]));

export const DRESSROOM_MODELS = [
  {
    id: 'noomi-qamar-plum-nidha',
    slug: 'noomi-qamar-plum-nidha',
    name: productMap['noomi-qamar-plum-nidha']?.name || 'Al-Qamar Deep Plum Nidha Abaya',
    basePrice: productMap['noomi-qamar-plum-nidha']?.price || 3899,
    mrp: productMap['noomi-qamar-plum-nidha']?.mrp || 4999,
    defaultColorId: 'plum',
    defaultWeaveId: 'korean',
    defaultSleeve: 'Flared Bell',
    defaultFront: 'Open',
    defaultEmbroidery: 'Botanical Cuffs',
    silhouette: 'aline',
    image: productMap['noomi-qamar-plum-nidha']?.images?.[0]?.url || '/images/abaya-plum-studio.jpg',
    tagline: 'Fluid A-line with champagne zari bell sleeves',
  },
  {
    id: 'noomi-layla-obsidian-kaftan',
    slug: 'noomi-layla-obsidian-kaftan',
    name: productMap['noomi-layla-obsidian-kaftan']?.name || 'Layla Obsidian Pleated Kaftan Abaya',
    basePrice: productMap['noomi-layla-obsidian-kaftan']?.price || 4299,
    mrp: productMap['noomi-layla-obsidian-kaftan']?.mrp || 5499,
    defaultColorId: 'obsidian',
    defaultWeaveId: 'matte',
    defaultSleeve: 'Kaftan/Wide',
    defaultFront: 'Closed',
    defaultEmbroidery: 'None',
    silhouette: 'kaftan',
    image: productMap['noomi-layla-obsidian-kaftan']?.images?.[0]?.url || '/images/abaya-obsidian.jpg',
    tagline: 'Architectural knife-pleats with kimono sleeves',
  },
  {
    id: 'noomi-zayna-champagne-bisht',
    slug: 'noomi-zayna-champagne-bisht',
    name: productMap['noomi-zayna-champagne-bisht']?.name || 'Zayna Champagne Gold Bisht Abaya',
    basePrice: productMap['noomi-zayna-champagne-bisht']?.price || 4899,
    mrp: productMap['noomi-zayna-champagne-bisht']?.mrp || 6299,
    defaultColorId: 'ivory',
    defaultWeaveId: 'silktouch',
    defaultSleeve: 'Kaftan/Wide',
    defaultFront: 'Open',
    defaultEmbroidery: 'Full Occasion Work',
    silhouette: 'bisht',
    image: productMap['noomi-zayna-champagne-bisht']?.images?.[0]?.url || '/images/abaya-alabaster.jpg',
    tagline: '3-piece occasion Bisht with dabka & pearl border',
  },
  {
    id: 'noomi-safiya-espresso-trench',
    slug: 'noomi-safiya-espresso-trench',
    name: productMap['noomi-safiya-espresso-trench']?.name || 'Safiya Espresso Tailored Trench Abaya',
    basePrice: productMap['noomi-safiya-espresso-trench']?.price || 3699,
    mrp: productMap['noomi-safiya-espresso-trench']?.mrp || 4799,
    defaultColorId: 'espresso',
    defaultWeaveId: 'structured',
    defaultSleeve: 'Cuffed',
    defaultFront: 'Open',
    defaultEmbroidery: 'Minimal Zari Piping',
    silhouette: 'trench',
    image: productMap['noomi-safiya-espresso-trench']?.images?.[0]?.url || '/images/abaya-espresso-studio.jpg',
    tagline: 'Tailored storm-flap trench with detachable waist tie',
  },
  {
    id: 'custom-open-kimono',
    slug: 'noomi-qamar-plum-nidha',
    name: 'Custom Open Kimono',
    basePrice: 3999,
    mrp: 4999,
    defaultColorId: 'sage',
    defaultWeaveId: 'korean',
    defaultSleeve: 'Kaftan/Wide',
    defaultFront: 'Open',
    defaultEmbroidery: 'Minimal Zari Piping',
    silhouette: 'kaftan',
    image: '/images/abaya-plum-studio.jpg',
    tagline: 'Bespoke open kimono cut tailored to your measurements',
  },
  {
    id: 'custom-closed-classic',
    slug: 'noomi-layla-obsidian-kaftan',
    name: 'Custom Closed Classic',
    basePrice: 3499,
    mrp: 4499,
    defaultColorId: 'gold',
    defaultWeaveId: 'matte',
    defaultSleeve: 'Straight',
    defaultFront: 'Closed',
    defaultEmbroidery: 'None',
    silhouette: 'aline',
    image: '/images/abaya-obsidian.jpg',
    tagline: 'Timeless everyday closed silhouette with custom options',
  },
];

export const COLOR_TAGS = [
  { id: 'plum', name: 'Deep Plum', hex: '#1E0A13', trimHex: '#C9A45C' },
  { id: 'obsidian', name: 'Obsidian Black', hex: '#141414', trimHex: '#C9A45C' },
  { id: 'gold', name: 'Champagne Gold', hex: '#C9A45C', trimHex: '#1E0A13' },
  { id: 'espresso', name: 'Espresso', hex: '#3A2A22', trimHex: '#C9A45C' },
  { id: 'ivory', name: 'Pearl Ivory', hex: '#EFECE6', trimHex: '#C9A45C' },
  { id: 'sage', name: 'Sage Olive', hex: '#5A6252', trimHex: '#EFECE6' },
];

export const WEAVE_OPTIONS = [
  {
    id: 'korean',
    name: 'Korean Nidha',
    gsm: '165 GSM',
    desc: 'Ultra-light, breathable fluid drape',
    addPrice: 0,
    roughness: 0.44,
    metalness: 0.08,
    sheen: 0.55,
  },
  {
    id: 'matte',
    name: 'Matte Nidha',
    gsm: '180 GSM',
    desc: 'Zero-glare opaque velvet-matte finish',
    addPrice: 200,
    roughness: 0.82,
    metalness: 0.02,
    sheen: 0.12,
  },
  {
    id: 'silktouch',
    name: 'Silk-Touch Nidha',
    gsm: '175 GSM',
    desc: 'Luminous silky flow for occasionwear',
    addPrice: 450,
    roughness: 0.28,
    metalness: 0.14,
    sheen: 0.85,
  },
  {
    id: 'structured',
    name: 'Structured Nidha',
    gsm: '200 GSM',
    desc: 'Wrinkle-resistant tailored trench hold',
    addPrice: 300,
    roughness: 0.58,
    metalness: 0.06,
    sheen: 0.3,
  },
];

export const SLEEVE_STYLES = [
  'Flared Bell',
  'Straight',
  'Cuffed',
  'Kaftan/Wide',
  'Lace-trimmed',
];

export const EMBROIDERY_OPTIONS = [
  { id: 'None', label: 'None', addPrice: 0, desc: 'Pure minimalist Nidha drape' },
  { id: 'Minimal Zari Piping', label: 'Minimal Zari Piping', addPrice: 350, desc: 'Subtle champagne gold edgework' },
  { id: 'Botanical Cuffs', label: 'Botanical Cuffs', addPrice: 650, desc: 'Tonal threadwork & micro-bead cuffs' },
  { id: 'Full Occasion Work', label: 'Full Occasion Work', addPrice: 1200, desc: 'Couture lapel, cuff & hem dabka' },
];

export const SHADOW_PATTERNS = ['None', 'Arched Window', 'Sash', 'Blind', 'Palm'];
export const SHADOW_INTENSITIES = [
  { id: 'Light', opacity: 0.14 },
  { id: 'Medium', opacity: 0.28 },
  { id: 'Strong', opacity: 0.44 },
];

export const SHEILA_TONES = [
  { name: 'Deep Plum Sheila', hex: '#2B101C' },
  { name: 'Obsidian Jet Sheila', hex: '#181818' },
  { name: 'Champagne Silk Sheila', hex: '#D4B678' },
  { name: 'Espresso Mocha Sheila', hex: '#4A362C' },
  { name: 'Pearl Ivory Sheila', hex: '#F3EFE7' },
  { name: 'Sage Olive Sheila', hex: '#687160' },
];

export const TRIMS_CARDS = [
  { title: 'Champagne Zari Piping', detail: 'Fine metallic thread edging', color: '#C9A45C' },
  { title: 'Botanical Threadwork', detail: 'Tonal hand-guided motif', color: '#7D5C43' },
  { title: 'Micro-Bead Cuffs', detail: 'Hand-sewn pearl & glass beads', color: '#EFECE6' },
  { title: 'French Lace Borders', detail: 'Delicate scalloped cuff trim', color: '#D8CFC2' },
  { title: 'Concealed Nursing Zip', detail: 'Invisible 12" front placket zip', color: '#2E111E' },
];

export const ROOM_TABS = [
  { id: 'room', label: 'Room' },
  { id: 'abayas', label: 'Abayas' },
  { id: 'weaves', label: 'Weaves' },
  { id: 'sheilas', label: 'Sheilas' },
  { id: 'trims', label: 'Trims' },
];

