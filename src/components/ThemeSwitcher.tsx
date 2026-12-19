"use client";

import React from "react";
import { Palette } from "lucide-react";
import { THEME_OPTIONS, useTheme } from "./ThemeProvider";
import { useLanguage } from "./LanguageProvider";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const { lang, t } = useLanguage();

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 theme-control-pill shadow-sm"
      role="group"
      aria-label={t.themeLabel}
    >
      <Palette className="w-3.5 h-3.5 text-theme-muted hidden sm:block shrink-0" />
      {THEME_OPTIONS.map((opt) => {
        const active = theme === opt.id;
        const label = lang === "th" ? opt.labelTh : opt.labelEn;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            title={label}
            aria-label={label}
            aria-pressed={active}
            className={`relative w-6 h-6 sm:w-6 sm:h-6 rounded-full transition-all duration-200 flex items-center justify-center shrink-0 ${
              active
                ? "scale-110 ring-2 ring-offset-2 ring-sky-400"
                : "opacity-80 hover:opacity-100 hover:scale-105"
            }`}
            style={{
              background: opt.swatch,
              boxShadow: active
                ? "0 0 0 2px rgba(255,255,255,0.9)"
                : "inset 0 0 0 1px rgba(255,255,255,0.4)",
            }}
          />
        );
      })}
    </div>
  );
}
