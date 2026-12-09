import { createContext, useContext, ReactNode } from 'react';
import { ThemeMode } from '../types';

export interface ThemeContextValue {
  themeMode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeMode: 'light',
  isDark: false,
  setThemeMode: () => {},
});

export function ThemeProvider({
  themeMode,
  isDark,
  setThemeMode,
  children,
}: ThemeContextValue & { children: ReactNode }) {
  return (
    <ThemeContext.Provider value={{ themeMode, isDark, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Shared hook replacing duplicated per-component MutationObservers.
 * Returns the resolved dark-mode boolean reactively from ThemeContext.
 */
export function useResolvedTheme(): boolean {
  return useContext(ThemeContext).isDark;
}

export function useThemeControl(): ThemeContextValue {
  return useContext(ThemeContext);
}
