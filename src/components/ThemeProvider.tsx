"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ThemeId = "sky" | "emerald" | "cyber" | "forest";

export interface ThemeOption {
  id: ThemeId;
  labelTh: string;
  labelEn: string;
  swatch: string;
  isDark: boolean;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "sky",
    labelTh: "ฟ้าสดใส",
    labelEn: "Sky",
    swatch: "linear-gradient(135deg, #0284c7, #38bdf8)",
    isDark: false,
  },
  {
    id: "emerald",
    labelTh: "เขียวสดชื่น",
    labelEn: "Emerald",
    swatch: "linear-gradient(135deg, #059669, #34d399)",
    isDark: false,
  },
  {
    id: "cyber",
    labelTh: "ไซเบอร์มืด",
    labelEn: "Cyber",
    swatch: "linear-gradient(135deg, #6366f1, #06b6d4)",
    isDark: true,
  },
  {
    id: "forest",
    labelTh: "เขียวมืด",
    labelEn: "Forest",
    swatch: "linear-gradient(135deg, #065f46, #10b981)",
    isDark: true,
  },
];

const STORAGE_KEY = "droproom_theme";

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("sky");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ThemeId | null;
      if (saved && THEME_OPTIONS.some((t) => t.id === saved)) {
        setThemeState(saved);
        document.documentElement.setAttribute("data-theme", saved);
      } else {
        document.documentElement.setAttribute("data-theme", "sky");
      }
    } catch {
      document.documentElement.setAttribute("data-theme", "sky");
    }
  }, []);

  const setTheme = (next: ThemeId) => {
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const isDark = theme === "cyber" || theme === "forest";

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
