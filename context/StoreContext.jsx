'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { getFirebase, isFirebaseConfigured } from '@/lib/firebase';
import { dataAdapter } from '@/lib/storageAdapter';
import {
  SEED_HERO_SLIDES,
  SEED_PRODUCTS,
  SEED_REELS,
  SEED_COUPONS,
  SEED_ORDERS,
} from '@/lib/seedData';

const StoreContext = createContext(null);

const adminEmails = () =>
  (process.env.NEXT_PUBLIC_ADMIN_EMAILS || 'admin@noomiabayas.com')
    .split(',')
    .map((s) => s.trim().toLowerCase());

export function StoreProvider({ children }) {
  const [heroSlides, setHeroSlides] = useState(SEED_HERO_SLIDES);
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [reels, setReels] = useState(SEED_REELS);
  const [coupons, setCoupons] = useState(SEED_COUPONS);
  const [orders, setOrders] = useState(SEED_ORDERS);

  const [cart, setCart] = useState([]);
  const [currency, setCurrencyState] = useState('INR');
  const [walletCoupons, setWalletCoupons] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeReel, setActiveReel] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const [h, p, r, c, o] = await Promise.all([
        dataAdapter.getHeroSlides(),
        dataAdapter.getProducts(),
        dataAdapter.getReels(),
        dataAdapter.getCoupons(),
        dataAdapter.getOrders(),
      ]);
      if (!mounted) return;
      setHeroSlides(h);
      setProducts(p);
      setReels(r);
      setCoupons(c);
      setOrders(o);
      setCart(dataAdapter.getCart());
      setCurrencyState(dataAdapter.getCurrency());
      setWalletCoupons(dataAdapter.getWalletCoupons());
      setAddresses(dataAdapter.getAddresses());
      if (!isFirebaseConfigured) {
        setUser(dataAdapter.getUser());
      }
      setHydrated(true);
    }
    load();

    let unsub = () => {};
    getFirebase()
      .then((fb) => {
        if (!fb || !mounted) return;
        unsub = fb.authSdk.onAuthStateChanged(fb.auth, (fbUser) => {
          if (!fbUser) return setUser(null);
          setUser({
            uid: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Client',
            email: fbUser.email,
            role: adminEmails().includes((fbUser.email || '').toLowerCase()) ? 'admin' : 'client',
          });
        });
      })
      .catch(() => {});
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const setCurrency = useCallback((code) => {
    setCurrencyState(code);
    dataAdapter.saveCurrency(code);
  }, []);

  const addToCart = useCallback((product, size = '56', qty = 1, customNotes = '') => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          (item.customNotes || '') === (customNotes || '')
      );
      const next =
        idx >= 0
          ? prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + qty } : item))
          : [
              ...prev,
              {
                key: `${product.id}-${size}-${Date.now()}`,
                productId: product.id,
                slug: product.slug,
                name: product.name,
                image: product.images?.[0]?.url || '/images/hero-plum.jpg',
                price: product.price,
                mrp: product.mrp,
                size,
                qty,
                customNotes,
              },
            ];
      dataAdapter.saveCart(next);
      return next;
    });
    setIsBagOpen(true);
  }, []);

  const updateCartQty = useCallback((key, delta) => {
    setCart((prev) => {
      const next = prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0);
      dataAdapter.saveCart(next);
      return next;
    });
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((prev) => {
      const next = prev.filter((item) => item.key !== key);
      dataAdapter.saveCart(next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
    dataAdapter.saveCart([]);
  }, []);

  const saveToWallet = useCallback((coupon) => {
    setWalletCoupons((prev) => {
      if (prev.some((c) => c.code === coupon.code)) return prev;
      const next = [coupon, ...prev];
      dataAdapter.saveWalletCoupons(next);
      return next;
    });
  }, []);

  const applyCouponCode = useCallback(
    (code, subtotal) => {
      const clean = (code || '').trim().toUpperCase();
      const found = coupons.find((c) => c.code.toUpperCase() === clean && c.active);
      if (!found) return { ok: false, error: 'Invalid or expired promo code.' };
      if (found.expiry && new Date(`${found.expiry}T23:59:59`) < new Date()) {
        return { ok: false, error: 'This promo code has expired.' };
      }
      if (subtotal < found.minSpend) {
        return { ok: false, error: `Minimum spend ₹${found.minSpend} required.` };
      }
      setAppliedCoupon(found);
      return { ok: true, coupon: found };
    },
    [coupons]
  );

  const placeOrder = useCallback(async (orderPayload) => {
    const newOrder = {
      ...orderPayload,
      ...(user?.uid ? { userId: user.uid } : {}),
      id: `NM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Order Placed',
      createdAt: new Date().toISOString(),
    };
    const nextOrders = await dataAdapter.saveOrder(newOrder);
    setOrders(nextOrders);
    clearCart();
    return newOrder;
  }, [clearCart, user]);

  const loginClient = async (email, password, isSignUp = false, name = '') => {
    if (isFirebaseConfigured) {
      const fb = await getFirebase();
      const fn = isSignUp ? fb.authSdk.createUserWithEmailAndPassword : fb.authSdk.signInWithEmailAndPassword;
      await fn(fb.auth, email, password);
      return;
    }
    const localUser = {
      uid: `local-${Date.now()}`,
      name: name || email.split('@')[0],
      email,
      role: adminEmails().includes(email.toLowerCase()) ? 'admin' : 'client',
    };
    setUser(localUser);
    dataAdapter.saveUser(localUser);
  };

  const loginWithGoogle = async () => {
    if (isFirebaseConfigured) {
      const fb = await getFirebase();
      await fb.authSdk.signInWithPopup(fb.auth, fb.googleProvider);
      return;
    }
    const demoUser = {
      uid: 'local-google-client',
      name: 'Amina Rahman',
      email: 'amina.noomi@example.com',
      role: 'client',
    };
    setUser(demoUser);
    dataAdapter.saveUser(demoUser);
  };

  const logoutUser = async () => {
    if (isFirebaseConfigured) {
      const fb = await getFirebase();
      await fb.authSdk.signOut(fb.auth);
    }
    setUser(null);
    dataAdapter.saveUser(null);
  };

  const saveAddress = (addr) => {
    setAddresses((prev) => {
      const next = [...prev.filter((a) => a.id !== addr.id), addr];
      dataAdapter.saveAddresses(next);
      return next;
    });
  };

  const saveHeroSlide = async (slide) => {
    const next = await dataAdapter.saveHeroSlide(slide);
    setHeroSlides([...next].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)));
  };
  const reorderHeroSlides = async (slides) => {
    const ordered = slides.map((s, idx) => ({ ...s, order: idx + 1 }));
    await dataAdapter.saveAllHeroSlides(ordered);
    setHeroSlides(ordered);
  };
  const deleteHeroSlide = async (id) => {
    const next = await dataAdapter.deleteHeroSlide(id);
    setHeroSlides(next);
  };

  const saveProduct = async (product) => {
    const next = await dataAdapter.saveProduct(product);
    setProducts(next);
  };
  const deleteProduct = async (id) => {
    const next = await dataAdapter.deleteProduct(id);
    setProducts(next);
  };

  const saveReel = async (reel) => {
    const next = await dataAdapter.saveReel(reel);
    setReels(next);
  };
  const deleteReel = async (id) => {
    const next = await dataAdapter.deleteReel(id);
    setReels(next);
  };

  const saveCoupon = async (coupon) => {
    const next = await dataAdapter.saveCoupon(coupon);
    setCoupons(next);
  };
  const deleteCoupon = async (id) => {
    const next = await dataAdapter.deleteCoupon(id);
    setCoupons(next);
  };

  const updateOrderStatus = async (orderId, status) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const next = await dataAdapter.saveOrder({ ...target, status });
    setOrders(next);
  };

  const bagCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const bagSubtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const couponEligible = Boolean(appliedCoupon) && bagSubtotal >= (appliedCoupon.minSpend || 0);
  const bagDiscount = !couponEligible
    ? 0
    : appliedCoupon.type === 'percent'
      ? Math.round((bagSubtotal * appliedCoupon.value) / 100)
      : appliedCoupon.value;
  const bagTotal = Math.max(0, bagSubtotal - bagDiscount);

  // Stable identity: consumers only re-render when store state actually changes.
  const value = useMemo(
    () => ({
        hydrated,
        heroSlides,
        products,
        reels,
        coupons,
        orders,
        cart,
        bagCount,
        bagSubtotal,
        bagDiscount,
        bagTotal,
        currency,
        setCurrency,
        walletCoupons,
        appliedCoupon,
        setAppliedCoupon,
        user,
        addresses,
        saveAddress,
        isBagOpen,
        setIsBagOpen,
        isSearchOpen,
        setIsSearchOpen,
        activeReel,
        setActiveReel,
        selectedCategory,
        setSelectedCategory,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        saveToWallet,
        applyCouponCode,
        placeOrder,
        loginClient,
        loginWithGoogle,
        logoutUser,
        saveHeroSlide,
        reorderHeroSlides,
        deleteHeroSlide,
        saveProduct,
        deleteProduct,
        saveReel,
        deleteReel,
        saveCoupon,
        deleteCoupon,
        updateOrderStatus,
    }),
    // The plain functions above only close over the state listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      hydrated, heroSlides, products, reels, coupons, orders, cart, currency, walletCoupons,
      appliedCoupon, user, addresses, isBagOpen, isSearchOpen, activeReel, selectedCategory,
      applyCouponCode, placeOrder,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

