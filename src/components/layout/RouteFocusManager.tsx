'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * RouteFocusManager (Story 10.2)
 * Manages focus on SPA route changes to ensure page change is announced to screen readers
 * and that focus starts at a logical place (the main heading or container).
 */
export function RouteFocusManager() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    // On route change or initial load, move focus to the first H1 or the main content container
    const focusTarget = document.querySelector('h1') || document.querySelector('#main-content');
    
    if (focusTarget) {
      // Small delay to ensure the DOM is updated after route change
      setTimeout(() => {
        // For screen readers to announce the change, we make it focusable if it isn't
        if (focusTarget instanceof HTMLElement) {
          const originalTabIndex = focusTarget.getAttribute('tabindex');
          if (!originalTabIndex) {
            focusTarget.setAttribute('tabindex', '-1');
          }
          
          focusTarget.focus({ preventScroll: true });
          
          // Remove tabindex if we added it temporarily
          if (!originalTabIndex) {
            const handleBlur = () => {
              focusTarget.removeAttribute('tabindex');
              focusTarget.removeEventListener('blur', handleBlur);
            };
            focusTarget.addEventListener('blur', handleBlur);
          }
        }
      }, 100);
    }
  }, [pathname]);

  return null;
}
