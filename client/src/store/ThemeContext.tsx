import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

export type Theme = 'ocean' | 'midnight';

export const themes: { id: Theme; label: string; emoji: string; color: string; desc: string }[] = [
  { id: 'ocean', label: 'Light', emoji: '☀️', color: '#2563EB', desc: 'Clean and bright (default)' },
  { id: 'midnight', label: 'Dark', emoji: '🌙', color: '#3B82F6', desc: 'Easy on the eyes at night' },
];
export function roleDefaultTheme(role?: string): Theme {
  switch (role?.toUpperCase()) {
    case 'FRESHER':
      return 'ocean';
    case 'CLIENT':
      return 'midnight';
    case 'MENTOR':
      return 'ocean';
    default:
      return 'ocean';
  }
}
const STORAGE_KEY = 'freshfly_theme';

const isTheme = (value: unknown): value is Theme =>
  value === 'ocean' || value === 'midnight';

function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isTheme(stored) ? stored : 'ocean';
  } catch {
    return 'ocean';
  }
}

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const setTheme = (next: Theme) => {
    setThemeState(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* ignore */ }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}