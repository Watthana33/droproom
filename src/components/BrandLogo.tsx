"use client";

import React from "react";

interface BrandLogoProps {
  size?: "sm" | "lg";
  surface?: "hero" | "panel";
}

export function BrandLogo({ size = "lg", surface = "hero" }: BrandLogoProps) {
  const isLarge = size === "lg";
  const isHero = surface === "hero";

  return (
    <div className="inline-flex items-center gap-3 sm:gap-4 select-none">
      <div
        className={`${
          isLarge
            ? "w-14 h-14 sm:w-16 sm:h-16 rounded-2xl p-1.5"
            : "w-10 h-10 rounded-xl p-1"
        } bg-white/95 shadow-lg ring-2 ring-white/75 flex items-center justify-center shrink-0 overflow-hidden`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-ct.png"
          alt="Computer Technology UdonthaniTechnical"
          className="w-full h-full object-contain"
        />
      </div>
      <div className="flex flex-col text-left leading-tight">
        <span
          className={`${
            isLarge ? "text-3xl sm:text-5xl" : "text-xl sm:text-2xl"
          } font-extrabold tracking-tight`}
        >
          <span
            style={{
              color: isHero ? "var(--hero-text)" : "var(--text-primary)",
            }}
          >
            Drop
          </span>
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: isHero
                ? "var(--wordmark-second)"
                : "var(--wordmark-panel-second)",
            }}
          >
            Room
          </span>
        </span>
        <span
          className={`${
            isLarge
              ? "text-xs sm:text-sm mt-0.5 tracking-wide"
              : "text-[10px] sm:text-xs tracking-normal"
          } font-medium`}
          style={{
            color: isHero ? "var(--hero-subtext)" : "var(--text-muted)",
          }}
        >
          Computer Technology UdonthaniTechnical
        </span>
      </div>
    </div>
  );
}
