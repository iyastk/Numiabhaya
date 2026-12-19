import React from 'react';
import { notFound } from 'next/navigation';
import { SEED_PRODUCTS } from '@/lib/seedData';
import { BRAND } from '@/lib/constants';
import {
  buildProductSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '@/lib/schema';
import JsonLd from '@/components/JsonLd';
import ProductDetailClient from '@/components/ProductDetailClient';

export async function generateStaticParams() {
  return SEED_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return { title: 'Product Not Found' };

  return {
    title: `${product.name} — ${product.fabric}`,
    description: `${product.shortDescription} Available in sizes 52–60 with customisation and worldwide shipping from Chemmad, Kerala.`,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | ${BRAND.name}`,
      description: product.shortDescription,
      url: `${BRAND.siteUrl}/products/${product.slug}`,
      images: product.images?.map((i) => ({ url: i.url, alt: i.alt })) || [],
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  const productSchema = buildProductSchema(product);
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: product.category, path: '/#collections' },
    { name: product.name, path: `/products/${product.slug}` },
  ]);
  const faqSchema = buildFaqSchema(product.faqs);

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}
      <ProductDetailClient product={product} />
    </>
  );
}

