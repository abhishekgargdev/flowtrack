'use client';

import React, { createContext, useContext, useEffect, useState, useSyncExternalStore, useCallback } from 'react';
import { ThemeId, ThemeOption } from '@/types';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'zinc',
    name: 'Obsidian Slate (Default)',
    description: 'Minimalist high-density developer dark workspace with cool cyan accents.',
    mode: 'dark',
    primaryHex: '#0ea5e9',
    surfaceHex: '#0f172a',
    accentLabel: 'Electric Sky',
  },
  {
    id: 'indigo',
    name: 'Midnight Linear',
    description: 'Deep space navy-indigo SaaS aesthetic with electric violet highlights.',
    mode: 'dark',
    primaryHex: '#6366f1',
    surfaceHex: '#0c0e1a',
    accentLabel: 'Electric Indigo',
  },
  {
    id: 'emerald',
    name: 'Cyber Mint & Emerald',
    description: 'High-contrast charcoal matrix with crisp emerald indicators.',
    mode: 'dark',
    primaryHex: '#10b981',
    surfaceHex: '#08140f',
    accentLabel: 'Cyber Mint',
  },
  {
    id: 'amber',
    name: 'Carbon Warm Amber',
    description: 'Warm industrial developer console with glowing bronze and amber.',
    mode: 'dark',
    primaryHex: '#f59e0b',
    surfaceHex: '#14110c',
    accentLabel: 'Solar Amber',
  },
  {
    id: 'rose',
    name: 'Crimson Velocity',
    description: 'High-contrast dark graphite paired with vivid rose and coral.',
    mode: 'dark',
    primaryHex: '#f43f5e',
    surfaceHex: '#140c10',
    accentLabel: 'Crimson Rose',
  },
  {
    id: 'nordic',
    name: 'Nordic Glacier',
    description: 'Deep polar steel navy paired with crisp glacier blue highlights.',
    mode: 'dark',
    primaryHex: '#38bdf8',
    surfaceHex: '#0c1a2e',
    accentLabel: 'Glacier Blue',
  },
  {
    id: 'purple',
    name: 'Tokyo Neon & Synth',
    description: 'High-tech cyber purple night with vibrant neon ultraviolet energy.',
    mode: 'dark',
    primaryHex: '#a855f7',
    surfaceHex: '#150f29',
    accentLabel: 'Neon Ultraviolet',
  },
  {
    id: 'light-clean',
    name: 'Studio White (Day Mode)',
    description: 'Ultra-crisp porcelain daytime canvas with cobalt blue focus.',
    mode: 'light',
    primaryHex: '#2563eb',
    surfaceHex: '#ffffff',
    accentLabel: 'Cobalt Day',
  },
];

function applyThemeToDOM(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', themeId);
  const selected = THEME_OPTIONS.find((t) => t.id === themeId) || THEME_OPTIONS[0];

  if (selected.mode === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.add('light');
    root.classList.remove('dark');
  }
}

function subscribeToTheme(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('flowtrack-theme-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('flowtrack-theme-change', callback);
  };
}

function getThemeSnapshot(): ThemeId {
  if (typeof window === 'undefined') return 'zinc';
  const saved = localStorage.getItem('flowtrack_theme') as ThemeId;
  if (saved && THEME_OPTIONS.some((t) => t.id === saved)) {
    return saved;
  }
  return 'zinc';
}

function getThemeServerSnapshot(): ThemeId {
  return 'zinc';
}

interface ThemeContextType {
  currentTheme: ThemeId;
  themeConfig: ThemeOption;
  setTheme: (theme: ThemeId) => void;
  availableThemes: ThemeOption[];
  isThemeModalOpen: boolean;
  setIsThemeModalOpen: (open: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const currentTheme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  useEffect(() => {
    applyThemeToDOM(currentTheme);
  }, [currentTheme]);

  const setTheme = useCallback((theme: ThemeId) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('flowtrack_theme', theme);
      window.dispatchEvent(new Event('flowtrack-theme-change'));
    }
    applyThemeToDOM(theme);
  }, []);

  const themeConfig = THEME_OPTIONS.find((t) => t.id === currentTheme) || THEME_OPTIONS[0];

  return (
    <ThemeContext.Provider
      value={{
        currentTheme,
        themeConfig,
        setTheme,
        availableThemes: THEME_OPTIONS,
        isThemeModalOpen,
        setIsThemeModalOpen,
      }}
    >
      <div
        suppressHydrationWarning
        className={`theme-${currentTheme} min-h-screen transition-colors duration-200`}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
