'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Image as ImageIcon,
  Film,
  Package,
  Ticket,
  ClipboardList,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  ShieldCheck,
  MessageCircle,
  Archive,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { uploadMediaFile } from '@/lib/mediaAdapter';
import { ORDER_STATUSES, buildWhatsAppUrl } from '@/lib/constants';
import { isFirebaseConfigured } from '@/lib/firebase';

export default function AdminCmsPage() {
  const {
    user,
    loginClient,
    logoutUser,
    heroSlides,
    saveHeroSlide,
    reorderHeroSlides,
    deleteHeroSlide,
    products,
    saveProduct,
    deleteProduct,
    reels,
    saveReel,
    deleteReel,
    coupons,
    saveCoupon,
    deleteCoupon,
    orders,
    updateOrderStatus,
  } = useStore();

  const [activeTab, setActiveTab] = useState('hero');
  const [adminEmail, setAdminEmail] = useState('admin@noomiabayas.com');
  const [adminPass, setAdminPass] = useState('noomi2026');
  const [authError, setAuthError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');

  const [heroForm, setHeroForm] = useState({
    id: '',
    headline: '',
    subtitle: '',
    badge: 'NEW ARRIVALS',
    ctaLabel: 'Explore Collection',
    ctaLink: '#collections',
    image: '/images/hero-plum.jpg',
  });

  const [reelForm, setReelForm] = useState({
    id: '',
    title: '',
    caption: '',
    mediaType: 'image',
    mediaUrl: '/images/hero-plum.jpg',
    posterUrl: '/images/hero-plum.jpg',
    productId: products[0]?.id || '',
    archived: false,
  });

  const [prodForm, setProdForm] = useState({
    id: '',
    name: '',
    category: 'New Arrivals',
    mrp: 4999,
    price: 3899,
    fabric: 'Premium Imported Nidha',
    color: 'Deep Plum',
    sleeveCut: 'Flared Bell Sleeve',
    embroidery: 'Champagne Zari Border',
    customizable: true,
    inStock: true,
    stockCount: 15,
    shortDescription: '',
    imageUrl: '/images/hero-plum.jpg',
    faqQ: 'What size should I pick?',
    faqA: 'Sizes 52–60 match height in inches; custom lengths available.',
  });

  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: 15,
    minSpend: 2000,
    expiry: '2026-12-31',
    label: 'Atelier Special',
    inScratchPool: true,
    active: true,
  });

  const [orderFilter, setOrderFilter] = useState('All');

  const isAdmin = user?.role === 'admin';

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await loginClient(adminEmail, adminPass, false, 'Atelier Admin');
    } catch (err) {
      setAuthError(err.message || 'Sign in failed');
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[80vh] bg-alabaster flex items-center justify-center p-4 pb-24">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 md:p-8 border border-plum/15 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-plum text-gold">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-semibold text-plum">
                Noomi Atelier CMS
              </h1>
              <p className="text-xs text-obsidian/65">
                Protected Role-Based Admin Access
              </p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-3">
            <input
              required
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
            />
            <input
              required
              type="password"
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              placeholder="Password"
              className="w-full min-h-[48px] rounded-xl border border-plum/20 px-4 text-sm"
            />
            {authError && <p className="text-xs text-red-600">{authError}</p>}
            <button
              type="submit"
              className="min-h-[48px] w-full rounded-full bg-plum text-sm font-semibold text-gold"
            >
              Sign In to Admin CMS
            </button>
          </form>

          {!isFirebaseConfigured && (
            <p className="rounded-2xl bg-alabaster p-3 text-xs text-obsidian/70">
              <strong>Zero-Config Demo Mode:</strong> Pre-filled with{' '}
              <code>admin@noomiabayas.com</code>. Changes persist immediately to localStorage.
            </p>
          )}
        </div>
      </div>
    );
  }

  const handleFileUpload = async (e, folderKey, onSuccess) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploadProgress(0);
    setUploading(true);
    try {
      const res = await uploadMediaFile(file, {
        folderKey,
        onProgress: (pct) => setUploadProgress(pct),
      });
      onSuccess(res);
    } catch (err) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const moveSlide = (idx, dir) => {
    const next = [...heroSlides];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    reorderHeroSlides(next);
  };

  const prodOff =
    prodForm.mrp > 0
      ? Math.max(0, Math.round(((prodForm.mrp - prodForm.price) / prodForm.mrp) * 100))
      : 0;

  const filteredOrders =
    orderFilter === 'All'
      ? orders
      : orders.filter((o) => o.paymentMethod === orderFilter);

  const tabs = [
    { id: 'hero', label: 'Hero Banners', icon: ImageIcon },
    { id: 'reels', label: 'Reels & Shots', icon: Film },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'coupons', label: 'Coupons', icon: Ticket },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-alabaster pb-28 md:pb-16">
      <div className="bg-plum text-alabaster px-4 md:px-8 py-5">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-gold hover:underline mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Live Storefront
            </Link>
            <h1 className="font-editorial text-2xl md:text-4xl font-semibold">
              Noomi Abayas Mobile CMS
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gold">
              {isFirebaseConfigured ? 'Firebase + Cloudinary Live' : 'Zero-Config Local Mode'}
            </span>
            <button
              type="button"
              onClick={logoutUser}
              className="min-h-[40px] rounded-full border border-gold/40 px-4 text-xs font-semibold text-alabaster"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-plum/10 bg-white sticky top-14 md:top-20 z-30">
        <div className="mx-auto max-w-7xl px-4 md:px-8 flex gap-2 overflow-x-auto no-scrollbar py-2.5">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`min-h-[48px] shrink-0 rounded-full px-4 text-xs font-semibold flex items-center gap-2 transition-colors ${
                activeTab === id
                  ? 'bg-plum text-gold shadow'
                  : 'bg-alabaster text-obsidian hover:bg-plum/10'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 pt-6 space-y-6">
        {uploading && (
          <div className="rounded-2xl bg-white p-4 border border-gold/40 space-y-2">
            <div className="flex justify-between text-xs font-semibold text-plum">
              <span>Uploading media to ImageKit...</span>
              <span className="tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-plum/10 overflow-hidden">
              <div
                className="h-full bg-gold transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
        {uploadError && (
          <p className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
            {uploadError}
          </p>
        )}
        {activeTab === 'hero' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveHeroSlide({
                  ...heroForm,
                  id: heroForm.id || `hero-${Date.now()}`,
                  order: heroSlides.length + 1,
                });
                setHeroForm({
                  id: '',
                  headline: '',
                  subtitle: '',
                  badge: 'NEW ARRIVALS',
                  ctaLabel: 'Explore Collection',
                  ctaLink: '#collections',
                  image: '/images/hero-plum.jpg',
                });
              }}
              className="lg:col-span-5 rounded-3xl bg-white p-5 border border-plum/10 space-y-3"
            >
              <h2 className="font-editorial text-2xl font-semibold text-plum">
                {heroForm.id ? 'Edit Hero Slide' : 'Add / Replace Hero Banner'}
              </h2>
              <input
                required
                placeholder="Oversized Headline (e.g. NO COMPROMISE)"
                value={heroForm.headline}
                onChange={(e) => setHeroForm({ ...heroForm, headline: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Subtitle"
                value={heroForm.subtitle}
                onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                className="w-full rounded-xl border border-plum/20 p-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Badge"
                  value={heroForm.badge}
                  onChange={(e) => setHeroForm({ ...heroForm, badge: e.target.value })}
                  className="min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
                />
                <input
                  placeholder="CTA Label"
                  value={heroForm.ctaLabel}
                  onChange={(e) => setHeroForm({ ...heroForm, ctaLabel: e.target.value })}
                  className="min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
                />
              </div>
              <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-plum/30 bg-alabaster text-xs font-semibold text-plum">
                <Upload className="h-4 w-4 text-gold" />
                {uploading ? 'Uploading...' : 'Upload Cover Banner Image'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e, 'banners', (res) =>
                      setHeroForm((f) => ({ ...f, image: res.url }))
                    )
                  }
                />
              </label>
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-full bg-plum text-sm font-semibold text-gold"
              >
                Save Hero Slide
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {heroSlides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="flex items-center gap-4 rounded-2xl bg-white p-3.5 border border-plum/10"
                >
                  <img
                    src={slide.image}
                    alt={slide.headline}
                    className="h-20 w-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-editorial text-lg font-semibold text-plum truncate">
                      {slide.headline}
                    </p>
                    <p className="text-xs text-obsidian/65 truncate">{slide.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, -1)}
                      aria-label="Move slide up"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-plum/15"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, 1)}
                      aria-label="Move slide down"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-plum/15"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteHeroSlide(slide.id)}
                      aria-label="Delete slide"
                      className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reels' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveReel({
                  ...reelForm,
                  id: reelForm.id || `reel-${Date.now()}`,
                });
                setReelForm({
                  id: '',
                  title: '',
                  caption: '',
                  mediaType: 'image',
                  mediaUrl: '/images/reel-plum.svg',
                  posterUrl: '/images/reel-plum.svg',
                  productId: products[0]?.id || '',
                  archived: false,
                });
              }}
              className="lg:col-span-5 rounded-3xl bg-white p-5 border border-plum/10 space-y-3"
            >
              <h2 className="font-editorial text-2xl font-semibold text-plum">
                Upload Vertical Reel / Shot
              </h2>
              <input
                required
                placeholder="Reel Title"
                value={reelForm.title}
                onChange={(e) => setReelForm({ ...reelForm, title: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
              />
              <input
                placeholder="Caption"
                value={reelForm.caption}
                onChange={(e) => setReelForm({ ...reelForm, caption: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
              />
              <select
                value={reelForm.productId}
                onChange={(e) => setReelForm({ ...reelForm, productId: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    Tag Product: {p.name} (₹{p.price})
                  </option>
                ))}
              </select>
              <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-plum/30 bg-alabaster text-xs font-semibold text-plum">
                <Upload className="h-4 w-4 text-gold" />
                {uploading ? 'Uploading...' : 'Upload MP4/WebM Video or 9:16 Photo'}
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e, 'reels', (res) =>
                      setReelForm((f) => ({
                        ...f,
                        mediaType: res.mediaType,
                        mediaUrl: res.url,
                        posterUrl: res.posterUrl || (res.mediaType === 'image' ? res.url : f.posterUrl),
                      }))
                    )
                  }
                />
              </label>
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-full bg-plum text-sm font-semibold text-gold"
              >
                Publish Shoppable Reel
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {reels.map((reel) => (
                <div
                  key={reel.id}
                  className="rounded-2xl bg-white p-3.5 border border-plum/10 flex items-center gap-3"
                >
                  <img
                    src={reel.posterUrl || reel.mediaUrl}
                    alt={reel.title}
                    className="h-20 w-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-plum truncate">{reel.title}</p>
                    <p className="text-xs text-obsidian/60">
                      {reel.mediaType.toUpperCase()} • {reel.archived ? 'Archived' : 'Live'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveReel({ ...reel, archived: !reel.archived })}
                    aria-label="Toggle archive"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-plum/15"
                  >
                    <Archive className="h-4 w-4 text-plum" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReel(reel.id)}
                    aria-label="Delete reel"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const slug =
                  prodForm.id ||
                  prodForm.name
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '');
                await saveProduct({
                  id: slug,
                  slug,
                  name: prodForm.name,
                  category: prodForm.category,
                  tags: [prodForm.category, 'Imported Nidha'],
                  mrp: Number(prodForm.mrp),
                  price: Number(prodForm.price),
                  fabric: prodForm.fabric,
                  color: prodForm.color,
                  sleeveCut: prodForm.sleeveCut,
                  embroidery: prodForm.embroidery,
                  customizable: prodForm.customizable,
                  inStock: prodForm.inStock,
                  stockCount: Number(prodForm.stockCount),
                  sizes: ['52', '54', '56', '58', '60'],
                  shortDescription: prodForm.shortDescription,
                  description: prodForm.shortDescription,
                  images: [
                    {
                      url: prodForm.imageUrl,
                      alt: `${prodForm.name} in ${prodForm.fabric} (${prodForm.color})`,
                    },
                  ],
                  faqs: [{ q: prodForm.faqQ, a: prodForm.faqA }],
                });
                setProdForm({ ...prodForm, id: '', name: '', shortDescription: '' });
              }}
              className="lg:col-span-5 rounded-3xl bg-white p-5 border border-plum/10 space-y-3"
            >
              <h2 className="font-editorial text-2xl font-semibold text-plum">
                Add / Update Abaya
              </h2>
              <input
                required
                placeholder="Abaya Title"
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  placeholder="MRP ₹"
                  value={prodForm.mrp}
                  onChange={(e) => setProdForm({ ...prodForm, mrp: Number(e.target.value) })}
                  className="min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
                />
                <input
                  type="number"
                  placeholder="Price ₹"
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                  className="min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
                />
                <div className="flex items-center justify-center rounded-xl bg-plum/5 text-xs font-bold text-plum">
                  {prodOff}% OFF
                </div>
              </div>
              <input
                placeholder="Fabric (e.g. Premium Imported Nidha)"
                value={prodForm.fabric}
                onChange={(e) => setProdForm({ ...prodForm, fabric: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Editorial Description"
                value={prodForm.shortDescription}
                onChange={(e) => setProdForm({ ...prodForm, shortDescription: e.target.value })}
                className="w-full rounded-xl border border-plum/20 p-3 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-plum">
                <input
                  type="checkbox"
                  checked={prodForm.customizable}
                  onChange={(e) => setProdForm({ ...prodForm, customizable: e.target.checked })}
                />
                Enable Custom Length / Color Tailoring
              </label>
              <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-plum/30 bg-alabaster text-xs font-semibold text-plum">
                <Upload className="h-4 w-4 text-gold" />
                {uploading ? 'Uploading...' : 'Upload Product Shot'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e, 'products', (res) =>
                      setProdForm((f) => ({ ...f, imageUrl: res.url }))
                    )
                  }
                />
              </label>
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-full bg-plum text-sm font-semibold text-gold flex items-center justify-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Save Abaya to Catalog
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-4 rounded-2xl bg-white p-3.5 border border-plum/10"
                >
                  <img
                    src={p.images?.[0]?.url}
                    alt={p.name}
                    className="h-20 w-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-editorial text-lg font-semibold text-plum truncate">
                      {p.name}
                    </p>
                    <p className="text-xs text-obsidian/65">
                      ₹{p.price} (MRP ₹{p.mrp}) &bull; Stock: {p.stockCount}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    aria-label={`Delete ${p.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const code = couponForm.code.trim().toUpperCase();
                await saveCoupon({ ...couponForm, id: code, code });
                setCouponForm({ ...couponForm, code: '' });
              }}
              className="lg:col-span-5 rounded-3xl bg-white p-5 border border-plum/10 space-y-3"
            >
              <h2 className="font-editorial text-2xl font-semibold text-plum">
                Create Promo / Scratch Code
              </h2>
              <input
                required
                placeholder="Code (e.g. RAMADAN20)"
                value={couponForm.code}
                onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm uppercase"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={couponForm.type}
                  onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                  className="min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
                >
                  <option value="percent">% Discount</option>
                  <option value="flat">Flat ₹ Discount</option>
                </select>
                <input
                  type="number"
                  placeholder="Value"
                  value={couponForm.value}
                  onChange={(e) => setCouponForm({ ...couponForm, value: Number(e.target.value) })}
                  className="min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
                />
              </div>
              <input
                type="number"
                placeholder="Min Cart Spend (₹)"
                value={couponForm.minSpend}
                onChange={(e) => setCouponForm({ ...couponForm, minSpend: Number(e.target.value) })}
                className="w-full min-h-[48px] rounded-xl border border-plum/20 px-3 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-plum">
                <input
                  type="checkbox"
                  checked={couponForm.inScratchPool}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, inScratchPool: e.target.checked })
                  }
                />
                Include in Client Scratch-Card Pool
              </label>
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-full bg-plum text-sm font-semibold text-gold"
              >
                Save Coupon
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className="flex items-center justify-between rounded-2xl bg-white p-4 border border-plum/10"
                >
                  <div>
                    <p className="font-editorial text-xl font-bold text-plum">{c.code}</p>
                    <p className="text-xs text-obsidian/65">
                      {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`} • Min ₹
                      {c.minSpend}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveCoupon({ ...c, inScratchPool: !c.inScratchPool })}
                      className={`min-h-[40px] rounded-full px-3 text-xs font-semibold ${
                        c.inScratchPool
                          ? 'bg-gold/25 text-plum'
                          : 'border border-plum/20 text-obsidian/60'
                      }`}
                    >
                      {c.inScratchPool ? 'In Scratch Pool' : 'Pool Off'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c.id)}
                      aria-label={`Delete ${c.code}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {['All', 'Online', 'COD'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setOrderFilter(f)}
                  className={`min-h-[48px] rounded-full px-5 text-xs font-semibold ${
                    orderFilter === f
                      ? 'bg-plum text-gold'
                      : 'bg-white border border-plum/20 text-obsidian'
                  }`}
                >
                  {f} Orders
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredOrders.map((ord) => {
                const waText = `Assalamu Alaikum ${ord.customerName}! Update from Noomi Abayas (Chemmad): Your order ${ord.id} is now "${ord.status}".`;
                return (
                  <div
                    key={ord.id}
                    className="rounded-3xl bg-white p-5 border border-plum/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-plum">{ord.id}</p>
                        <p className="text-xs text-obsidian/65">
                          {ord.customerName} • {ord.phone}
                        </p>
                      </div>
                      <span className="rounded-full bg-plum/10 px-3 py-1 text-xs font-semibold text-plum">
                        {ord.paymentMethod}
                      </span>
                    </div>

                    <p className="text-xs text-obsidian/75">
                      <strong>Address:</strong> {ord.address}, {ord.country}
                    </p>
                    {ord.customNotes && (
                      <p className="rounded-xl bg-gold/15 p-2.5 text-xs text-plum">
                        <strong>Customisation:</strong> {ord.customNotes}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-plum/10 gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                        aria-label={`Update status for ${ord.id}`}
                        className="min-h-[48px] flex-1 rounded-xl border border-plum/20 px-3 text-xs font-semibold text-plum"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <a
                        href={buildWhatsAppUrl(waText, ord.phone.replace(/\D/g, '') || undefined)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-[48px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp Update
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

