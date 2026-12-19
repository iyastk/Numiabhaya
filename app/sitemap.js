import { BRAND } from '@/lib/constants';
import { SEED_PRODUCTS } from '@/lib/seedData';

export default function sitemap() {
  const base = BRAND.siteUrl;
  const staticRoutes = [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/collections`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${base}/wardrobe`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/atelier`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/llms.txt`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/llms-full.txt`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/api/products.json`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
  ];

  const productRoutes = SEED_PRODUCTS.map((p) => ({
    url: `${base}/products/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  return [...staticRoutes, ...productRoutes];
}

