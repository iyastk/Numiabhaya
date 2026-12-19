export const BRAND = {
  name: 'Noomi Abayas',
  monogram: 'NOOMI',
  tagline: 'Elegance in Every Movement',
  secondaryTagline: 'Stay Modest... Stay Elegant...',
  location: 'Chemmad, Malappuram, Kerala, India',
  shortLocation: 'Chemmad, Malappuram',
  phones: ['+91 9544204466', '+91 8848216090'],
  primaryWhatsApp: '919544204466',
  secondaryWhatsApp: '918848216090',
  instagram: '@noomiabayas',
  instagramUrl: 'https://instagram.com/noomiabayas',
  email: 'atelier@noomiabayas.com',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://noomiabayas.com',
  coreAttributes: [
    'Premium Imported Nidha Fabric',
    'Soft & Lightweight',
    'Breathable',
    'Smooth Finish',
    'Perfect for All Seasons',
    'World Wide Shipping Available',
    'Customisation as per your preference',
  ],
};

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', rate: 1, label: 'INR ₹' },
  AED: { code: 'AED', symbol: 'AED ', rate: 0.044, label: 'AED' },
  SAR: { code: 'SAR', symbol: 'SAR ', rate: 0.045, label: 'SAR' },
  USD: { code: 'USD', symbol: '$', rate: 0.012, label: 'USD $' },
};

export const ABAYA_SIZES = [
  { size: '52', heightCm: '152–157 cm', heightFt: '5\'0" – 5\'2"', lengthIn: '52"' },
  { size: '54', heightCm: '158–163 cm', heightFt: '5\'3" – 5\'4"', lengthIn: '54"' },
  { size: '56', heightCm: '164–169 cm', heightFt: '5\'5" – 5\'6"', lengthIn: '56"' },
  { size: '58', heightCm: '170–175 cm', heightFt: '5\'7" – 5\'9"', lengthIn: '58"' },
  { size: '60', heightCm: '176–182 cm', heightFt: '5\'10" – 6\'0"', lengthIn: '60"' },
];

export const ORDER_STATUSES = [
  'Order Placed',
  'Custom Tailoring',
  'Shipped',
  'Delivered',
];

export const CATEGORIES = [
  'All',
  'New Arrivals',
  'Bestsellers',
  'Imported Nidha',
  'Embroidered',
  'Custom Orders',
];

export function formatPrice(amountInr, currencyCode = 'INR') {
  const curr = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const converted = Math.round(amountInr * curr.rate);
  if (currencyCode === 'INR') {
    return `${curr.symbol}${converted.toLocaleString('en-IN')}`;
  }
  return `${curr.symbol}${converted.toLocaleString('en-US')}`;
}

export function buildWhatsAppUrl(message, phone = BRAND.primaryWhatsApp) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

