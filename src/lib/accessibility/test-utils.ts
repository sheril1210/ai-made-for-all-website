/**
 * Accessibility testing utilities for Jest
 * Story 10.10: Accessibility Testing & Continuous Monitoring
 */

import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

/**
 * Run axe accessibility tests on a component
 */
export async function testAccessibility(container: HTMLElement) {
  const results = await axe(container);
  expect(results).toHaveNoViolations();
  return results;
}

/**
 * Test keyboard navigation
 */
export function simulateKeyPress(key: string, element?: HTMLElement) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  (element || document.activeElement || document.body).dispatchEvent(event);
}

/**
 * Test focus management
 */
export function getFocusedElement(): HTMLElement | null {
  return document.activeElement as HTMLElement;
}

/**
 * Test ARIA attributes
 */
export function testARIAAttributes(element: HTMLElement, expectedAttributes: Record<string, string>) {
  Object.entries(expectedAttributes).forEach(([attr, value]) => {
    expect(element.getAttribute(attr)).toBe(value);
  });
}

/**
 * Test screen reader announcements
 */
export function testScreenReaderAnnouncement(container: HTMLElement, expectedText: string) {
  const liveRegion = container.querySelector('[aria-live]');
  expect(liveRegion).toBeTruthy();
  expect(liveRegion?.textContent).toContain(expectedText);
}

/**
 * Test color contrast
 */
export function testColorContrast(foreground: string, background: string, minRatio: number = 4.5) {
  const ratio = getContrastRatio(foreground, background);
  expect(ratio).toBeGreaterThanOrEqual(minRatio);
}

function getContrastRatio(color1: string, color2: string): number {
  const luminance1 = getRelativeLuminance(color1);
  const luminance2 = getRelativeLuminance(color2);
  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);
  return (lighter + 0.05) / (darker + 0.05);
}

function getRelativeLuminance(color: string): number {
  const rgb = hexToRgb(color);
  if (!rgb) return 0;

  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((val) => {
    val = val / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Test touch target sizes
 */
export function testTouchTargetSize(element: HTMLElement, minSize: number = 44) {
  const rect = element.getBoundingClientRect();
  expect(rect.width).toBeGreaterThanOrEqual(minSize);
  expect(rect.height).toBeGreaterThanOrEqual(minSize);
}
