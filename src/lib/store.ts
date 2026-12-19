import { Redis } from "@upstash/redis";
import fs from "fs";
import path from "path";
import type { RoomItem } from "@/types/room";
import {
  getBangkokDateKey,
  getLastMidnightBangkok,
  getSecondsUntilMidnightBangkok,
} from "./time";

const LOCAL_STORE_FILE = path.join(
  process.cwd(),
  ".droproom-local",
  "rooms.json"
);

let redisClient: Redis | null = null;

function hasUpstashConfig(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

export function getStoreMode(): "upstash-redis" | "local" {
  return hasUpstashConfig() ? "upstash-redis" : "local";
}

function getRedis(): Redis {
  if (!redisClient) {
    redisClient = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return redisClient;
}

function getRoomRedisKey(roomCode: string, dateKey?: string): string {
  const day = dateKey || getBangkokDateKey();
  return `droproom:v1:${day}:${roomCode}`;
}

// --- Local JSON fallback store for seamless local development ---
type LocalStoreData = Record<string, RoomItem[]>;

function readLocalStore(): LocalStoreData {
  try {
    if (!fs.existsSync(LOCAL_STORE_FILE)) {
      return {};
    }
    const raw = fs.readFileSync(LOCAL_STORE_FILE, "utf-8");
    return JSON.parse(raw) as LocalStoreData;
  } catch {
    return {};
  }
}

function writeLocalStore(data: LocalStoreData): void {
  fs.mkdirSync(path.dirname(LOCAL_STORE_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function filterActiveItems(items: RoomItem[]): RoomItem[] {
  const lastMidnightMs = getLastMidnightBangkok().getTime();
  return items
    .filter((item) => new Date(item.createdAt).getTime() >= lastMidnightMs)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getRoomItems(roomCode: string): Promise<RoomItem[]> {
  const key = getRoomRedisKey(roomCode);

  if (hasUpstashConfig()) {
    const redis = getRedis();
    const raw = await redis.get<RoomItem[]>(key);
    return filterActiveItems(Array.isArray(raw) ? raw : []);
  }

  const data = readLocalStore();
  return filterActiveItems(data[key] || []);
}

export async function addRoomItem(
  roomCode: string,
  item: RoomItem
): Promise<RoomItem> {
  const key = getRoomRedisKey(roomCode);
  const ttlSeconds = getSecondsUntilMidnightBangkok();

  if (hasUpstashConfig()) {
    const redis = getRedis();
    const existing = await getRoomItems(roomCode);
    const updated = [item, ...existing];
    await redis.set(key, updated, { ex: ttlSeconds });
    return item;
  }

  const data = readLocalStore();
  const existing = filterActiveItems(data[key] || []);
  data[key] = [item, ...existing];
  writeLocalStore(data);
  return item;
}

export async function deleteRoomItem(
  roomCode: string,
  itemId: string
): Promise<boolean> {
  const key = getRoomRedisKey(roomCode);
  const ttlSeconds = getSecondsUntilMidnightBangkok();

  if (hasUpstashConfig()) {
    const redis = getRedis();
    const existing = await getRoomItems(roomCode);
    const filtered = existing.filter((i) => i.id !== itemId);
    if (filtered.length === existing.length) return false;

    if (filtered.length === 0) {
      await redis.del(key);
    } else {
      await redis.set(key, filtered, { ex: ttlSeconds });
    }
    return true;
  }

  const data = readLocalStore();
  const existing = filterActiveItems(data[key] || []);
  const filtered = existing.filter((i) => i.id !== itemId);
  if (filtered.length === existing.length) return false;

  if (filtered.length === 0) {
    delete data[key];
  } else {
    data[key] = filtered;
  }
  writeLocalStore(data);
  return true;
}

/**
 * Clears any stale room entries from previous Bangkok days.
 * Original uploaded files remain safely archived in Google Drive.
 */
export async function clearExpiredRooms(): Promise<number> {
  const currentDayPrefix = `droproom:v1:${getBangkokDateKey()}:`;

  if (hasUpstashConfig()) {
    const redis = getRedis();
    let cursor = "0";
    let deletedCount = 0;

    do {
      const [nextCursor, keys] = await redis.scan(cursor, {
        match: "droproom:v1:*",
        count: 100,
      });
      cursor = String(nextCursor);
      const staleKeys = keys.filter((k) => !k.startsWith(currentDayPrefix));
      if (staleKeys.length > 0) {
        await redis.del(...staleKeys);
        deletedCount += staleKeys.length;
      }
    } while (cursor !== "0");

    return deletedCount;
  }

  const data = readLocalStore();
  let deletedCount = 0;
  for (const key of Object.keys(data)) {
    if (!key.startsWith(currentDayPrefix)) {
      delete data[key];
      deletedCount++;
    }
  }
  writeLocalStore(data);
  return deletedCount;
}
