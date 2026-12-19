export type RoomItemType = "text" | "file";

export interface RoomItem {
  id: string;
  roomCode: string;
  type: RoomItemType;
  textContent?: string;
  fileId?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  storageProvider?: "google-drive" | "local";
  createdAt: string;
  expiresAt: string;
}

export interface RoomItemsResponse {
  roomCode: string;
  items: RoomItem[];
  nextResetAt: string;
  storageMode: "google-drive" | "local";
  storeMode: "upstash-redis" | "local";
}

export type Language = "th" | "en";
export type ViewMode = "grid" | "list";
