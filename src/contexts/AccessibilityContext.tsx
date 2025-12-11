'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

/**
 * Accessibility settings interface
 * Supports all accessibility features from Epic 10
 */
export interface AccessibilitySettings {
  // Story 10.5: Dyslexia-friendly mode
  dyslexiaMode: boolean;
  dyslexiaFont: boolean;
  increasedLetterSpacing: boolean;
  increasedLineHeight: boolean;
  reducedLineLength: boolean;
  backgroundColor: 'white' | 'cream' | 'lightBlue';

  // Story 10.6: High contrast mode
  highContrastMode: boolean;

  // Story 10.8: Reduced motion
  reducedMotion: boolean;

  // Story 10.4: Video captions
  captionsEnabled: boolean;
  captionFontSize: 'small' | 'medium' | 'large';
  captionTextColor: 'white' | 'yellow' | 'black';
  captionBackgroundColor: 'black' | 'gray' | 'transparent';
  captionPosition: 'bottom' | 'top';
}

const defaultSettings: AccessibilitySettings = {
  dyslexiaMode: false,
  dyslexiaFont: false,
  increasedLetterSpacing: false,
  increasedLineHeight: false,
  reducedLineLength: false,
  backgroundColor: 'white',
  highContrastMode: false,
  reducedMotion: false,
  captionsEnabled: true,
  captionFontSize: 'medium',
  captionTextColor: 'white',
  captionBackgroundColor: 'black',
  captionPosition: 'bottom',
};

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  resetSettings: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(defaultSettings);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('accessibility-settings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Failed to parse accessibility settings:', error);
      }
    }

    // Check OS-level prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setSettings((prev) => ({ ...prev, reducedMotion: true }));
    }
  }, []);

  // Apply settings to document when they change
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    // Dyslexia mode
    if (settings.dyslexiaMode || settings.dyslexiaFont) {
      body.classList.add('dyslexia-mode');
    } else {
      body.classList.remove('dyslexia-mode');
    }

    // Background color for dyslexia mode
    body.classList.remove('dyslexia-bg-cream', 'dyslexia-bg-light-blue');
    if (settings.backgroundColor === 'cream') {
      body.classList.add('dyslexia-bg-cream');
    } else if (settings.backgroundColor === 'lightBlue') {
      body.classList.add('dyslexia-bg-light-blue');
    }

    // High contrast mode
    if (settings.highContrastMode) {
      body.classList.add('high-contrast-mode');
    } else {
      body.classList.remove('high-contrast-mode');
    }

    // Reduced motion
    if (settings.reducedMotion) {
      body.classList.add('reduce-motion-mode');
    } else {
      body.classList.remove('reduce-motion-mode');
    }

    // Save to localStorage
    localStorage.setItem('accessibility-settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (newSettings: Partial<AccessibilitySettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.removeItem('accessibility-settings');
  };

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}
