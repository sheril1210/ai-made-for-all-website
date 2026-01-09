'use client';

// Prevent static generation - requires AccessibilityProvider
export const dynamic = 'force-dynamic';

import React from 'react';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { cn } from '@/lib/utils';

/**
 * Accessibility Settings Page
 * Stories 10.5, 10.6, 10.8 - User-configurable accessibility preferences
 */
export default function AccessibilitySettingsPage() {
  const { settings, updateSettings, resetSettings } = useAccessibility();

  return (
    <main id="main-content" className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-2">Accessibility Settings</h1>
      <p className="text-muted-foreground mb-8">
        Customize your experience to make the platform more accessible and comfortable for you.
      </p>

      {/* Dyslexia-Friendly Mode (Story 10.5) */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Reading Mode Preferences</h2>

        <div className="space-y-6">
          {/* Dyslexia-Friendly Font */}
          <div className="flex items-start gap-4">
            <input
              type="checkbox"
              id="dyslexia-font"
              checked={settings.dyslexiaFont}
              onChange={(e) => updateSettings({ dyslexiaFont: e.target.checked })}
              className="mt-1 h-5 w-5 rounded border-gray-300"
              aria-describedby="dyslexia-font-help"
            />
            <div className="flex-1">
              <label htmlFor="dyslexia-font" className="font-medium cursor-pointer">
                Enable Dyslexia-Friendly Font
              </label>
              <p id="dyslexia-font-help" className="text-sm text-muted-foreground">
                Uses Atkinson Hyperlegible font designed for improved readability
              </p>
              {settings.dyslexiaFont && (
                <div className="mt-2 p-3 bg-muted rounded" style={{ fontFamily: 'Atkinson Hyperlegible, sans-serif' }}>
                  Preview: The quick brown fox jumps over the lazy dog<br />
                  AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTt
                </div>
              )}
            </div>
          </div>

          {/* Background Color */}
          <div>
            <label className="font-medium block mb-3">Background Color</label>
            <div className="space-y-2">
              {[
                { value: 'white', label: 'White', description: 'Clean, standard background' },
                { value: 'cream', label: 'Cream', description: 'Reduces glare, softer on eyes' },
                { value: 'lightBlue', label: 'Light Blue', description: 'Calming, reduces visual stress' },
              ].map((option) => (
                <div key={option.value} className="flex items-center gap-3">
                  <input
                    type="radio"
                    id={`bg-${option.value}`}
                    name="backgroundColor"
                    value={option.value}
                    checked={settings.backgroundColor === option.value}
                    onChange={(e) => updateSettings({ backgroundColor: e.target.value as any })}
                    className="h-4 w-4"
                  />
                  <label htmlFor={`bg-${option.value}`} className="cursor-pointer flex-1">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-sm text-muted-foreground ml-2">{option.description}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* High Contrast Mode (Story 10.6) */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Color & Contrast</h2>

        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <input
              type="checkbox"
              id="high-contrast"
              checked={settings.highContrastMode}
              onChange={(e) => updateSettings({ highContrastMode: e.target.checked })}
              className="mt-1 h-5 w-5 rounded border-gray-300"
              aria-describedby="high-contrast-help"
            />
            <div className="flex-1">
              <label htmlFor="high-contrast" className="font-medium cursor-pointer">
                Enable High Contrast Mode
              </label>
              <p id="high-contrast-help" className="text-sm text-muted-foreground">
                Pure black text on white background with thicker borders for better visibility
              </p>
            </div>
          </div>

          {/* Color Contrast Ratios */}
          <div className="mt-6">
            <h3 className="font-medium mb-3">Color Contrast Ratios (WCAG AA Compliance)</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between p-2 bg-muted rounded">
                <span>✓ Primary Blue:</span>
                <span className="font-mono">7.5:1 (Meets AA)</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted rounded">
                <span>✓ Success Green:</span>
                <span className="font-mono">4.5:1 (Meets AA)</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted rounded">
                <span>✓ Warning Orange:</span>
                <span className="font-mono">5.2:1 (Meets AA)</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted rounded">
                <span>✓ Error Red:</span>
                <span className="font-mono">6.1:1 (Meets AA)</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted rounded">
                <span>✓ Body Text:</span>
                <span className="font-mono">16.5:1 (Meets AAA)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reduced Motion (Story 10.8) */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Motion & Animation</h2>

        <div className="flex items-start gap-4">
          <input
            type="checkbox"
            id="reduce-motion"
            checked={settings.reducedMotion}
            onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
            className="mt-1 h-5 w-5 rounded border-gray-300"
            aria-describedby="reduce-motion-help"
          />
          <div className="flex-1">
            <label htmlFor="reduce-motion" className="font-medium cursor-pointer">
              Reduce Motion
            </label>
            <p id="reduce-motion-help" className="text-sm text-muted-foreground">
              Minimize animations and transitions that may cause discomfort or distraction
            </p>
          </div>
        </div>
      </section>

      {/* Video Captions (Story 10.4) */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Video Captions</h2>

        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <input
              type="checkbox"
              id="captions-enabled"
              checked={settings.captionsEnabled}
              onChange={(e) => updateSettings({ captionsEnabled: e.target.checked })}
              className="mt-1 h-5 w-5 rounded border-gray-300"
            />
            <div className="flex-1">
              <label htmlFor="captions-enabled" className="font-medium cursor-pointer">
                Enable Captions by Default
              </label>
            </div>
          </div>

          {settings.captionsEnabled && (
            <>
              <div>
                <label htmlFor="caption-size" className="font-medium block mb-2">
                  Caption Font Size
                </label>
                <select
                  id="caption-size"
                  value={settings.captionFontSize}
                  onChange={(e) => updateSettings({ captionFontSize: e.target.value as any })}
                  className="w-full p-2 border rounded min-h-[44px]"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>

              <div>
                <label htmlFor="caption-text-color" className="font-medium block mb-2">
                  Caption Text Color
                </label>
                <select
                  id="caption-text-color"
                  value={settings.captionTextColor}
                  onChange={(e) => updateSettings({ captionTextColor: e.target.value as any })}
                  className="w-full p-2 border rounded min-h-[44px]"
                >
                  <option value="white">White</option>
                  <option value="yellow">Yellow</option>
                  <option value="black">Black</option>
                </select>
              </div>

              <div>
                <label htmlFor="caption-bg-color" className="font-medium block mb-2">
                  Caption Background Color
                </label>
                <select
                  id="caption-bg-color"
                  value={settings.captionBackgroundColor}
                  onChange={(e) => updateSettings({ captionBackgroundColor: e.target.value as any })}
                  className="w-full p-2 border rounded min-h-[44px]"
                >
                  <option value="black">Black</option>
                  <option value="gray">Gray</option>
                  <option value="transparent">Transparent</option>
                </select>
              </div>

              <div>
                <label htmlFor="caption-position" className="font-medium block mb-2">
                  Caption Position
                </label>
                <select
                  id="caption-position"
                  value={settings.captionPosition}
                  onChange={(e) => updateSettings({ captionPosition: e.target.value as any })}
                  className="w-full p-2 border rounded min-h-[44px]"
                >
                  <option value="bottom">Bottom</option>
                  <option value="top">Top</option>
                </select>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={resetSettings}
          className="px-6 py-3 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 min-h-[44px] min-w-[44px]"
        >
          Reset to Default
        </button>
        <p className="text-sm text-muted-foreground flex items-center">
          Settings are saved automatically and will persist across sessions
        </p>
      </div>
    </main>
  );
}
