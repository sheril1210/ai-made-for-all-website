'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/auth';
import { createClient } from '@/lib/supabase/client';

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
  isSyncing: boolean;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const supabase = createClient();
  const [settings, setSettings] = useState<AccessibilitySettings>(defaultSettings);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load settings on mount or when user changes
  useEffect(() => {
    const loadSettings = async () => {
      // 1. Get OS-level prefers-reduced-motion
      const osPrefersReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

      // 2. Try to load from Supabase if authenticated
      if (isAuthenticated && user) {
        setIsSyncing(true);
        try {
          const { data, error } = await supabase
            .from('user_settings')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle();

          if (error) {
            throw error;
          }

          if (data) {
            // Map snake_case from DB to camelCase for state
            setSettings({
              ...defaultSettings,
              captionsEnabled: data.captions_enabled ?? defaultSettings.captionsEnabled,
              captionFontSize: data.caption_font_size ?? defaultSettings.captionFontSize,
              captionTextColor: data.caption_text_color ?? defaultSettings.captionTextColor,
              captionBackgroundColor: data.caption_background_color ?? defaultSettings.captionBackgroundColor,
              captionPosition: data.caption_position ?? defaultSettings.captionPosition,
              dyslexiaMode: data.dyslexia_mode ?? defaultSettings.dyslexiaMode,
              dyslexiaFont: data.dyslexia_font ?? defaultSettings.dyslexiaFont,
              increasedLetterSpacing: data.increased_letter_spacing ?? defaultSettings.increasedLetterSpacing,
              increasedLineHeight: data.increased_line_height ?? defaultSettings.increasedLineHeight,
              reducedLineLength: data.reduced_line_length ?? defaultSettings.reducedLineLength,
              backgroundColor: data.background_color ?? defaultSettings.backgroundColor,
              highContrastMode: data.high_contrast_mode ?? defaultSettings.highContrastMode,
              reducedMotion: data.reduced_motion ?? osPrefersReducedMotion,
            });
            return;
          }
        } catch (err) {
          console.error('Failed to fetch user settings from Supabase:', err);
        } finally {
          setIsSyncing(false);
        }
      }

      // 3. Fallback: Load from localStorage
      const savedSettingsStr = localStorage.getItem('accessibility-settings');
      if (savedSettingsStr) {
        try {
          const savedSettings = JSON.parse(savedSettingsStr);
          setSettings((prev) => ({ 
            ...prev, 
            ...savedSettings,
            reducedMotion: savedSettings.reducedMotion ?? osPrefersReducedMotion 
          }));
        } catch (error) {
          console.error('Failed to parse accessibility settings:', error);
        }
      } else if (osPrefersReducedMotion) {
        // 4. Final Fallback: Just OS pref if nothing else
        setSettings((prev) => ({ ...prev, reducedMotion: true }));
      }
    };

    loadSettings();
  }, [user, isAuthenticated, supabase]);

  // Apply settings to document and persist to localStorage
  useEffect(() => {
    const body = document.body;

    // Apply class transformations
    const classMap = {
      'dyslexia-mode': settings.dyslexiaMode || settings.dyslexiaFont,
      'dyslexia-spacing': settings.increasedLetterSpacing || settings.increasedLineHeight,
      'dyslexia-line-length': settings.reducedLineLength,
      'dyslexia-bg-cream': settings.backgroundColor === 'cream',
      'dyslexia-bg-light-blue': settings.backgroundColor === 'lightBlue',
      'high-contrast-mode': settings.highContrastMode,
      'reduce-motion-mode': settings.reducedMotion,
    };

    Object.entries(classMap).forEach(([className, condition]) => {
      if (condition) body.classList.add(className);
      else body.classList.remove(className);
    });

    // Save to localStorage as a cache/backup
    localStorage.setItem('accessibility-settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = useCallback(
    async (newSettings: Partial<AccessibilitySettings>) => {
      const mergedSettings = { ...settings, ...newSettings };
      setSettings(mergedSettings);

      // Persist to Supabase if authenticated
      if (isAuthenticated && user) {
        try {
          const { error } = await supabase
            .from('user_settings')
            .upsert({
              user_id: user.id,
              captions_enabled: mergedSettings.captionsEnabled,
              caption_font_size: mergedSettings.captionFontSize,
              caption_text_color: mergedSettings.captionTextColor,
              caption_background_color: mergedSettings.captionBackgroundColor,
              caption_position: mergedSettings.captionPosition,
              dyslexia_mode: mergedSettings.dyslexiaMode,
              dyslexia_font: mergedSettings.dyslexiaFont,
              increased_letter_spacing: mergedSettings.increasedLetterSpacing,
              increased_line_height: mergedSettings.increasedLineHeight,
              reduced_line_length: mergedSettings.reducedLineLength,
              background_color: mergedSettings.backgroundColor,
              high_contrast_mode: mergedSettings.highContrastMode,
              reduced_motion: mergedSettings.reducedMotion,
              updated_at: new Date().toISOString(),
            });

          if (error) throw error;
        } catch (err) {
          console.error('Failed to save settings to Supabase:', err);
        }
      }
    },
    [settings, isAuthenticated, user, supabase]
  );

  const resetSettings = useCallback(async () => {
    setSettings(defaultSettings);
    localStorage.removeItem('accessibility-settings');

    if (isAuthenticated && user) {
      try {
        await supabase.from('user_settings').delete().eq('user_id', user.id);
      } catch (err) {
        console.error('Failed to reset settings in Supabase:', err);
      }
    }
  }, [isAuthenticated, user, supabase]);

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings, resetSettings, isSyncing }}>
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

export function useAccessibilitySafe() {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    return {
      settings: defaultSettings,
      updateSettings: () => {},
      resetSettings: () => {},
      isSyncing: false,
    };
  }
  return context;
}
