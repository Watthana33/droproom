"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Globe,
  PlusCircle,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { useLanguage } from "@/components/LanguageProvider";
import {
  generateRoomCode,
  isValidRoomCode,
  normalizeRoomCode,
} from "@/lib/room-code";

export default function LandingPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateRoom = () => {
    setIsCreating(true);
    const code = generateRoomCode(6);
    router.push(`/room/${code}`);
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeRoomCode(joinCode);
    if (!isValidRoomCode(normalized)) {
      setError(t.invalidCodeError);
      return;
    }
    setError("");
    router.push(`/room/${normalized}`);
  };

  const handleEnterPublic = () => {
    router.push("/room/public");
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Top Bar: Theme Switcher + Language Toggle */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-5 flex flex-wrap items-center justify-end gap-2.5">
        <ThemeSwitcher />
        <LanguageToggle />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <div className="w-full max-w-5xl flex flex-col items-center">
          {/* Brand Header */}
          <div className="text-center mb-7 sm:mb-9 animate-fade-in">
            <div className="mb-3.5 flex justify-center">
              <BrandLogo size="lg" surface="hero" />
            </div>
            <p
              className="text-sm sm:text-base md:text-lg max-w-3xl mx-auto leading-relaxed font-medium px-2 text-balance"
              style={{ color: "var(--hero-subtext)" }}
            >
              {t.subtitle}
            </p>
          </div>

          {/* Central Glass Card */}
          <div className="w-full max-w-lg glass-panel p-5 sm:p-8 mb-8 sm:mb-10 animate-slide-up">
            {/* 1. Primary Create Room Button */}
            <button
              type="button"
              onClick={handleCreateRoom}
              disabled={isCreating}
              className="w-full min-h-[52px] btn-primary-gradient font-semibold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-base sm:text-lg disabled:opacity-60"
            >
              <PlusCircle className="w-5 h-5 shrink-0" />
              <span>{t.createRoom}</span>
            </button>

            {/* 2. Nested Join With Code Box */}
            <div className="mt-5 glass-panel-nested p-4 sm:p-5">
              <p className="text-xs sm:text-sm font-medium text-theme-muted mb-3 text-center">
                {t.orJoinWithCode}
              </p>
              <form
                onSubmit={handleJoinRoom}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase().slice(0, 12));
                    if (error) setError("");
                  }}
                  placeholder={t.roomCodePlaceholder}
                  aria-label={t.orJoinWithCode}
                  className="flex-1 min-h-[46px] theme-input rounded-xl px-4 py-2.5 text-sm sm:text-base font-mono tracking-widest uppercase"
                />
                <button
                  type="submit"
                  className="min-h-[46px] px-5 py-2.5 rounded-xl theme-soft-btn font-semibold text-sm sm:text-base flex items-center justify-center gap-1.5 shrink-0"
                >
                  <span>{t.joinRoom}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
              {error && (
                <p className="mt-2.5 text-xs text-red-500 font-medium text-center">
                  {error}
                </p>
              )}
            </div>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div
                className="h-px flex-1"
                style={{ background: "var(--border-subtle)" }}
              />
              <span className="text-[11px] uppercase tracking-widest text-theme-muted font-semibold">
                OR
              </span>
              <div
                className="h-px flex-1"
                style={{ background: "var(--border-subtle)" }}
              />
            </div>

            {/* 3. Public Room Button */}
            <button
              type="button"
              onClick={handleEnterPublic}
              className="w-full min-h-[48px] btn-emerald-gradient font-semibold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-sm sm:text-base"
            >
              <Globe className="w-5 h-5 shrink-0" />
              <span>{t.enterPublicRoom}</span>
            </button>
          </div>

          {/* 3-Column Feature Cards (1-col Mobile, 2-col Tablet/iPad, 3-col Desktop) */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            <div className="glass-panel p-5 sm:p-6 transition-transform duration-200 hover:-translate-y-0.5">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4"
                style={{
                  background: "var(--accent-soft-bg)",
                  border: "1px solid var(--accent-soft-border)",
                  color: "var(--accent-text)",
                }}
              >
                <Zap className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-theme-primary mb-2">
                {t.feature1Title}
              </h2>
              <p className="text-sm text-theme-secondary leading-relaxed">
                {t.feature1Desc}
              </p>
            </div>

            <div className="glass-panel p-5 sm:p-6 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="w-11 h-11 rounded-2xl badge-emerald flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-theme-primary mb-2">
                {t.feature2Title}
              </h2>
              <p className="text-sm text-theme-secondary leading-relaxed">
                {t.feature2Desc}
              </p>
            </div>

            <div className="glass-panel p-5 sm:p-6 sm:col-span-2 lg:col-span-1 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="w-11 h-11 rounded-2xl badge-amber flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-theme-primary mb-2">
                {t.feature3Title}
              </h2>
              <p className="text-sm text-theme-secondary leading-relaxed">
                {t.feature3Desc}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
