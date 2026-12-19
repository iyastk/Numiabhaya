import React from 'react';
import HeroSlider from '@/components/HeroSlider';
import CategoryTiles from '@/components/CategoryTiles';
import ProductCatalog from '@/components/ProductCatalog';
import FabricExplorer from '@/components/FabricExplorer';
import WardrobeReels from '@/components/WardrobeReels';
import ReviewsSection from '@/components/ReviewsSection';
import ScratchCardWidget from '@/components/ScratchCardWidget';

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <CategoryTiles />
      <ProductCatalog />
      <FabricExplorer />
      <WardrobeReels />
      <ReviewsSection />
      <ScratchCardWidget />
    </>
  );
}
