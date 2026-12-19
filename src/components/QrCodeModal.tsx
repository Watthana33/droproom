"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Clock, Copy, Download, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomCode: string;
  shareUrl: string;
}

export function QrCodeModal({
  isOpen,
  onClose,
  roomCode,
  shareUrl,
}: QrCodeModalProps) {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!isOpen || !shareUrl) return;
    QRCode.toDataURL(shareUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
    })
      .then(setQrDataUrl)
      .catch(console.error);
  }, [isOpen, shareUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadCard = async () => {
    if (!qrDataUrl) return;

    const paletteByTheme = {
      sky: {
        bg1: "#0284c7",
        bg2: "#0ea5e9",
        bg3: "#bae6fd",
        cardBg: "rgba(255,255,255,0.96)",
        cardBorder: "rgba(255,255,255,0.9)",
        textMain: "#0f172a",
        textAccent: "#0284c7",
        pillBg: "#e0f2fe",
        pillBorder: "#7dd3fc",
        pillText: "#0369a1",
        urlBg: "#f0f9ff",
        urlText: "#334155",
        noteText: "#b45309",
      },
      emerald: {
        bg1: "#047857",
        bg2: "#10b981",
        bg3: "#a7f3d0",
        cardBg: "rgba(255,255,255,0.96)",
        cardBorder: "rgba(255,255,255,0.9)",
        textMain: "#064e3b",
        textAccent: "#059669",
        pillBg: "#d1fae5",
        pillBorder: "#6ee7b7",
        pillText: "#047857",
        urlBg: "#ecfdf5",
        urlText: "#334155",
        noteText: "#b45309",
      },
      cyber: {
        bg1: "#070913",
        bg2: "#111633",
        bg3: "#0a1628",
        cardBg: "rgba(28,34,62,0.94)",
        cardBorder: "rgba(99,102,241,0.5)",
        textMain: "#f8fafc",
        textAccent: "#22d3ee",
        pillBg: "rgba(99,102,241,0.22)",
        pillBorder: "rgba(99,102,241,0.55)",
        pillText: "#e0e7ff",
        urlBg: "rgba(15,23,42,0.88)",
        urlText: "#cbd5e1",
        noteText: "#fbbf24",
      },
      forest: {
        bg1: "#04110e",
        bg2: "#0a2820",
        bg3: "#061b16",
        cardBg: "rgba(11,35,29,0.94)",
        cardBorder: "rgba(16,185,129,0.5)",
        textMain: "#ecfdf5",
        textAccent: "#34d399",
        pillBg: "rgba(16,185,129,0.2)",
        pillBorder: "rgba(16,185,129,0.5)",
        pillText: "#a7f3d0",
        urlBg: "rgba(4,16,13,0.9)",
        urlText: "#cbd5e1",
        noteText: "#fbbf24",
      },
    }[theme];

    const canvas = document.createElement("canvas");
    const width = 760;
    const height = 1020;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, paletteByTheme.bg1);
    bgGrad.addColorStop(0.5, paletteByTheme.bg2);
    bgGrad.addColorStop(1, paletteByTheme.bg3);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Inner glass card
    ctx.fillStyle = paletteByTheme.cardBg;
    ctx.strokeStyle = paletteByTheme.cardBorder;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(44, 44, width - 88, height - 88, 32);
    ctx.fill();
    ctx.stroke();

    // Draw CT logo if loaded
    try {
      const logoImg = new Image();
      logoImg.src = "/images/logo-ct.png";
      await new Promise<void>((resolve, reject) => {
        logoImg.onload = () => resolve();
        logoImg.onerror = () => reject();
      });
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(190, 78, 72, 72, 16);
      ctx.fill();
      ctx.drawImage(logoImg, 198, 86, 56, 56);
    } catch {
      // Ignore if logo fails to load
    }

    // Brand name
    ctx.textAlign = "left";
    ctx.font = "bold 40px sans-serif";
    ctx.fillStyle = paletteByTheme.textMain;
    ctx.fillText("Drop", 278, 118);
    ctx.fillStyle = paletteByTheme.textAccent;
    ctx.fillText("Room", 372, 118);

    ctx.fillStyle = paletteByTheme.urlText;
    ctx.font = "500 15px sans-serif";
    ctx.fillText("Computer Technology UdonthaniTechnical", 278, 144);

    // Room Code Pill
    ctx.fillStyle = paletteByTheme.pillBg;
    ctx.strokeStyle = paletteByTheme.pillBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(220, 178, 320, 56, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = paletteByTheme.pillText;
    ctx.font = "bold 28px monospace";
    ctx.textAlign = "center";
    ctx.fillText(
      roomCode === "public" ? "PUBLIC ROOM" : `ROOM: ${roomCode}`,
      width / 2,
      216
    );

    // White QR container
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(180, 266, 400, 400, 24);
    ctx.fill();
    ctx.stroke();

    // Draw QR image
    const qrImg = new Image();
    qrImg.src = qrDataUrl;
    await new Promise<void>((resolve) => {
      qrImg.onload = () => resolve();
    });
    ctx.drawImage(qrImg, 200, 286, 360, 360);

    // Instructions
    ctx.fillStyle = paletteByTheme.textMain;
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(t.qrModalTitle, width / 2, 722);

    // URL pill
    ctx.fillStyle = paletteByTheme.urlBg;
    ctx.strokeStyle = paletteByTheme.pillBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(88, 752, width - 176, 56, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = paletteByTheme.urlText;
    ctx.font = "18px monospace";
    const displayUrl =
      shareUrl.length > 48 ? `${shareUrl.slice(0, 45)}...` : shareUrl;
    ctx.fillText(displayUrl, width / 2, 786);

    // Midnight reset note
    ctx.fillStyle = paletteByTheme.noteText;
    ctx.font = "600 18px sans-serif";
    ctx.fillText(t.qrMidnightNote, width / 2, 872);

    // Trigger PNG download
    const link = document.createElement("a");
    link.download = `DropRoom-${roomCode}-QR.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md glass-panel p-5 sm:p-7 relative animate-slide-up max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute top-4 right-4 p-2 rounded-xl text-theme-muted hover:text-theme-primary transition-colors"
          style={{ background: "var(--accent-soft-bg)" }}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Branding & Room Code */}
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="sm" surface="panel" />

          <div
            className={`mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-mono font-bold tracking-widest ${
              roomCode === "public" ? "badge-emerald" : "theme-soft-btn"
            }`}
          >
            <span>{roomCode === "public" ? t.publicBadge : roomCode}</span>
          </div>

          {/* Crisp QR Code */}
          <div className="mt-5 p-3.5 bg-white rounded-2xl shadow-lg border border-slate-200/80">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR Code for room ${roomCode}`}
                className="w-48 h-48 sm:w-56 sm:h-56 block"
              />
            ) : (
              <div className="w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center text-slate-400 text-sm">
                Loading QR...
              </div>
            )}
          </div>

          <h3 className="mt-4 text-base font-bold text-theme-primary">
            {t.qrModalTitle}
          </h3>

          {/* 3-Step Instructions */}
          <div className="mt-3 w-full glass-panel-nested p-3.5 text-left space-y-1.5 text-xs sm:text-sm text-theme-secondary">
            <p>{t.qrStep1}</p>
            <p>{t.qrStep2}</p>
            <p>{t.qrStep3}</p>
          </div>

          {/* Copyable URL Bar */}
          <div className="mt-3.5 w-full flex items-center gap-2 theme-input rounded-xl px-3 py-2">
            <span className="flex-1 text-xs font-mono text-theme-secondary truncate text-left">
              {shareUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyUrl}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all shrink-0 ${
                copiedUrl ? "badge-emerald" : "theme-soft-btn"
              }`}
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>
          </div>

          {/* Midnight Reset Note */}
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full badge-amber text-xs font-medium">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{t.qrMidnightNote}</span>
          </div>

          {/* Download QR Card Button */}
          <button
            type="button"
            onClick={handleDownloadCard}
            className="mt-5 w-full min-h-[46px] btn-primary-gradient font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadQrCard}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
