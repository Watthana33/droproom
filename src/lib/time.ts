const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Returns the YYYY-MM-DD date string in Asia/Bangkok (UTC+7).
 */
export function getBangkokDateKey(now: Date = new Date()): string {
  const bkkTime = new Date(now.getTime() + BANGKOK_OFFSET_MS);
  const year = bkkTime.getUTCFullYear();
  const month = String(bkkTime.getUTCMonth() + 1).padStart(2, "0");
  const day = String(bkkTime.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns the exact UTC Date corresponding to the next 00:00:00 Asia/Bangkok (UTC+7).
 */
export function getNextMidnightBangkok(now: Date = new Date()): Date {
  const bkkTime = new Date(now.getTime() + BANGKOK_OFFSET_MS);
  const nextMidnightBkkAsUtc = Date.UTC(
    bkkTime.getUTCFullYear(),
    bkkTime.getUTCMonth(),
    bkkTime.getUTCDate() + 1,
    0,
    0,
    0,
    0
  );
  return new Date(nextMidnightBkkAsUtc - BANGKOK_OFFSET_MS);
}

/**
 * Returns the exact UTC Date corresponding to the most recent 00:00:00 Asia/Bangkok (UTC+7).
 */
export function getLastMidnightBangkok(now: Date = new Date()): Date {
  const bkkTime = new Date(now.getTime() + BANGKOK_OFFSET_MS);
  const lastMidnightBkkAsUtc = Date.UTC(
    bkkTime.getUTCFullYear(),
    bkkTime.getUTCMonth(),
    bkkTime.getUTCDate(),
    0,
    0,
    0,
    0
  );
  return new Date(lastMidnightBkkAsUtc - BANGKOK_OFFSET_MS);
}

/**
 * Returns whole seconds remaining until the next 00:00:00 Asia/Bangkok (UTC+7).
 */
export function getSecondsUntilMidnightBangkok(now: Date = new Date()): number {
  const nextMidnight = getNextMidnightBangkok(now);
  const diffSeconds = Math.ceil((nextMidnight.getTime() - now.getTime()) / 1000);
  return Math.max(1, diffSeconds);
}

/**
 * Formats milliseconds into HH:MM:SS.
 */
export function formatCountdown(msRemaining: number): string {
  const clamped = Math.max(0, Math.floor(msRemaining / 1000));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}

/**
 * Formats byte size into human-readable units.
 */
export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

/**
 * Formats an ISO timestamp as a concise relative time string in Thai or English.
 */
export function formatRelativeTime(isoDate: string, lang: "th" | "en"): string {
  const created = new Date(isoDate).getTime();
  const diffSec = Math.max(0, Math.floor((Date.now() - created) / 1000));

  if (diffSec < 10) {
    return lang === "th" ? "เมื่อสักครู่" : "Just now";
  }
  if (diffSec < 60) {
    return lang === "th" ? `${diffSec} วินาทีที่แล้ว` : `${diffSec}s ago`;
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return lang === "th" ? `${diffMin} นาทีที่แล้ว` : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return lang === "th" ? `${diffHr} ชั่วโมงที่แล้ว` : `${diffHr}h ago`;
  }
  const diffDay = Math.floor(diffHr / 24);
  return lang === "th" ? `${diffDay} วันที่แล้ว` : `${diffDay}d ago`;
}
