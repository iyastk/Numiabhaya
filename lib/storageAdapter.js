import { getFirebase } from './firebase';
import {
  SEED_HERO_SLIDES,
  SEED_PRODUCTS,
  SEED_REELS,
  SEED_COUPONS,
  SEED_ORDERS,
} from './seedData';

const KEYS = {
  heroSlides: 'noomi_hero_slides_v1',
  products: 'noomi_products_v1',
  reels: 'noomi_reels_v1',
  coupons: 'noomi_coupons_v1',
  orders: 'noomi_orders_v1',
  cart: 'noomi_cart_v1',
  walletCoupons: 'noomi_wallet_coupons_v1',
  user: 'noomi_user_v1',
  currency: 'noomi_currency_v1',
  addresses: 'noomi_addresses_v1',
};

function readLocal(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchCollection(colName, localKey, seed, sort) {
  try {
    const fb = await getFirebase();
    if (fb) {
      const { collection, getDocs, query, orderBy } = fb.firestore;
      const ref = collection(fb.db, colName);
      const snap = await getDocs(sort ? query(ref, orderBy(sort, 'desc')) : ref);
      if (!snap.empty) {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        writeLocal(localKey, items);
        return items;
      }
    }
  } catch {
    // Fallback to local data
  }
  return readLocal(localKey, seed);
}

async function upsertDoc(colName, localKey, seed, item) {
  const current = readLocal(localKey, seed);
  const idx = current.findIndex((x) => x.id === item.id);
  const next = idx >= 0
    ? current.map((x) => (x.id === item.id ? item : x))
    : [item, ...current];
  writeLocal(localKey, next);

  try {
    const fb = await getFirebase();
    if (fb) {
      const { doc, setDoc } = fb.firestore;
      await setDoc(doc(fb.db, colName, String(item.id)), item, { merge: true });
    }
  } catch {
    // Local persistence already updated
  }
  return next;
}

async function removeDoc(colName, localKey, seed, id) {
  const current = readLocal(localKey, seed);
  const next = current.filter((x) => x.id !== id);
  writeLocal(localKey, next);

  try {
    const fb = await getFirebase();
    if (fb) {
      const { doc, deleteDoc } = fb.firestore;
      await deleteDoc(doc(fb.db, colName, String(id)));
    }
  } catch {
    // Local persistence already updated
  }
  return next;
}

export const dataAdapter = {
  getHeroSlides: async () => {
    const slides = await fetchCollection('heroSlides', KEYS.heroSlides, SEED_HERO_SLIDES);
    return [...slides].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  },
  saveHeroSlide: (slide) => upsertDoc('heroSlides', KEYS.heroSlides, SEED_HERO_SLIDES, slide),
  saveAllHeroSlides: async (slides) => {
    writeLocal(KEYS.heroSlides, slides);
    const fb = await getFirebase();
    if (fb) {
      const { doc, setDoc } = fb.firestore;
      await Promise.all(slides.map((s) => setDoc(doc(fb.db, 'heroSlides', String(s.id)), s, { merge: true })));
    }
    return slides;
  },
  deleteHeroSlide: (id) => removeDoc('heroSlides', KEYS.heroSlides, SEED_HERO_SLIDES, id),

  getProducts: () => fetchCollection('products', KEYS.products, SEED_PRODUCTS),
  saveProduct: (product) => upsertDoc('products', KEYS.products, SEED_PRODUCTS, product),
  deleteProduct: (id) => removeDoc('products', KEYS.products, SEED_PRODUCTS, id),

  getReels: () => fetchCollection('reels', KEYS.reels, SEED_REELS),
  saveReel: (reel) => upsertDoc('reels', KEYS.reels, SEED_REELS, reel),
  deleteReel: (id) => removeDoc('reels', KEYS.reels, SEED_REELS, id),

  getCoupons: () => fetchCollection('coupons', KEYS.coupons, SEED_COUPONS),
  saveCoupon: (coupon) => upsertDoc('coupons', KEYS.coupons, SEED_COUPONS, coupon),
  deleteCoupon: (id) => removeDoc('coupons', KEYS.coupons, SEED_COUPONS, id),

  getOrders: () => fetchCollection('orders', KEYS.orders, SEED_ORDERS, 'createdAt'),
  saveOrder: (order) => upsertDoc('orders', KEYS.orders, SEED_ORDERS, order),

  getCart: () => readLocal(KEYS.cart, []),
  saveCart: (cart) => writeLocal(KEYS.cart, cart),
  getWalletCoupons: () => readLocal(KEYS.walletCoupons, []),
  saveWalletCoupons: (codes) => writeLocal(KEYS.walletCoupons, codes),
  getUser: () => readLocal(KEYS.user, null),
  saveUser: (user) => writeLocal(KEYS.user, user),
  getCurrency: () => readLocal(KEYS.currency, 'INR'),
  saveCurrency: (code) => writeLocal(KEYS.currency, code),
  getAddresses: () =>
    readLocal(KEYS.addresses, [
      {
        id: 'addr-1',
        label: 'Home — Chemmad',
        name: 'Amina Rahman',
        phone: '+91 9544204466',
        street: 'Near Calicut University Road, Chemmad',
        city: 'Malappuram',
        state: 'Kerala',
        postalCode: '676306',
        country: 'India',
      },
    ]),
  saveAddresses: (addresses) => writeLocal(KEYS.addresses, addresses),
};

