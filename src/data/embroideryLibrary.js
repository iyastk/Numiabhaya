export const EMBROIDERY_CRAFTS = [
  { id: 'Zari / Gold Threadwork', label: 'Zari / Gold', defaultColor: '#C9A45C', metallic: true, addPrice: 450 },
  { id: 'Tonal Botanical Threadwork', label: 'Tonal Botanical', defaultColor: '#6B4C57', metallic: false, addPrice: 350 },
  { id: 'Aari / Resham Floral', label: 'Aari / Resham', defaultColor: '#D9C39E', metallic: false, addPrice: 550 },
  { id: 'Mirror Work (Shisha)', label: 'Mirror Shisha', defaultColor: '#E5E7EB', metallic: true, addPrice: 600 },
  { id: 'Micro-Bead & Crystal Stonework', label: 'Crystal & Bead', defaultColor: '#F3EFE6', metallic: true, addPrice: 700 },
  { id: 'Lace Appliqué & Scallop Borders', label: 'Lace Scallop', defaultColor: '#EFECE6', metallic: false, addPrice: 400 },
  { id: 'Pearl Piping & Tassels', label: 'Pearl & Tassel', defaultColor: '#FAF7F2', metallic: true, addPrice: 350 },
];

export const EMBROIDERY_MOTIFS = [
  {
    id: 'zari-vine',
    name: 'Royal Zari Vine',
    craft: 'Zari / Gold Threadwork',
    svgPath: 'M10 50 Q30 15 50 50 T90 50 M25 35 Q35 20 45 35 M55 65 Q65 80 75 65',
  },
  {
    id: 'zari-border',
    name: 'Champagne Zari Border',
    craft: 'Zari / Gold Threadwork',
    svgPath: 'M5 40 L95 40 M5 60 L95 60 M15 40 L25 60 L35 40 L45 60 L55 40 L65 60 L75 40 L85 60',
  },
  {
    id: 'tonal-leaf',
    name: 'Botanical Leaf Spray',
    craft: 'Tonal Botanical Threadwork',
    svgPath: 'M50 85 L50 15 M50 70 Q25 60 20 45 Q38 48 50 60 M50 55 Q75 45 80 30 Q62 33 50 45 M50 35 Q35 25 30 15',
  },
  {
    id: 'aari-floral',
    name: 'Aari Lotus Medallion',
    craft: 'Aari / Resham Floral',
    svgPath: 'M50 20 C65 35 65 65 50 80 C35 65 35 35 50 20 M25 50 C40 35 60 35 75 50 C60 65 40 65 25 50',
  },
  {
    id: 'shisha-diamond',
    name: 'Shisha Mirror Diamond',
    craft: 'Mirror Work (Shisha)',
    svgPath: 'M50 15 L80 50 L50 85 L20 50 Z M50 28 L68 50 L50 72 L32 50 Z',
  },
  {
    id: 'crystal-starburst',
    name: 'Crystal Stone Cluster',
    craft: 'Micro-Bead & Crystal Stonework',
    svgPath: 'M50 15 L56 44 L85 50 L56 56 L50 85 L44 56 L15 50 L44 44 Z',
  },
  {
    id: 'lace-scallop',
    name: 'French Lace Scallop Strip',
    craft: 'Lace Appliqué & Scallop Borders',
    svgPath: 'M5 55 Q17 25 29 55 Q41 25 53 55 Q65 25 77 55 Q89 25 98 55 M5 62 L98 62',
  },
  {
    id: 'pearl-tassel',
    name: 'Pearl Piping & Tassel',
    craft: 'Pearl Piping & Tassels',
    svgPath: 'M10 30 L90 30 M20 30 L20 65 M50 30 L50 75 M80 30 L80 65 M20 72 A4 4 0 1 0 19.9 72 M50 82 A5 5 0 1 0 49.9 82 M80 72 A4 4 0 1 0 79.9 72',
  },
];

export const THREAD_PALETTE = [
  '#C9A45C', // Champagne Gold
  '#EFECE6', // Pearl Ivory
  '#1E0A13', // Deep Plum
  '#141414', // Obsidian
  '#8C6B2F', // Antique Bronze
  '#A89078', // Warm Taupe
  '#5A6252', // Sage Olive
  '#D4B678', // Light Gold
];

