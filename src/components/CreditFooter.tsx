"use client";

import React from "react";
import { useLanguage } from "./LanguageProvider";

export function CreditFooter() {
  const { t } = useLanguage();

  return (
    <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-8 pt-6 mt-auto">
      <div className="glass-panel px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 text-center sm:text-left">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white p-1 shadow-sm border border-slate-200/80 flex items-center justify-center shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-ct.png"
            alt="แผนกวิชาเทคโนโลยีคอมพิวเตอร์"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="leading-snug">
          <p className="text-xs sm:text-sm font-semibold text-theme-primary">
            {t.developedBy} {t.creditDepartment}
          </p>
          <p className="text-xs text-theme-muted mt-0.5">{t.creditCollege}</p>
        </div>
      </div>
    </footer>
  );
}
