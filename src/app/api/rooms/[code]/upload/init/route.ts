import { NextRequest, NextResponse } from "next/server";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/room-code";
import {
  createResumableDriveUpload,
  isGoogleDriveConfigured,
} from "@/lib/google-drive";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB per file

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const roomCode = normalizeRoomCode(code);

    if (!isValidRoomCode(roomCode)) {
      return NextResponse.json(
        { error: "Invalid room code" },
        { status: 400 }
      );
    }

    const body = (await req.json()) as {
      fileName?: string;
      mimeType?: string;
      fileSize?: number;
    };

    const fileName = typeof body.fileName === "string" ? body.fileName.trim() : "";
    const mimeType =
      typeof body.mimeType === "string" && body.mimeType
        ? body.mimeType
        : "application/octet-stream";
    const fileSize = typeof body.fileSize === "number" ? body.fileSize : 0;

    if (!fileName || fileSize <= 0) {
      return NextResponse.json(
        { error: "Invalid file metadata" },
        { status: 400 }
      );
    }

    if (fileSize > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: `File "${fileName}" exceeds the 50MB limit.` },
        { status: 413 }
      );
    }

    if (!isGoogleDriveConfigured()) {
      return NextResponse.json({
        storageProvider: "local",
        uploadUrl: null,
      });
    }

    const origin = req.headers.get("origin");
    const session = await createResumableDriveUpload({
      fileName,
      mimeType,
      fileSize,
      roomCode,
      origin,
    });

    return NextResponse.json(session, { status: 200 });
  } catch (error) {
    console.error("[POST /api/rooms/[code]/upload/init]", error);
    const message =
      error instanceof Error ? error.message : "Failed to initialize upload";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
