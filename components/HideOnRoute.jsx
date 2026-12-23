'use client';

import { usePathname } from 'next/navigation';

/** Lets full-screen experiences drop surrounding chrome. */
export default function HideOnRoute({ path, children }) {
  return usePathname() === path ? null : children;
}
