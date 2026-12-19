"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  File as FileIcon,
  Trash2,
} from "lucide-react";
import type { RoomItem, ViewMode } from "@/types/room";
import { useLanguage } from "./LanguageProvider";
import { formatFileSize, formatRelativeTime } from "@/lib/time";

interface RoomItemCardProps {
  item: RoomItem;
  viewMode: ViewMode;
  onDelete: (id: string) => Promise<void>;
}

function getFileExtension(fileName?: string): string {
  if (!fileName) return "FILE";
  const parts = fileName.split(".");
  if (parts.length < 2) return "FILE";
  return parts[parts.length - 1].toUpperCase().slice(0, 6);
}

function isImageMime(mimeType?: string): boolean {
  return Boolean(mimeType && mimeType.startsWith("image/"));
}

function extractFirstUrl(text?: string): string | null {
  if (!text) return null;
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
}

function FileTypeIcon({ mimeType, ext }: { mimeType?: string; ext: string }) {
  if (mimeType?.startsWith("image/"))
    return <FileImage className="w-5 h-5 text-sky-500" />;
  if (mimeType?.startsWith("video/"))
    return <FileVideo className="w-5 h-5 text-purple-500" />;
  if (mimeType?.startsWith("audio/"))
    return <FileAudio className="w-5 h-5 text-pink-500" />;
  if (["ZIP", "RAR", "7Z", "TAR", "GZ"].includes(ext))
    return <FileArchive className="w-5 h-5 text-amber-500" />;
  if (["XLS", "XLSX", "CSV"].includes(ext))
    return <FileSpreadsheet className="w-5 h-5 text-emerald-500" />;
  if (["JS", "TS", "TSX", "PY", "JSON", "HTML", "CSS", "MD"].includes(ext))
    return <FileCode className="w-5 h-5 text-indigo-500" />;
  if (["PDF", "DOC", "DOCX", "TXT"].includes(ext))
    return <FileText className="w-5 h-5 text-rose-500" />;
  return <FileIcon className="w-5 h-5 text-theme-muted" />;
}

export function RoomItemCard({ item, viewMode, onDelete }: RoomItemCardProps) {
  const { lang, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isText = item.type === "text";
  const ext = getFileExtension(item.fileName);
  const relativeTime = formatRelativeTime(item.createdAt, lang);
  const detectedUrl = isText ? extractFirstUrl(item.textContent) : null;
  const downloadUrl = item.fileId
    ? `/api/files/${encodeURIComponent(item.fileId)}/download`
    : "#";
  const previewUrl = item.fileId
    ? `/api/files/${encodeURIComponent(item.fileId)}/download?inline=1`
    : "";

  const handleCopyText = async () => {
    if (!item.textContent) return;
    try {
      await navigator.clipboard.writeText(item.textContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(item.id);
    } finally {
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
  };

  // --- LIST / DETAILS VIEW ---
  if (viewMode === "list") {
    return (
      <div className="glass-panel p-4 flex flex-col sm:flex-row sm:items-center gap-3.5 transition-all">
        {/* Left badge + content */}
        <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: "var(--accent-soft-bg)",
              border: "1px solid var(--accent-soft-border)",
              color: "var(--accent-text)",
            }}
          >
            {isText ? (
              <FileText className="w-5 h-5" />
            ) : (
              <FileTypeIcon mimeType={item.mimeType} ext={ext} />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide ${
                  isText ? "theme-soft-btn" : "badge-emerald"
                }`}
              >
                {isText ? t.textBadge : ext}
              </span>
              {!isText && item.fileSize !== undefined && (
                <span className="text-xs text-theme-muted">
                  {formatFileSize(item.fileSize)}
                </span>
              )}
              <span className="text-xs text-theme-muted">• {relativeTime}</span>
            </div>

            {isText ? (
              <p className="text-sm text-theme-primary truncate">
                {item.textContent}
              </p>
            ) : (
              <p className="text-sm font-semibold text-theme-primary truncate">
                {item.fileName}
              </p>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0 justify-end">
          {isText ? (
            <>
              {detectedUrl && (
                <a
                  href={detectedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl theme-control-pill text-theme-secondary hover:text-theme-primary text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t.openLink}</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyText}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  copied ? "badge-emerald" : "theme-soft-btn"
                }`}
              >
                {copied ? (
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
            </>
          ) : (
            <a
              href={downloadUrl}
              className="px-3.5 py-2 rounded-xl btn-primary-gradient text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.download}</span>
            </a>
          )}

          {confirmingDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-2.5 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {t.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="px-2.5 py-2 rounded-xl theme-control-pill text-theme-secondary text-xs transition-colors"
              >
                {t.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              aria-label={t.delete}
              className="p-2 rounded-xl text-theme-muted hover:text-red-500 hover:bg-red-500/15 border border-transparent hover:border-red-500/30 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // --- GRID VIEW ---
  return (
    <div className="glass-panel p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5">
      <div>
        {/* Card Header: Type badge & timestamp */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-wide ${
              isText ? "theme-soft-btn" : "badge-emerald"
            }`}
          >
            {isText ? t.textBadge : ext}
          </span>
          <span className="text-xs text-theme-muted">{relativeTime}</span>
        </div>

        {/* Content / Preview */}
        {isText ? (
          <div className="glass-panel-nested p-3.5 min-h-[96px] max-h-44 overflow-y-auto">
            <p className="text-sm text-theme-primary whitespace-pre-wrap break-words leading-relaxed">
              {item.textContent}
            </p>
          </div>
        ) : (
          <div className="glass-panel-nested p-3.5 min-h-[96px] flex flex-col justify-center">
            {isImageMime(item.mimeType) && previewUrl ? (
              <div
                className="mb-2.5 overflow-hidden rounded-xl"
                style={{ border: "1px solid var(--border-subtle)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={item.fileName || "Uploaded image"}
                  loading="lazy"
                  className="w-full h-36 object-cover"
                />
              </div>
            ) : null}
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: "var(--accent-soft-bg)",
                  border: "1px solid var(--accent-soft-border)",
                }}
              >
                <FileTypeIcon mimeType={item.mimeType} ext={ext} />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="text-sm font-semibold text-theme-primary truncate"
                  title={item.fileName}
                >
                  {item.fileName}
                </p>
                <p className="text-xs text-theme-muted mt-0.5">
                  {formatFileSize(item.fileSize)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div
        className="flex items-center justify-between gap-2 pt-3"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      >
        <div className="flex items-center gap-2 flex-wrap">
          {isText ? (
            <>
              <button
                type="button"
                onClick={handleCopyText}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  copied ? "badge-emerald" : "theme-soft-btn"
                }`}
              >
                {copied ? (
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
              {detectedUrl && (
                <a
                  href={detectedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl theme-control-pill text-theme-secondary hover:text-theme-primary text-xs font-medium flex items-center gap-1 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{t.openLink}</span>
                </a>
              )}
            </>
          ) : (
            <a
              href={downloadUrl}
              className="px-3.5 py-2 rounded-xl btn-primary-gradient text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.download}</span>
            </a>
          )}
        </div>

        {confirmingDelete ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="px-2.5 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {t.confirmDelete}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="px-2.5 py-1.5 rounded-lg theme-control-pill text-theme-secondary text-xs transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            aria-label={t.delete}
            className="p-2 rounded-xl text-theme-muted hover:text-red-500 hover:bg-red-500/15 border border-transparent hover:border-red-500/30 transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
