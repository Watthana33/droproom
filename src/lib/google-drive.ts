import { google, drive_v3 } from "googleapis";
import { Readable } from "stream";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const LOCAL_FILES_DIR = path.join(process.cwd(), ".droproom-local", "files");
const roomFolderCache = new Map<string, string>();

function hasServiceAccountConfig(): boolean {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY &&
      process.env.GOOGLE_DRIVE_FOLDER_ID
  );
}

function hasOAuth2Config(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN &&
      process.env.GOOGLE_DRIVE_FOLDER_ID
  );
}

export function isGoogleDriveConfigured(): boolean {
  return hasServiceAccountConfig() || hasOAuth2Config();
}

export function getStorageMode(): "google-drive" | "local" {
  return isGoogleDriveConfigured() ? "google-drive" : "local";
}

function createAuthClient() {
  if (hasOAuth2Config()) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );
    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    });
    return oauth2Client;
  }

  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || "").replace(
    /\\n/g,
    "\n"
  );
  return new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/drive"],
  });
}

function createDriveClient(): drive_v3.Drive {
  return google.drive({ version: "v3", auth: createAuthClient() });
}

export interface ResumableUploadInitInput {
  fileName: string;
  mimeType: string;
  fileSize: number;
  roomCode: string;
  origin?: string | null;
}

export interface ResumableUploadInitResult {
  uploadUrl: string;
  storageProvider: "google-drive";
}

/**
 * Initiates a Google Drive Resumable Upload session on the server.
 * Passing the browser's `Origin` header instructs Google Drive to include CORS headers
 * so the browser can PUT files up to 50MB directly to Google Drive, bypassing Vercel's 4.5MB body limit.
 */
export async function createResumableDriveUpload(
  input: ResumableUploadInitInput
): Promise<ResumableUploadInitResult> {
  const { fileName, mimeType, fileSize, roomCode, origin } = input;
  const auth = createAuthClient();
  const drive = google.drive({ version: "v3", auth });
  const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID!;
  const targetFolderId = await getOrCreateRoomFolder(
    drive,
    rootFolderId,
    roomCode
  );

  const tokenRes = await auth.getAccessToken();
  const accessToken =
    typeof tokenRes === "string" ? tokenRes : tokenRes?.token;

  if (!accessToken) {
    throw new Error("Failed to obtain Google Drive access token");
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json; charset=UTF-8",
    "X-Upload-Content-Type": mimeType || "application/octet-stream",
    "X-Upload-Content-Length": String(fileSize),
  };

  if (origin) {
    headers["Origin"] = origin;
  }

  const res = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id,name,size,mimeType",
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: fileName,
        parents: [targetFolderId],
        description: `DropRoom | Room: ${roomCode} | Uploaded: ${new Date().toISOString()}`,
        appProperties: {
          roomCode,
          source: "droproom",
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Google Drive resumable init failed (${res.status}): ${errText}`
    );
  }

  const uploadUrl = res.headers.get("location");
  if (!uploadUrl) {
    throw new Error("Google Drive did not return a resumable upload URL");
  }

  return {
    uploadUrl,
    storageProvider: "google-drive",
  };
}

async function getOrCreateRoomFolder(
  drive: drive_v3.Drive,
  parentFolderId: string,
  roomCode: string
): Promise<string> {
  const folderName = `DropRoom_${roomCode}`;
  const cacheKey = `${parentFolderId}:${folderName}`;
  const cached = roomFolderCache.get(cacheKey);
  if (cached) return cached;

  const escapedName = folderName.replace(/'/g, "\\'");
  const listRes = await drive.files.list({
    q: `'${parentFolderId}' in parents and name = '${escapedName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: "files(id, name)",
    spaces: "drive",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });

  const existingId = listRes.data.files?.[0]?.id;
  if (existingId) {
    roomFolderCache.set(cacheKey, existingId);
    return existingId;
  }

  const createRes = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: "application/vnd.google-apps.folder",
      parents: [parentFolderId],
      description: `DropRoom folder for room ${roomCode}`,
    },
    fields: "id",
    supportsAllDrives: true,
  });

  const createdId = createRes.data.id || parentFolderId;
  roomFolderCache.set(cacheKey, createdId);
  return createdId;
}

export interface UploadFileInput {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  roomCode: string;
}

export interface UploadFileResult {
  fileId: string;
  storageProvider: "google-drive" | "local";
}

export async function uploadFileToStorage(
  input: UploadFileInput
): Promise<UploadFileResult> {
  const { buffer, fileName, mimeType, roomCode } = input;

  if (isGoogleDriveConfigured()) {
    const drive = createDriveClient();
    const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID!;
    const targetFolderId = await getOrCreateRoomFolder(
      drive,
      rootFolderId,
      roomCode
    );

    const response = await drive.files.create({
      requestBody: {
        name: fileName,
        parents: [targetFolderId],
        description: `DropRoom | Room: ${roomCode} | Uploaded: ${new Date().toISOString()}`,
        appProperties: {
          roomCode,
          source: "droproom",
        },
      },
      media: {
        mimeType: mimeType || "application/octet-stream",
        body: Readable.from(buffer),
      },
      fields: "id, name, size, mimeType",
      supportsAllDrives: true,
    });

    if (!response.data.id) {
      throw new Error("Google Drive did not return a file ID.");
    }

    return {
      fileId: response.data.id,
      storageProvider: "google-drive",
    };
  }

  // Local development fallback storage (used only when Google Drive env vars are not set)
  fs.mkdirSync(LOCAL_FILES_DIR, { recursive: true });
  const localId = `local_${crypto.randomBytes(12).toString("hex")}`;
  const filePath = path.join(LOCAL_FILES_DIR, localId);
  const metaPath = path.join(LOCAL_FILES_DIR, `${localId}.meta.json`);

  await fs.promises.writeFile(filePath, buffer);
  await fs.promises.writeFile(
    metaPath,
    JSON.stringify(
      {
        fileName,
        mimeType: mimeType || "application/octet-stream",
        fileSize: buffer.length,
        roomCode,
        createdAt: new Date().toISOString(),
      },
      null,
      2
    )
  );

  return {
    fileId: localId,
    storageProvider: "local",
  };
}

export interface DownloadFileResult {
  stream: ReadableStream<Uint8Array>;
  fileName: string;
  mimeType: string;
  fileSize?: number;
}

function nodeReadableToWebStream(nodeStream: Readable): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      nodeStream.on("data", (chunk: Buffer | Uint8Array) => {
        controller.enqueue(new Uint8Array(chunk));
      });
      nodeStream.on("end", () => {
        controller.close();
      });
      nodeStream.on("error", (err) => {
        controller.error(err);
      });
    },
    cancel() {
      nodeStream.destroy();
    },
  });
}

export async function downloadFileFromStorage(
  fileId: string
): Promise<DownloadFileResult> {
  if (fileId.startsWith("local_")) {
    const safeId = fileId.replace(/[^a-zA-Z0-9_-]/g, "");
    const filePath = path.join(LOCAL_FILES_DIR, safeId);
    const metaPath = path.join(LOCAL_FILES_DIR, `${safeId}.meta.json`);

    if (!fs.existsSync(filePath) || !fs.existsSync(metaPath)) {
      throw new Error("FILE_NOT_FOUND");
    }

    const meta = JSON.parse(await fs.promises.readFile(metaPath, "utf-8")) as {
      fileName: string;
      mimeType: string;
      fileSize?: number;
    };

    const nodeStream = fs.createReadStream(filePath);
    return {
      stream: nodeReadableToWebStream(nodeStream),
      fileName: meta.fileName,
      mimeType: meta.mimeType || "application/octet-stream",
      fileSize: meta.fileSize,
    };
  }

  if (!isGoogleDriveConfigured()) {
    throw new Error("DRIVE_NOT_CONFIGURED");
  }

  const drive = createDriveClient();

  const metaRes = await drive.files.get({
    fileId,
    fields: "name, mimeType, size",
    supportsAllDrives: true,
  });

  const mediaRes = await drive.files.get(
    {
      fileId,
      alt: "media",
      supportsAllDrives: true,
    },
    { responseType: "stream" }
  );

  const nodeStream = mediaRes.data as unknown as Readable;

  return {
    stream: nodeReadableToWebStream(nodeStream),
    fileName: metaRes.data.name || "download",
    mimeType: metaRes.data.mimeType || "application/octet-stream",
    fileSize: metaRes.data.size ? Number(metaRes.data.size) : undefined,
  };
}

export interface DriveCleanupResult {
  trashedFolders: number;
  retentionDays: number;
  skipped: boolean;
}

/**
 * Moves DropRoom_* folders inside GOOGLE_DRIVE_FOLDER_ID that are older than
 * `retentionDays` into Google Drive Trash (safer than permanent delete).
 * Set GOOGLE_DRIVE_RETENTION_DAYS=0 to disable automatic Drive cleanup.
 */
export async function cleanupOldDriveFolders(
  retentionDays: number = Number(process.env.GOOGLE_DRIVE_RETENTION_DAYS ?? "7")
): Promise<DriveCleanupResult> {
  if (!isGoogleDriveConfigured() || !Number.isFinite(retentionDays) || retentionDays <= 0) {
    return {
      trashedFolders: 0,
      retentionDays: Number.isFinite(retentionDays) ? retentionDays : 0,
      skipped: true,
    };
  }

  const drive = createDriveClient();
  const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID!;
  const cutoffIso = new Date(
    Date.now() - retentionDays * 24 * 60 * 60 * 1000
  ).toISOString();

  const listRes = await drive.files.list({
    q: `'${rootFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and name contains 'DropRoom_' and modifiedTime < '${cutoffIso}' and trashed = false`,
    fields: "files(id, name, modifiedTime)",
    pageSize: 100,
    spaces: "drive",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });

  const oldFolders = listRes.data.files || [];
  let trashedFolders = 0;

  for (const folder of oldFolders) {
    if (!folder.id) continue;
    await drive.files.update({
      fileId: folder.id,
      requestBody: { trashed: true },
      supportsAllDrives: true,
    });
    if (folder.name) {
      roomFolderCache.delete(`${rootFolderId}:${folder.name}`);
    }
    trashedFolders++;
  }

  return {
    trashedFolders,
    retentionDays,
    skipped: false,
  };
}

