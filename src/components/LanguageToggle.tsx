"use client";

import React from "react";
import { useLanguage } from "./LanguageProvider";

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-full p-1 theme-control-pill shadow-sm"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLang("th")}
        className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 ${
          lang === "th"
            ? "btn-primary-gradient text-white shadow-sm"
            : "text-theme-muted hover:text-theme-primary"
        }`}
      >
        TH
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 ${
          lang === "en"
            ? "btn-primary-gradient text-white shadow-sm"
            : "text-theme-muted hover:text-theme-primary"
        }`}
      >
        EN
      </button>
    </div>
  );
}
