"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ClipboardPaste,
  Clock,
  CloudUpload,
  Copy,
  FileText,
  FolderOpen,
  LayoutGrid,
  Link2,
  List,
  Loader2,
  QrCode,
  Send,
  Upload,
  Wifi,
  WifiOff,
} from "lucide-react";
import type { RoomItem, RoomItemsResponse, ViewMode } from "@/types/room";
import { useLanguage } from "./LanguageProvider";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { QrCodeModal } from "./QrCodeModal";
import { RoomItemCard } from "./RoomItemCard";
import { formatCountdown, getNextMidnightBangkok } from "@/lib/time";

interface RoomClientProps {
  roomCode: string;
}

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
const POLL_INTERVAL_MS = 3000;

export function RoomClient({ roomCode }: RoomClientProps) {
  const { t } = useLanguage();
  const isPublic = roomCode === "public";

  const [items, setItems] = useState<RoomItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(true);
  const [storageMode, setStorageMode] = useState<"google-drive" | "local">(
    "google-drive"
  );
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // Header & modal state
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  // Countdown to 00:00 UTC+7
  const [countdownText, setCountdownText] = useState("--:--:--");

  // Text snippet input state
  const [textValue, setTextValue] = useState("");
  const [isSharingText, setIsSharingText] = useState(false);

  // File upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");
  const [uploadPercent, setUploadPercent] = useState<number>(0);
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [isDraggingWindow, setIsDraggingWindow] = useState(false);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const dragCounterRef = useRef(0);

  const showError = useCallback((msg: string) => {
    setErrorToast(msg);
    setTimeout(() => {
      setErrorToast((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(`${window.location.origin}/room/${roomCode}`);
    }
  }, [roomCode]);

  // Live countdown to next 00:00 UTC+7
  useEffect(() => {
    const tick = () => {
      const nextMidnight = getNextMidnightBangkok();
      setCountdownText(formatCountdown(nextMidnight.getTime() - Date.now()));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/rooms/${encodeURIComponent(roomCode)}/items`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error("Fetch failed");
      const data = (await res.json()) as RoomItemsResponse;
      setItems(data.items);
      setStorageMode(data.storageMode);
      setIsConnected(true);
    } catch {
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [roomCode]);

  useEffect(() => {
    fetchItems();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchItems();
      }
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchItems();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [fetchItems]);

  const uploadSingleFileDirect = useCallback(
    (
      uploadUrl: string,
      file: File,
      onProgress: (percent: number) => void
    ): Promise<{ id: string }> => {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl, true);
        xhr.setRequestHeader(
          "Content-Type",
          file.type || "application/octet-stream"
        );

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && event.total > 0) {
            onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const parsed = JSON.parse(xhr.responseText) as { id?: string };
              if (parsed.id) {
                onProgress(100);
                resolve({ id: parsed.id });
                return;
              }
            } catch {
              // Fall through to error
            }
            reject(new Error("Invalid response from Google Drive"));
          } else {
            reject(
              new Error(`Direct upload failed (HTTP ${xhr.status})`)
            );
          }
        };

        xhr.onerror = () => {
          reject(new Error("Network error while uploading directly to Google Drive"));
        };

        xhr.send(file);
      });
    },
    []
  );

  const uploadFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const oversized = files.find((f) => f.size > MAX_FILE_SIZE_BYTES);
      if (oversized) {
        showError(`${t.fileTooLarge} ${oversized.name}`);
        return;
      }

      setIsUploading(true);
      setUploadPercent(0);

      try {
        for (let idx = 0; idx < files.length; idx++) {
          const file = files[idx];
          const prefix =
            files.length > 1 ? `(${idx + 1}/${files.length}) ` : "";
          setUploadProgressText(`${prefix}${file.name}`);
          setUploadPercent(0);

          // Step 1: Request a Google Drive resumable upload URL from our server (< 1KB JSON)
          const initRes = await fetch(
            `/api/rooms/${encodeURIComponent(roomCode)}/upload/init`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                fileName: file.name,
                mimeType: file.type || "application/octet-stream",
                fileSize: file.size,
              }),
            }
          );

          if (!initRes.ok) {
            const err = (await initRes.json().catch(() => ({}))) as {
              error?: string;
            };
            throw new Error(err.error || t.uploadFailed);
          }

          const initData = (await initRes.json()) as {
            storageProvider: "google-drive" | "local";
            uploadUrl: string | null;
          };

          if (initData.storageProvider === "google-drive" && initData.uploadUrl) {
            // Step 2: Upload file directly from browser -> Google Drive (bypasses Vercel 4.5MB limit!)
            const driveFile = await uploadSingleFileDirect(
              initData.uploadUrl,
              file,
              (pct) => setUploadPercent(pct)
            );

            // Step 3: Register uploaded file metadata in room store (< 1KB JSON)
            const completeRes = await fetch(
              `/api/rooms/${encodeURIComponent(roomCode)}/upload/complete`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  fileId: driveFile.id,
                  fileName: file.name,
                  fileSize: file.size,
                  mimeType: file.type || "application/octet-stream",
                }),
              }
            );

            if (!completeRes.ok) {
              const err = (await completeRes.json().catch(() => ({}))) as {
                error?: string;
              };
              throw new Error(err.error || t.uploadFailed);
            }
          } else {
            // Local dev fallback (when Google Drive env vars are not configured)
            const formData = new FormData();
            formData.append("files", file);
            const res = await fetch(
              `/api/rooms/${encodeURIComponent(roomCode)}/upload`,
              {
                method: "POST",
                body: formData,
              }
            );
            if (!res.ok) {
              const err = (await res.json().catch(() => ({}))) as {
                error?: string;
              };
              throw new Error(err.error || t.uploadFailed);
            }
            setUploadPercent(100);
          }
        }

        await fetchItems();
      } catch (err) {
        showError(err instanceof Error ? err.message : t.uploadFailed);
      } finally {
        setIsUploading(false);
        setUploadProgressText("");
        setUploadPercent(0);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    },
    [
      fetchItems,
      roomCode,
      showError,
      t.fileTooLarge,
      t.uploadFailed,
      uploadSingleFileDirect,
    ]
  );

  // Full-Page Drag Overlay listeners
  useEffect(() => {
    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes("Files")) return;
      e.preventDefault();
      dragCounterRef.current += 1;
      setIsDraggingWindow(true);
    };

    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes("Files")) return;
      e.preventDefault();
    };

    const onDragLeave = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes("Files")) return;
      e.preventDefault();
      dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
      if (dragCounterRef.current === 0) {
        setIsDraggingWindow(false);
      }
    };

    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounterRef.current = 0;
      setIsDraggingWindow(false);
      setIsDraggingCard(false);
      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        uploadFiles(e.dataTransfer.files);
      }
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);

    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [uploadFiles]);

  const handleShareText = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = textValue.trim();
    if (!trimmed || isSharingText) return;

    setIsSharingText(true);
    try {
      const res = await fetch(
        `/api/rooms/${encodeURIComponent(roomCode)}/text`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: trimmed }),
        }
      );

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "Failed to share text");
      }

      setTextValue("");
      await fetchItems();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to share text");
    } finally {
      setIsSharingText(false);
    }
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setTextValue((prev) => (prev ? `${prev}\n${clip}` : clip));
        textAreaRef.current?.focus();
      }
    } catch {
      showError(t.pasteFailed);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    const res = await fetch(
      `/api/rooms/${encodeURIComponent(roomCode)}/items/${encodeURIComponent(itemId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(isPublic ? "public" : roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Full-Page Drag Overlay */}
      {isDraggingWindow && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-6 pointer-events-none animate-fade-in">
          <div className="w-full max-w-2xl h-80 rounded-3xl border-2 border-dashed border-cyan-400 animate-pulse-border glass-panel flex flex-col items-center justify-center text-center p-8">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{
                background: "var(--accent-soft-bg)",
                border: "1px solid var(--accent-soft-border)",
                color: "var(--accent-text)",
              }}
            >
              <CloudUpload className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-bold text-theme-primary mb-2">
              {t.dropAnywhereTitle}
            </h2>
            <p className="text-sm text-theme-secondary">{t.dropAnywhereSub}</p>
          </div>
        </div>
      )}

      {/* Error Toast */}
      {errorToast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-red-400/60 bg-red-600 text-white px-4 py-3 text-sm shadow-2xl animate-slide-up flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorToast}</span>
        </div>
      )}

      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-5 pb-12 space-y-5">
        {/* Top Header Card */}
        <header className="glass-panel p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
          {/* Left: College Logo + Leave Room + Active Room Code Badge */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl theme-control-pill hover:bg-red-500/15 hover:border-red-400/50 text-theme-secondary hover:text-red-500 text-sm font-semibold transition-all"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{t.leaveRoom}</span>
            </Link>

            <button
              type="button"
              onClick={handleCopyCode}
              title={t.clickToCopyCode}
              className={`group inline-flex items-center gap-2 min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl transition-all ${
                copiedCode
                  ? "badge-emerald"
                  : isPublic
                  ? "badge-emerald"
                  : "theme-soft-btn"
              }`}
            >
              <span className="text-[11px] uppercase tracking-wider opacity-75 font-semibold hidden sm:inline">
                {t.roomCodeLabel}
              </span>
              <span className="font-mono font-bold text-sm sm:text-base tracking-widest">
                {copiedCode
                  ? t.codeCopied
                  : isPublic
                  ? t.publicBadge
                  : roomCode}
              </span>
              {copiedCode ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 opacity-75 group-hover:opacity-100 shrink-0" />
              )}
            </button>

            {isPublic && (
              <span className="px-2.5 py-1 rounded-full text-xs font-bold tracking-wider badge-emerald">
                {t.publicBadge}
              </span>
            )}
          </div>

          {/* Right: Copy Share Link + QR Code + Theme + Language */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                copiedLink ? "badge-emerald" : "theme-soft-btn"
              }`}
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4 shrink-0" />
                  <span>{t.copyShareLink}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl btn-primary-gradient text-xs sm:text-sm font-semibold"
            >
              <QrCode className="w-4 h-4 shrink-0" />
              <span>{t.qrCode}</span>
            </button>

            <ThemeSwitcher />
            <LanguageToggle />
          </div>
        </header>

        {/* Public Room Amber Warning Banner */}
        {isPublic && (
          <div className="glass-panel p-4 flex items-start gap-3 badge-amber rounded-2xl">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm leading-relaxed">
              <span className="font-bold mr-1.5">{t.publicWarningTitle}:</span>
              <span>{t.publicWarningDesc}</span>
            </div>
          </div>
        )}

        {/* Local dev mode info banner */}
        {!isLoading && storageMode === "local" && (
          <div className="glass-panel px-4 py-2.5 text-xs text-theme-secondary flex items-center gap-2 rounded-2xl">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: "var(--accent-from)" }}
            />
            <span>{t.localModeNotice}</span>
          </div>
        )}

        {/* 2-Column Input Grid (stacked on mobile, 2-col on tablet/iPad landscape & desktop) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* 1. Share Text Snippet Card */}
          <form
            onSubmit={handleShareText}
            className="glass-panel p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{
                      background: "var(--accent-soft-bg)",
                      border: "1px solid var(--accent-soft-border)",
                      color: "var(--accent-text)",
                    }}
                  >
                    <FileText className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold text-theme-primary">
                    {t.shareTextTitle}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handlePaste}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl theme-soft-btn text-xs font-semibold"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>{t.paste}</span>
                </button>
              </div>

              <textarea
                ref={textAreaRef}
                rows={4}
                value={textValue}
                onChange={(e) => setTextValue(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleShareText();
                  }
                }}
                placeholder={t.textPlaceholder}
                className="w-full theme-input rounded-xl p-3.5 text-sm resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSharingText || !textValue.trim()}
              className="w-full min-h-[46px] btn-primary-gradient font-semibold py-3 px-5 rounded-xl flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSharingText ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.sharing}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{t.shareSnippet}</span>
                </>
              )}
            </button>
          </form>

          {/* 2. File Dropzone Card */}
          <div className="glass-panel p-5 flex flex-col justify-between">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl badge-emerald flex items-center justify-center">
                <Upload className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-theme-primary">
                {t.fileDropTitle}
              </h2>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => !isUploading && fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (!isUploading) fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingCard(true);
              }}
              onDragLeave={() => setIsDraggingCard(false)}
              className="flex-1 min-h-[168px] rounded-2xl border-2 border-dashed p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
              style={{
                borderColor: isDraggingCard
                  ? "var(--accent-from)"
                  : "var(--border-input)",
                background: isDraggingCard
                  ? "var(--accent-soft-bg)"
                  : "var(--surface-nested)",
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) {
                    uploadFiles(e.target.files);
                  }
                }}
              />

              {isUploading ? (
                <div className="flex flex-col items-center gap-2.5 w-full max-w-xs">
                  <Loader2
                    className="w-9 h-9 animate-spin"
                    style={{ color: "var(--accent-from)" }}
                  />
                  <p className="text-sm font-semibold text-theme-primary">
                    {t.uploadingFiles} {uploadPercent > 0 ? `${uploadPercent}%` : ""}
                  </p>
                  {uploadProgressText && (
                    <p className="text-xs text-theme-accent w-full truncate">
                      {uploadProgressText}
                    </p>
                  )}
                  <div className="w-full h-2 rounded-full overflow-hidden bg-slate-200/60 dark:bg-slate-700/60">
                    <div
                      className="h-full rounded-full transition-all duration-150 btn-primary-gradient"
                      style={{ width: `${Math.max(8, uploadPercent)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                    style={{
                      background: "var(--accent-soft-bg)",
                      border: "1px solid var(--accent-soft-border)",
                      color: "var(--accent-text)",
                    }}
                  >
                    <CloudUpload className="w-6 h-6" />
                  </div>
                  <p className="text-sm sm:text-base font-bold text-theme-primary mb-1">
                    {t.fileDropHeadline}
                  </p>
                  <p className="text-xs text-theme-muted">{t.fileDropSub}</p>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Shared Items Section */}
        <section className="space-y-4 pt-1">
          {/* Section Header inside a crisp bar so contrast is perfect on all 4 themes */}
          <div className="glass-panel px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-theme-primary">
                {t.sharedItems} ({items.length})
              </h2>

              {/* Live Amber Countdown Pill to 00:00 UTC+7 */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full badge-amber text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" />
                <span>{t.resetsIn}</span>
                <span className="font-mono font-bold">{countdownText}</span>
              </div>

              {/* Green Connected Pill */}
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  isConnected ? "badge-emerald" : "badge-amber"
                }`}
              >
                {isConnected ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <Wifi className="w-3.5 h-3.5" />
                    <span>{t.connected}</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5" />
                    <span>{t.reconnecting}</span>
                  </>
                )}
              </div>
            </div>

            {/* Grid / List View Switcher */}
            <div className="inline-flex items-center rounded-xl p-1 theme-control-pill self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title={t.gridView}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === "grid"
                    ? "btn-primary-gradient text-white"
                    : "text-theme-muted hover:text-theme-primary"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.gridView}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                title={t.listView}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === "list"
                    ? "btn-primary-gradient text-white"
                    : "text-theme-muted hover:text-theme-primary"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.listView}</span>
              </button>
            </div>
          </div>

          {/* Items Content */}
          {isLoading ? (
            <div className="glass-panel p-12 flex items-center justify-center">
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: "var(--accent-from)" }}
              />
            </div>
          ) : items.length === 0 ? (
            <div className="glass-panel p-8 sm:p-14 flex flex-col items-center justify-center text-center">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                style={{
                  background: "var(--accent-soft-bg)",
                  border: "1px solid var(--accent-soft-border)",
                  color: "var(--accent-text)",
                }}
              >
                <FolderOpen className="w-8 h-8" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-theme-primary mb-1.5">
                {t.emptyTitle}
              </h3>
              <p className="text-sm text-theme-muted max-w-md mb-6">
                {t.emptyDesc}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary-gradient min-h-[44px] text-sm font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>{t.quickUpload}</span>
                </button>
                <button
                  type="button"
                  onClick={() => textAreaRef.current?.focus()}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl theme-soft-btn text-sm font-semibold flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>{t.quickText}</span>
                </button>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => (
                <RoomItemCard
                  key={item.id}
                  item={item}
                  viewMode="grid"
                  onDelete={handleDeleteItem}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <RoomItemCard
                  key={item.id}
                  item={item}
                  viewMode="list"
                  onDelete={handleDeleteItem}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* QR Code Modal */}
      <QrCodeModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        roomCode={roomCode}
        shareUrl={shareUrl}
      />
    </div>
  );
}
