const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeRoomCode(raw: string): string {
  const trimmed = decodeURIComponent(raw).trim();
  if (trimmed.toLowerCase() === "public") {
    return "public";
  }
  return trimmed.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isValidRoomCode(code: string): boolean {
  if (code === "public") return true;
  return /^[A-Z0-9]{4,12}$/.test(code);
}

export function generateRoomCode(length = 6): string {
  let code = "";
  const array = new Uint32Array(length);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      code += CODE_CHARS[array[i] % CODE_CHARS.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
  }
  return code;
}
