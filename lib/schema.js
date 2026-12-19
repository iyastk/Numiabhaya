import { BRAND, ABAYA_SIZES } from './constants';

export function buildOrganizationAndLocalBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ClothingStore', 'LocalBusiness'],
    '@id': `${BRAND.siteUrl}/#organization`,
    name: BRAND.name,
    alternateName: 'NOOMI ABAYAS',
    slogan: `${BRAND.tagline} | ${BRAND.secondaryTagline}`,
    url: BRAND.siteUrl,
    email: BRAND.email,
    telephone: BRAND.phones[0],
    sameAs: [BRAND.instagramUrl],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Chemmad',
      addressLocality: 'Malappuram',
      addressRegion: 'Kerala',
      postalCode: '676306',
      addressCountry: 'IN',
    },
    areaServed: ['IN', 'AE', 'SA', 'QA', 'GB', 'US', 'SG'],
    openingHours: 'Mo-Sa 10:00-20:00',
    priceRange: '₹₹₹',
  };
}

export function buildProductSchema(product) {
  const url = `${BRAND.siteUrl}/products/${product.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.description,
    image: (product.images || []).map((img) => `${BRAND.siteUrl}${img.url.startsWith('/') ? img.url : `/${img.url}`}`),
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: BRAND.name,
    },
    material: product.fabric,
    color: product.color,
    size: (product.sizes || ABAYA_SIZES.map((s) => s.size)).join(', '),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'INR',
      price: product.price,
      priceValidUntil: '2026-12-31',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: BRAND.name,
      },
      shippingDetails: [
        {
          '@type': 'OfferShippingDetails',
          shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 5, unitCode: 'DAY' },
          },
        },
        {
          '@type': 'OfferShippingDetails',
          shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'AE' },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 5, maxValue: 8, unitCode: 'DAY' },
          },
        },
      ],
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: ['IN', 'AE', 'SA'],
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
        returnMethod: 'https://schema.org/ReturnByMail',
      },
    },
  };
}

export function buildBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${BRAND.siteUrl}${item.path}`,
    })),
  };
}

export function buildFaqSchema(faqs = []) {
  if (!faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

