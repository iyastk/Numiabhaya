'use client';

import { useEffect, useRef } from 'react';

let locks = 0;

/**
 * Shared behaviour for drawers and modals: locks page scroll, closes on Escape,
 * keeps keyboard focus inside, and restores focus on close.
 */
export default function useOverlay(open, onClose) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    if (locks++ === 0) document.body.style.overflow = 'hidden';
    const panel = ref.current;
    if (panel && !panel.contains(document.activeElement)) panel.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === 'Escape') return close.current?.();
      if (e.key !== 'Tab' || !panel) return;
      const items = panel.querySelectorAll('a[href],button:not([disabled]),input,select,textarea');
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (--locks === 0) document.body.style.overflow = '';
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return ref;
}
